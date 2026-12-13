import { hasPassive, isPassive } from "#/utils/entries/rules";
import { SUPPLETIVE_PASSIVE } from "./endings";
import { paradigm } from "./paradigm";
import type { Cell, Filing } from "./types";

/**
 * What the verb page prints under the principal parts. personal and impersonal
 * carry the passive's own parts (dūcor, dūcī, ductus sum; venītur, venīrī,
 * ventum est); none and deponent only say there is no passive.
 */
export type PassiveParts =
	| {
			use: "personal" | "impersonal";
			present: string;
			infinitive: string | null;
			/** null without a supine: timeō has no timitus sum. */
			perfect: string | null;
			/** The verb whose forms stand in for the present system: fīō for faciō. */
			from?: string;
	  }
	| { use: "none" }
	| { use: "deponent" };

/** First main form matching the test. */
const find = (cells: Array<Cell>, test: (a: Cell["analysis"]) => boolean) =>
	cells.find(({ analysis, variant }) => !variant && test(analysis))?.form ??
	null;

/** null for a verb not asked about its passive, or not answered yet. */
export function passiveParts(filing: Filing): PassiveParts | null {
	if (!hasPassive(filing.partOfSpeech, filing.conjugation ?? "")) return null;
	// A deponent's own forms are passive, so it has none of its own (rules.ts files it none).
	if (filing.lemma.endsWith("r")) return { use: "deponent" };
	const use = filing.passive;
	if (use === null || !isPassive(use)) return null;
	if (use === "none") return { use };

	const cells = paradigm(filing);
	const person = use === "impersonal" ? "3sg" : "1sg";
	const finite = (voice: "active" | "passive", tense: "present" | "perfect") =>
		find(
			cells,
			(a) =>
				a.kind === "finite" &&
				!a.deponent &&
				a.mood === "indicative" &&
				a.voice === voice &&
				a.tense === tense &&
				a.person === person,
		);

	// Only a verb with an active perfect has a perfect passive: not audeō, ausus sum.
	const participle =
		finite("active", "perfect") &&
		find(
			cells,
			(a) =>
				a.kind === "case" &&
				a.of === "perfectParticiple" &&
				a.case === "nominative" &&
				a.number === "singular" &&
				a.gender === (use === "impersonal" ? "n" : "m"),
		);
	const perfect = participle
		? `${participle} ${use === "impersonal" ? "est" : "sum"}`
		: null;

	const suppletive = SUPPLETIVE_PASSIVE.get(filing.lemma);
	if (suppletive) {
		const [present, infinitive] = suppletive.split(", ");
		return { use, present, infinitive, perfect, from: present };
	}

	const present = finite("passive", "present");
	if (!present) return null;
	const infinitive = find(
		cells,
		(a) =>
			a.kind === "infinitive" &&
			!a.deponent &&
			a.tense === "present" &&
			a.voice === "passive",
	);
	return { use, present, infinitive, perfect };
}
