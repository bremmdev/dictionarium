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

/** Text that is the same in both languages, or a pair that follows the choice. */
export type Label = string | UiLabelProps;

/** A React key that stays put when the language changes. */
export const labelKey = (label: Label) =>
	typeof label === "string" ? label : label.en;

const isPair = (label: object): label is UiLabelProps =>
	"la" in label && "en" in label;

/** For a place that takes a pair or anything else, such as a table cell. */
export function AnyLabel({ label }: { label: React.ReactNode | UiLabelProps }) {
	return typeof label === "object" && label !== null && isPair(label) ? (
		<UiLabel {...label} />
	) : (
		label
	);
}
