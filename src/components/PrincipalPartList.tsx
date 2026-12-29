import { TERMS } from "#/components/ui-language/terms";
import { UiLabel, type UiLabelProps } from "#/components/ui-language/UiLabel";
import type { Entry } from "#/db/schema";

/** The four verb parts in the order every dictionary files them. */
const VERB_PART_LABELS = ["present", "infinitive", "perfect", "supine"];

/** coepī, coepisse, coeptum: no present, so the perfect leads. */
const PERFECT_ONLY_LABELS = ["perfect", "infinitive", "supine"];

/** A verb's labels, or null for a shape we cannot name. */
export function verbLabels(parts: Array<string>) {
	// Only a perfect infinitive ends in -isse.
	const perfectOnly = parts[1]?.endsWith("isse") ?? false;
	const labels = perfectOnly
		? PERFECT_ONLY_LABELS.slice(0, parts.length)
		: parts.length === 4
			? [...VERB_PART_LABELS]
			: null;
	if (!labels || labels.length !== parts.length) return null;

	const last = parts.length - 1;
	if (labels[last] !== "supine") return labels;
	// ōsus sum is a perfect, not a supine.
	if (parts[last].includes(" ")) return null;
	// sum, esse, fuī, futūrus
	if (parts[last].endsWith("ūrus")) labels[last] = "future participle";
	return labels;
}

/**
 * The three genders, and the two ways an adjective files with fewer than three
 * forms. A two-termination adjective's first form is not its masculine — it is
 * masculine and feminine together, which is the whole reason there are two forms
 * and not three. A one-termination adjective's second form is not a gender at
 * all: it is the genitive, because the nominative hides the stem.
 */
const ADJECTIVE_PART_LABELS: Record<string, Array<string>> = {
	"3": ["masculine", "feminine", "neuter"],
	"2": ["masc. & fem.", "neuter"],
	"1": ["nominative", "genitive"],
};

/**
 * principal_parts is one string because that is how a dictionary prints it, but
 * the pieces are separate facts and worth labelling. Only the shapes we can
 * name are split; anything else is shown whole rather than mislabelled.
 */
function partLabels(entry: Entry, parts: Array<string>) {
	const count = parts.length;

	if (entry.partOfSpeech === "verb") {
		return verbLabels(parts);
	}

	if (entry.partOfSpeech.endsWith("noun") && count === 1) {
		return ["genitive"];
	}

	// meus, mea, meum. An irregular pronoun is shown whole: suī, sibi, sē has
	// three forms and no genders.
	if (entry.partOfSpeech === "pronoun") {
		return entry.declension === "1-2" && count === 3
			? ADJECTIVE_PART_LABELS["3"]
			: null;
	}

	if (entry.partOfSpeech === "adjective") {
		// `1-2` never had a terminations answer because it did not need one: its
		// three forms are one per gender by construction.
		const labels =
			entry.declension === "1-2"
				? ADJECTIVE_PART_LABELS["3"]
				: entry.terminations === null
					? null
					: ADJECTIVE_PART_LABELS[entry.terminations];

		// An unlabelled count is a row that disagrees with its own terminations,
		// and a mislabelled form is worse than an unlabelled one.
		return labels?.length === count ? labels : null;
	}

	return null;
}

const PART_LABELS: Record<string, UiLabelProps> = {
	present: TERMS.present,
	infinitive: TERMS.infinitive,
	perfect: TERMS.perfect,
	supine: TERMS.supine,
	"future participle": TERMS.futureParticiple,
	masculine: { la: "masculīnum", en: "masculine" },
	feminine: { la: "fēminīnum", en: "feminine" },
	neuter: { la: "neutrum", en: "neuter" },
	"masc. & fem.": { la: "masc. et fem.", en: "masc. & fem." },
	nominative: TERMS.nominative,
	genitive: TERMS.genitive,
	form: { la: "fōrma", en: "form" },
};

type PrincipalPartListProps = {
	entry: Entry;
	/** Smaller type and padding, for parts tucked inside a card. */
	compact?: boolean;
};

/**
 * An entry's principal parts, each in its own labelled box — shared by the
 * detail page and the word list's open cards. Renders nothing for an entry
 * that files none.
 */
export function PrincipalPartList({
	entry,
	compact = false,
}: PrincipalPartListProps) {
	if (!entry.principalParts) {
		return null;
	}

	const split = entry.principalParts
		.split(",")
		.map((part) => part.trim())
		.filter(Boolean);

	const labels = partLabels(entry, split);
	const parts = labels ? split : [entry.principalParts];

	return (
		// One column once the longest label, nōminātīvus, no longer fits in half.
		<div className="@container">
			<ol
				className={`grid sm:grid-cols-2 lg:grid-cols-4 ${
					compact ? "grid-cols-2 gap-2 @max-[19rem]:grid-cols-1" : "gap-3"
				}`}
			>
				{parts.map((part, i) => (
					<li
						// Position, not the form: two slots can print the same word, and the
						// list is rebuilt whole from one string, never reordered.
						// biome-ignore lint/suspicious/noArrayIndexKey: see above
						key={i}
						className={`rounded-lg border border-parchment-200 ${
							compact
								? "bg-parchment-50 px-3 py-2"
								: "bg-parchment-100 px-4 py-3"
						}`}
					>
						<p className="font-semibold text-gold-600 text-label uppercase tracking-[0.18em]">
							<UiLabel {...PART_LABELS[labels?.[i] ?? "form"]} />
						</p>
						<p
							className={`mt-1 text-ink-900 italic ${compact ? "text-lg" : "text-xl"}`}
							lang="la"
						>
							{part}
						</p>
					</li>
				))}
			</ol>
		</div>
	);
}
