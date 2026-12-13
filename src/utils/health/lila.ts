/**
 * Where LiLa files a word differently from us, or LASLA uses its passive
 * differently: a second opinion, not an error. Pure, over the LASLA rows
 * src/server/frequency.ts holds. See vault/health.md.
 */
import type { Entry } from "#/db/schema";
import {
	AMBIGUOUS_MIN,
	AMBIGUOUS_SHARE,
	FLCAT,
	type Lexeme,
	sameLengths,
	UPOS,
} from "#/utils/entries/frequency";
import type { EntryRef } from "#/utils/entries/links";

export const FIELDS = ["class", "gender", "passive"] as const;
export type Field = (typeof FIELDS)[number];

export function isField(value: unknown): value is Field {
	return (FIELDS as ReadonlyArray<unknown>).includes(value);
}

/** ours is our column's value, theirs LiLa's code: "3" and "v6", or "m" and "f"; for the passive, both are a PASSIVES value. */
export type Disagreement = {
	entry: EntryRef;
	where: string;
	field: Field;
	ours: string;
	theirs: string;
	message: string;
};

type Filed = Pick<
	Entry,
	| "id"
	| "lemma"
	| "homonym"
	| "partOfSpeech"
	| "declension"
	| "conjugation"
	| "gender"
	| "passive"
>;

/** LiLa's adjective classes: n6 is bonus, n7 is fortis. */
const ADJECTIVE_FLCAT: Record<string, string> = { "1-2": "6", "3": "7" };

const ORDINALS: Record<string, string> = {
	"1": "1st",
	"2": "2nd",
	"3": "3rd",
	"4": "4th",
	"5": "5th",
};

const GENDER_NAMES: Record<string, string> = {
	m: "masculine",
	f: "feminine",
	n: "neuter",
};

/** Our class, or null when the word is not asked (or its class is missing, which checkInflection reports). */
function ourClass(entry: Filed) {
	if (entry.partOfSpeech === "verb") return entry.conjugation;
	if (entry.partOfSpeech === "noun" || entry.partOfSpeech === "adjective") {
		return entry.declension;
	}
	return null;
}

function sameClass(entry: Filed, ours: string, flcat: string) {
	if (entry.partOfSpeech === "verb") return flcat === `v${FLCAT[ours]}`;
	if (ours === "indeclinable") return !/^n\d/.test(flcat);
	const table = entry.partOfSpeech === "adjective" ? ADJECTIVE_FLCAT : FLCAT;
	return flcat === `n${table[ours]}`;
}

function ourClassName(entry: Filed, ours: string) {
	if (ours === "indeclinable" || ours === "irregular") return ours;
	if (ours === "3io") return "3rd conjugation (-iō)";
	if (ours === "1-2") return "1st and 2nd declension";
	const kind = entry.partOfSpeech === "verb" ? "conjugation" : "declension";
	return `${ORDINALS[ours] ?? ours} ${kind}`;
}

function lilaClassName(entry: Filed, flcat: string) {
	const [kind, n] = [flcat[0], flcat.slice(1)];
	if (kind === "v") {
		if (n === "5") return "3rd conjugation (-iō)";
		if (n === "6") return "irregular";
		if (ORDINALS[n]) return `${ORDINALS[n]} conjugation`;
	}
	if (kind === "n" && n !== "") {
		if (n === "6") return "1st and 2nd declension";
		if (n === "7") return "3rd declension";
		if (ORDINALS[n]) return `${ORDINALS[n]} declension`;
	}
	if (entry.partOfSpeech !== "verb" && !/^n\d/.test(flcat)) {
		return "indeclinable";
	}
	return `class "${flcat}"`;
}

/**
 * LiLa's words this entry could be: same spelling, part of speech and vowel
 * lengths, most frequent first, without the ones too rare to count.
 */
function candidatesFor(entry: Filed, lexemes: ReadonlyArray<Lexeme>) {
	const tags = UPOS[entry.partOfSpeech] ?? [];
	const fits = lexemes
		.filter((c) => tags.includes(c.upos) && sameLengths(entry.lemma, c.prosody))
		.sort((a, b) => b.count - a.count);
	const [top] = fits;
	return fits.filter(
		(c, i) =>
			i === 0 ||
			(c.count >= AMBIGUOUS_MIN && c.count >= top.count * AMBIGUOUS_SHARE),
	);
}

