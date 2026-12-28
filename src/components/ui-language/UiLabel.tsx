import { useUiLanguage } from "./UiLanguage";

export type UiLabelProps = {
	la: string;
	en: string;
	/**
	 * The hidden English after the Latin: `en` in lower case unless it should say
	 * more, null where the English beside it already explains the Latin.
	 */
	gloss?: string | null;
};

const lowerFirst = (text: string) => text[0].toLowerCase() + text.slice(1);

/** One of the site's own labels, in the UI language the reader chose. */
export function UiLabel({ la, en, gloss = lowerFirst(en) }: UiLabelProps) {
	const { language } = useUiLanguage();
	if (language === "en") return <>{en}</>;

	return (
		<span lang="la">
			{la}
			{gloss !== null && (
				<span className="sr-only" lang="en">{` (${gloss})`}</span>
			)}
		</span>
	);
}
