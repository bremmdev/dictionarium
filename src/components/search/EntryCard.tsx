import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Fragment } from "react";
import { CaseTag } from "#/components/CaseTag";
import { FrequencyTag } from "#/components/FrequencyTag";
import { Heading } from "#/components/Heading";
import { LatinWord } from "#/components/LatinWord";
import { Lemma } from "#/components/Lemma";
import type { Entry, ShownEntry } from "#/db/schema";
import { entryLink } from "#/utils/entries/links";
import { caseLabel } from "#/utils/entries/rules";
import type { FormLine } from "#/utils/inflection/describe";
import { partOfSpeechLabel } from "#/components/ui-language/terms";
import {
	AnyLabel,
	type Label,
	labelKey,
	type UiLabelProps,
} from "#/components/ui-language/UiLabel";
import { useUiLanguage } from "#/components/ui-language/UiLanguage";

const ORDINALS: Record<string, { la: string; en: string }> = {
	"1": { la: "I", en: "1st" },
	"2": { la: "II", en: "2nd" },
	"3": { la: "III", en: "3rd" },
	"3io": { la: "III -iō", en: "3io" },
	"4": { la: "IV", en: "4th" },
	"5": { la: "V", en: "5th" },
};

const TERMINATIONS: Record<string, UiLabelProps> = {
	"1": { la: "ūnīus terminātiōnis", en: "one-termination" },
	"2": { la: "duārum terminātiōnum", en: "two-termination" },
	"3": { la: "trium terminātiōnum", en: "three-termination" },
};

const GENDERS: Record<string, string> = {
	m: "masc.",
	f: "fem.",
	n: "neut.",
};

const numbered = (filed: string) => ORDINALS[filed] ?? { la: filed, en: filed };

/**
 * The grammar of an entry as separate facts — ["noun", "2nd decl.", "masc."].
 * The detail page sets each one as its own chip; the card runs them together.
 */
export function grammarFacts(entry: Entry): Array<Label> {
	const parts: Array<Label> = [partOfSpeechLabel(entry.partOfSpeech)];

	// A preposition's case is the first thing a dictionary says after the word
	// class: "in, prep. + acc./abl.". One fact, because the set is alternatives.
	const governs = caseLabel(entry.governs);
	if (governs) {
		parts.push(governs);
	}

	if (entry.declension) {
		if (entry.declension === "indeclinable") {
			parts.push({ la: "indēclīnābile", en: "indeclinable" });
		} else {
			const n = numbered(entry.declension);
			parts.push({ la: `dēcl. ${n.la}`, en: `${n.en} decl.` });
		}
	}

	// Said in the grammar's own words rather than as a bare number, because "1"
	// beside "3rd decl." reads as a second, contradictory declension.
	if (entry.terminations) {
		parts.push(
			TERMINATIONS[entry.terminations] ?? `${entry.terminations}-termination`,
		);
	}

	if (entry.conjugation) {
		const n = numbered(entry.conjugation);
		parts.push(
			entry.conjugation === "irregular"
				? { la: "anōmalum", en: "irregular" }
				: { la: `coniug. ${n.la}`, en: `${n.en} conj.` },
		);
	}

	if (entry.gender) {
		parts.push(GENDERS[entry.gender] ?? entry.gender);
	}

	return parts;
}

/** Only the exceptions: a personal passive is what a verb is expected to have. */
function passiveFact({ lemma, passive }: Entry): UiLabelProps | null {
	if (passive === "impersonal") {
		return {
			la: "passīvum impers.",
			en: "impers. passive",
			gloss: "impersonal passive",
		};
	}
	if (passive === "none") {
		return lemma.endsWith("r")
			? { la: "dēpōnēns", en: "deponent" }
			: { la: "sine passīvō", en: "no passive" };
	}
	return null;
}

/**
 * "noun · 2nd decl. · masc." and the frequency badge, wrapping between facts, and inside one only when it is wider than the line.
 * Flex items rather than inline text, so the row gap opens only when the badge wraps.
 * Unlike the verb page's chips it names an unusual passive; the page has passive parts.
 */