/** Fewer passives than this, all 3rd singular, could be chance: habeō's are 72% 3rd singular. */
export const IMPERSONAL_MIN = 4;
/** Used this often in the active with no passive at all is a passive nobody uses. */
export const UNUSED_MIN = 50;

/**
 * How LASLA uses the word in the passive, from its finite forms: null where it
 * cannot say. A deponent has no active forms, and its passive ones are active in
 * meaning, so it gets no opinion.
 */
export function laslaPassive(candidates: ReadonlyArray<Lexeme>) {
	let [active, thirdSingular, other] = [0, 0, 0];
	for (const { voices } of candidates) {
		if (!voices) continue;
		active += voices[0];
		thirdSingular += voices[1];
		other += voices[2];
	}
	if (active === 0) return null;
	const passives = thirdSingular + other;
	if (other > 0) return { passive: "personal", active, passives } as const;
	if (thirdSingular >= IMPERSONAL_MIN)
		return { passive: "impersonal", active, passives } as const;
	if (passives === 0 && active >= UNUSED_MIN)
		return { passive: "none", active, passives } as const;
	return null;
}

function passiveMessage(
	ours: string,
	lasla: NonNullable<ReturnType<typeof laslaPassive>>,
) {
	const { passive, active, passives } = lasla;
	const filed = `you file it as ${ours}.`;
	if (passive === "none") {
		return `LASLA has ${active} active forms of it and no passive; ${filed}`;
	}
	if (passive === "impersonal") {
		return `LASLA has ${passives} passive forms of it, all 3rd singular (as venītur); ${filed}`;
	}
	const forms = passives === 1 ? "passive form" : "passive forms";
	return `LASLA has ${passives} ${forms} of it, not all 3rd singular (as dūcimur); ${filed}`;
}

/**
 * LASLA's use against our filing. Only a contradiction is flagged: an impersonal
 * passive is rare enough that LASLA lacking one says nothing.
 */
function passiveDisagreement(
	entry: Filed,
	classed: ReadonlyArray<Lexeme>,
): Disagreement | null {
	const ours = entry.passive;
	if (ours === null) return null;
	const lasla = laslaPassive(classed);
	if (lasla === null || lasla.passive === ours) return null;
	if (ours === "impersonal" && lasla.passive === "none") return null;
	return {
		entry: { id: entry.id, lemma: entry.lemma, homonym: entry.homonym },
		where: `${entry.lemma} (${entry.partOfSpeech})`,
		field: "passive",
		ours,
		theirs: lasla.passive,
		message: passiveMessage(ours, lasla),
	};
}

/**
 * Flagged only when none of the candidates agrees: volō "want" and volō "fly"
 * each match one of LiLa's two uolo. Gender is asked among the ones that
 * agree on class, so a word is never flagged twice.
 */
export function disagreements(
	entry: Filed,
	lexemes: ReadonlyArray<Lexeme>,
): Array<Disagreement> {
	const ours = ourClass(entry);
	if (ours === null) return [];

	const candidates = candidatesFor(entry, lexemes);
	if (candidates.length === 0) return [];

	const ref = { id: entry.id, lemma: entry.lemma, homonym: entry.homonym };
	const where = `${entry.lemma} (${entry.partOfSpeech})`;

	const classed = candidates.filter((c) => sameClass(entry, ours, c.flcat));
	if (classed.length === 0) {
		const theirs = candidates[0].flcat;
		return [
			{
				entry: ref,
				where,
				field: "class",
				ours,
				theirs,
				message: `LiLa files it as ${lilaClassName(entry, theirs)}; you file it as ${ourClassName(entry, ours)}.`,
			},
		];
	}

	if (entry.partOfSpeech === "verb") {
		const passive = passiveDisagreement(entry, classed);
		return passive ? [passive] : [];
	}

	if (entry.partOfSpeech !== "noun" || !entry.gender) return [];
	const gendered = classed.filter((c) => c.gender !== "");
	if (
		gendered.length === 0 ||
		gendered.some((c) => c.gender === entry.gender)
	) {
		return [];
	}

	const theirs = gendered[0].gender;
	return [
		{
			entry: ref,
			where,
			field: "gender",
			ours: entry.gender,
			theirs,
			message: `LiLa files it as ${GENDER_NAMES[theirs] ?? theirs}; you file it as ${GENDER_NAMES[entry.gender] ?? entry.gender}.`,
		},
	];
}
