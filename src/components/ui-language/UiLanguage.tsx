import {
	createContext,
	use,
	useCallback,
	useMemo,
	useRef,
	useState,
} from "react";
import { flushSync } from "react-dom";
import type { UiLanguage } from "#/utils/ui-language";
import { LanguageMosaic } from "./LanguageMosaic";

type UiLanguageValue = {
	language: UiLanguage;
	choose: (language: UiLanguage) => void;
};

export const UiLanguageContext = createContext<UiLanguageValue>({
	language: "en",
	choose: () => {},
});

export function UiLanguageProvider({
	initial,
	save,
	children,
}: {
	/** What the cookie said when the page was rendered. */
	initial: UiLanguage;
	save: (language: UiLanguage) => Promise<unknown>;
	children: React.ReactNode;
}) {
	const [language, setLanguage] = useState(initial);
	const [mosaic, setMosaic] = useState(false);
	const latestRun = useRef(0);

	const switchTo = useCallback((next: UiLanguage) => {
		if (
			!document.startViewTransition ||
			window.matchMedia("(prefers-reduced-motion: reduce)").matches
		) {
			setLanguage(next);
			return;
		}

		const root = document.documentElement;
		const run = ++latestRun.current;
		// Tiles of a switch still running must not end up in the old picture.
		setMosaic(false);
		const transition = document.startViewTransition(() => {
			const isLatest = run === latestRun.current;
			if (isLatest) root.dataset.languageTo = next;
			flushSync(() => {
				setLanguage(next);
				setMosaic(isLatest);
			});
		});
		// Rejects when the browser skips the animation; the language still changes.
		transition.ready.catch(() => {});
		transition.finished.finally(() => {
			if (run !== latestRun.current) return;
			delete root.dataset.languageTo;
			setMosaic(false);
		});
	}, []);

	const choose = useCallback(
		(next: UiLanguage) => {
			switchTo(next);
			// The page has already switched; a failed save only costs the next visit.
			save(next).catch(() => {});
		},
		[save, switchTo],
	);

	const value = useMemo(() => ({ language, choose }), [language, choose]);
	return (
		<UiLanguageContext value={value}>
			{children}
			{mosaic && <LanguageMosaic />}
		</UiLanguageContext>
	);
}

export const useUiLanguage = () => use(UiLanguageContext);

/** For a flat string, such as an announcement. Anything on screen is a <UiLabel>. */
export function useUiText() {
	const { language } = useUiLanguage();
	return (la: string, en: string) => (language === "la" ? la : en);
}
