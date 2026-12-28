import { UiLabel } from "#/components/ui-language/UiLabel";
import { useUiLanguage } from "#/components/ui-language/UiLanguage";
import {
	PERSON_LABELS,
	type Person,
	TENSE_LABELS,
	type Tense,
	upperFirst,
} from "./Conjugations.utils";

/** "1st sg." on screen, the whole name for a screen reader. */
export function PersonLabel({ person }: { person: Person }) {
	const { short, full } = PERSON_LABELS[person];
	return (
		<>
			<span aria-hidden="true">{short}</span>
			<span className="sr-only">{full}</span>
		</>
	);
}

/** The tense in the UI language. */
export function TenseLabel({
	tense,
	abbreviate = false,
}: {
	tense: Tense;
	/** Show the short name below md; a screen reader still hears the full one. */
	abbreviate?: boolean;
}) {
	const { language } = useUiLanguage();
	const { la, en, short } = TENSE_LABELS[tense];
	const name = <UiLabel la={la} en={upperFirst(en)} />;
	if (!abbreviate || !short) return name;

	return (
		<>
			<span
				aria-hidden="true"
				className="md:hidden"
				lang={language === "la" ? "la" : undefined}
			>
				{short[language]}
			</span>
			<span className="max-md:sr-only">{name}</span>
		</>
	);
}
