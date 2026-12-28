import { createContext, use, useCallback, useMemo, useState } from "react";
import type { UiLanguage } from "#/utils/ui-language";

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

	const choose = useCallback(
		(next: UiLanguage) => {
			setLanguage(next);
			// The page has already switched; a failed save only costs the next visit.
			save(next).catch(() => {});
		},
		[save],
	);

	const value = useMemo(() => ({ language, choose }), [language, choose]);
	return <UiLanguageContext value={value}>{children}</UiLanguageContext>;
}

export const useUiLanguage = () => use(UiLanguageContext);

/** For a flat string, such as an announcement. Anything on screen is a <UiLabel>. */
export function useUiText() {
	const { language } = useUiLanguage();
	return (la: string, en: string) => (language === "la" ? la : en);
}