export function GrammarLine({ entry }: { entry: ShownEntry }) {
	const { language } = useUiLanguage();
	const passive = passiveFact(entry);
	const facts = [...grammarFacts(entry), ...(passive ? [passive] : [])];
	return (
		<span className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5">
			{facts.map((fact, i) => (
				<span key={labelKey(fact)}>
					{fact === passive && language === "en" && passive.gloss ? (
						<>
							<span aria-hidden="true">{passive.en}</span>
							<span className="sr-only">{passive.gloss}</span>
						</>
					) : (
						<AnyLabel label={fact} />
					)}
					{i < facts.length - 1 && "\u00a0·"}
				</span>
			))}
			<FrequencyTag frequency={entry.frequency} />
		</span>
	);
}

type EntryCardProps = {
	/** Needs the senses, not just the entry: the card shows the core meaning. */
	entry: ShownEntry & { forms?: Array<FormLine> };
	/** Carried into the detail page so its back link can restore this search. */
	query: string;
};

export function EntryCard({ entry, query }: EntryCardProps) {
	// rank 1 is the headline meaning, and the query orders senses by rank — so
	// the first one is what a printed dictionary sets after the principal parts.
	const [core] = entry.senses;

	// We show one sense in the card, but want to indicate that there are more on the detail page
	const rest = entry.senses.length - 1;

	return (
		// Only the lemma is the link, so its accessible name stays "ambulō" rather
		// than the whole row run together. The after:inset-0 pseudo-element then
		// stretches its hit area over the row, keeping the big click target.
		<div className="relative py-3 pr-12 pl-4 transition-colors focus-within:bg-parchment-100 hover:bg-parchment-100">
			<div className="flex flex-wrap items-baseline gap-x-3">
				<Heading variant="h4" as="h3" lang="la">
					<Link
						{...entryLink(entry, query)}
						className="focus-ring after:absolute after:inset-0"
					>
						<Lemma entry={entry} />
					</Link>
				</Heading>
				<p className="text-gold-600 uppercase text-sm font-semibold tracking-[0.18em]">
					<GrammarLine entry={entry} />
				</p>
			</div>

			{/* Centred on the whole card rather than on the first line, so it stays
			    put whether or not the entry has principal parts. */}
			<ChevronRight
				className="-translate-y-1/2 absolute top-1/2 right-4 h-5 w-5 text-accent"
				aria-hidden="true"
			/>

			{entry.forms && entry.forms.length > 0 && (
				<FormsLine forms={entry.forms} />
			)}

			{entry.principalParts && (
				<p className="text-ink-700 italic" lang="la">
					{entry.principalParts}
				</p>
			)}

			{core && (
				<p className="text-ink-900">
					{/* noceō is learned as "noceō + dat.", so the core sense's case
					    travels with it onto the card. */}
					<CaseTag governs={core.governs} />
					{core.meaningEn}
					{/* Lets the line break before the count. */}
					{rest > 0 && " "}
					{rest > 0 && (
						<span className="whitespace-nowrap text-ink-600 text-sm">
							+{rest} more {rest === 1 ? "meaning" : "meanings"}
						</span>
					)}
				</p>
			)}
		</div>
	);
}

/** Why a form match is listed: "rēgis: gen. sg.", short on screen and in full for a screen reader. */
function FormsLine({ forms }: { forms: Array<FormLine> }) {
	return (
		<p className="text-ink-700">
			{forms.map(({ form, labels, enclitic }, i) => (
				<Fragment key={form}>
					{i > 0 && "; "}
					<LatinWord>{form}</LatinWord>:{" "}
					{labels.map(({ short, full }, j) => (
						<Fragment key={full}>
							{j > 0 && ", "}
							<span aria-hidden="true">{short}</span>
							<span className="sr-only">{full}</span>
						</Fragment>
					))}
					{enclitic && (
						<>
							{labels.length > 0 && ", "}
							with <span lang="la">-{enclitic}</span>
						</>
					)}
				</Fragment>
			))}
		</p>
	);
}
