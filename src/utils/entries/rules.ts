/**
 * The rules a new entry has to satisfy, in one place.
 *
 * These rules are documented in vault/schema.md's filing conventions.
 *
 * One function does it, and three callers share it: the form (for the messages),
 * the createEntry RPC (as its .validator, which is the actual gate — the form is
 * reachable only through a browser, an RPC by anyone the session lets in), and
 * the guard scripts — check-inflection.ts and check-governs.ts — for the
 * vocabulary and the predicates that say which question applies.
 */
import { normalizeLemma } from "#/utils/search/rules";

/**
 * `1-2` is the adjective pattern (bonus, bona, bonum); `indeclinable` is an
 * answer, not an absence. `irregular` is the pronouns' own system (hic, ego),
 * as it is for the verbs.
 */
export const DECLENSIONS = [
	"1",
	"2",
	"3",
	"4",
	"5",
	"1-2",
	"indeclinable",
	"irregular",
] as const;

export const CONJUGATIONS = ["1", "2", "3", "4", "3io", "irregular"] as const;

/**
 * How many nominative forms a 3rd-declension adjective files with: acer, acris,
 * acre is three; fortis, forte is two; vetus, veteris is one.
 *
 * Not derivable from the filing, which is the whole reason it is a column. Count
 * the forms in principal_parts and two of the three answers look identical — a
 * two-termination adjective files a neuter second, a one-termination adjective
 * files its genitive second, and both are two forms. A dictionary tells them
 * apart by knowing what it printed; this has to be told.
 */
export const TERMINATIONS = ["1", "2", "3"] as const;

/**
 * Whether a 3rd-declension word is an i-stem: urbium, not patrum. Not derivable
 * from the filing either; the rules of thumb fail on pater, canis and iuvenis.
 * A neuter i-stem (mare, animal) also takes -ī and -ia; vault/forms.md.
 */
export const STEM_CLASSES = ["consonant", "i-stem"] as const;

/**
 * How a regular verb is used in the passive. personal: dūcor, dūceris (it takes
 * a direct object, which becomes the subject). impersonal: 3rd singular only,
 * venītur, ventum est (intransitive, or it takes the dative: noceō). none: no
 * passive of its own (deponents, salveō). Not derivable from the filing, and
 * the generator reads it; vault/conjugations.md.
 */
export const PASSIVES = ["personal", "impersonal", "none"] as const;

export const GENDERS = ["m", "f", "n"] as const;

/**
 * Which question a part of speech has to answer.
 */
export const INFLECTS = {
	noun: "declension",
	adjective: "declension",
	numeral: "declension",
	pronoun: "declension",
	verb: "conjugation",
	adverb: "neither",
	conjunction: "neither",
	preposition: "neither",
	interjection: "neither",
	particle: "neither",
} as const satisfies Record<string, "declension" | "conjugation" | "neither">;

export type PartOfSpeech = keyof typeof INFLECTS;
export type Declension = (typeof DECLENSIONS)[number];
export type Conjugation = (typeof CONJUGATIONS)[number];
export type Gender = (typeof GENDERS)[number];
export type Terminations = (typeof TERMINATIONS)[number];
export type StemClass = (typeof STEM_CLASSES)[number];
export type Passive = (typeof PASSIVES)[number];

/** The parts of speech INFLECTS asks a declension of. */
export type DeclinedPartOfSpeech = {
	[K in PartOfSpeech]: (typeof INFLECTS)[K] extends "declension" ? K : never;
}[PartOfSpeech];

/**
 * Which declensions each declining part of speech can file under. The column's
 * vocabulary is one list, but not every value is an answer for every word: `1-2`
 * names an adjective pattern, so a noun filed under it is a typo, and an
 * adjective only ever declines as `1-2` or `3` — a bare `2` or `4` would put it
 * in a class no adjective list could find it in.
 *
 * Numerals are adjectives in the grammar's eyes (vault/schema.md): prīmus and
 * ūnus are `1-2`, trēs is `3`, septem is `indeclinable`. Pronouns are
 * `irregular` (hic, ego, quis), except the possessives: meus declines as bonus.
 * nihil and nīl never change shape, so they are `indeclinable`.
 */
export const DECLENSIONS_BY_PART_OF_SPEECH = {
	noun: ["1", "2", "3", "4", "5", "indeclinable"],
	adjective: ["1-2", "3", "indeclinable"],
	numeral: ["1-2", "3", "indeclinable"],
	pronoun: ["irregular", "1-2", "indeclinable"],
} as const satisfies Record<DeclinedPartOfSpeech, ReadonlyArray<Declension>>;

/**
 * The declensions a part of speech can answer with. Empty for one that is not
 * asked a declension at all, so "is this value allowed" has one answer for
 * every caller rather than a special case for the parts that do not decline.
 */
export function declensionsFor(
	partOfSpeech: string,
): ReadonlyArray<Declension> {
	return Object.hasOwn(DECLENSIONS_BY_PART_OF_SPEECH, partOfSpeech)
		? DECLENSIONS_BY_PART_OF_SPEECH[partOfSpeech as DeclinedPartOfSpeech]
		: [];
}

/** Whether `declension` is one this part of speech can file under. */
export function isDeclensionFor(
	partOfSpeech: string,
	declension: string,
): declension is Declension {
	return (declensionsFor(partOfSpeech) as ReadonlyArray<string>).includes(
		declension,
	);
}

/** Insertion order, so the form's buttons read noun, adjective, numeral, … */
export const PARTS_OF_SPEECH = Object.keys(INFLECTS) as Array<PartOfSpeech>;

export function isPartOfSpeech(value: string): value is PartOfSpeech {
	return Object.hasOwn(INFLECTS, value);
}

export function isDeclension(value: string): value is Declension {
	return (DECLENSIONS as ReadonlyArray<string>).includes(value);
}

export function isConjugation(value: string): value is Conjugation {
	return (CONJUGATIONS as ReadonlyArray<string>).includes(value);
}

export function isGender(value: string): value is Gender {
	return (GENDERS as ReadonlyArray<string>).includes(value);
}

export function isTerminations(value: string): value is Terminations {
	return (TERMINATIONS as ReadonlyArray<string>).includes(value);
}

export function isStemClass(value: string): value is StemClass {
	return (STEM_CLASSES as ReadonlyArray<string>).includes(value);
}

export function isPassive(value: string): value is Passive {
	return (PASSIVES as ReadonlyArray<string>).includes(value);
}

/** The parts of speech that file more than their lemma. */
export type FiledPartOfSpeech =
	| "noun"
	| "verb"
	| "adjective"
	| "numeral"
	| "pronoun";

/**
 * Nouns file their genitive there, verbs their principal parts, adjectives and
 * numerals their terminations (ūnus, ūna, ūnum), pronouns their other forms
 * (hic, haec, hoc; ego, meī); see vault/schema.md.
 *
 * An indeclinable word is the exception inside the exception: fās and nēquam
 * never change shape, so there is no second form to print and the lemma is the
 * whole filing after all (A&G §§103a, 122). nihil is the one pronoun. Which is
 * why this takes the declension too — for a verb the answer does not depend on it.
 */
export function hasPrincipalParts(
	partOfSpeech: string,
	declension?: string,
): partOfSpeech is FiledPartOfSpeech {
	if (partOfSpeech === "verb") return true;
	return (
		(partOfSpeech === "noun" ||
			partOfSpeech === "adjective" ||
			partOfSpeech === "numeral" ||
			partOfSpeech === "pronoun") &&
		declension !== "indeclinable"
	);
}

/**
 * Only a 3rd-declension adjective is asked how many terminations it has.
 *
 * `1-2` is not asked because it has already answered: an adjective built from
 * 1st- and 2nd-declension endings has one form per gender by construction, so a
 * terminations column beside it would be a second place to say the same thing
 * and a first place to contradict it. Indeclinables are not asked for the
 * opposite reason — they have no terminations to count.
 */
export function hasTerminations(partOfSpeech: string, declension: string) {
	return partOfSpeech === "adjective" && declension === "3";
}

/** Only a 3rd-declension noun or adjective is asked whether it is an i-stem. */
export function hasStemClass(partOfSpeech: string, declension: string) {
	return (
		(partOfSpeech === "noun" || partOfSpeech === "adjective") &&
		declension === "3"
	);
}

/** Only a verb with a regular conjugation is asked about its passive; an irregular's table says. */
export function hasPassive(partOfSpeech: string, conjugation: string) {
	return (
		partOfSpeech === "verb" &&
		isConjugation(conjugation) &&
		conjugation !== "irregular"
	);
}

/**
 * The cases a word can be said to govern, in the order the grammars print them.
 * The oblique four: nothing governs a nominative or a vocative. No classical
 * preposition takes the dative, but a verb does (noceō, crēdō, pāreō), and one
 * vocabulary for both is simpler than two that agree about three cases.
 */
export const GOVERNED_CASES = [
	"genitive",
	"dative",
	"accusative",
	"ablative",
] as const;

export type GovernedCase = (typeof GOVERNED_CASES)[number];

export function isGovernedCase(value: string): value is GovernedCase {
	return (GOVERNED_CASES as ReadonlyArray<string>).includes(value);
}

const CASE_ABBREVIATIONS: Record<GovernedCase, string> = {
	genitive: "gen.",
	dative: "dat.",
	accusative: "acc.",
	ablative: "abl.",
};

/**
 * A governs value is a set of alternatives — in takes the accusative *or* the
 * ablative — stored as one comma-joined string. This reads it back, in grammar
 * order and without duplicates, and hands back separately whatever is not a
 * case, so the caller can name it rather than silently lose it.
 */
export function readCases(value: string) {
	const found = new Set<string>();
	const unknown: Array<string> = [];

	for (const part of value.split(",")) {
		const word = part.trim().toLowerCase();
		if (word === "") continue;
		if (isGovernedCase(word)) found.add(word);
		else if (!unknown.includes(word)) unknown.push(word);
	}

	return {
		cases: GOVERNED_CASES.filter((c) => found.has(c)),
		unknown,
	};
}

/**
 * The one spelling of a set of cases: grammar order, no spaces. One spelling,
 * so "every preposition that takes both" is an equality, and so
 * check-governs.ts can hold every stored value to it.
 */
export function formatCases(cases: Iterable<string>) {
	const set = new Set(cases);
	return GOVERNED_CASES.filter((c) => set.has(c)).join(",");
}

/**
 * "+ acc./abl.", the way a learner's dictionary prints it. One label for the
 * set rather than one per case, because the set is alternatives and two labels
 * side by side would read as a word taking both at once.
 */
export function caseLabel(governs: string | null | undefined) {
	const { cases } = readCases(governs ?? "");
	return cases.length === 0
		? null
		: `+ ${cases.map((c) => CASE_ABBREVIATIONS[c]).join("/")}`;
}

/** "the dative", "the accusative and the ablative" — cases named inside a sentence. */
export function theCases(cases: ReadonlyArray<string>) {
	const named = cases.map((c) => `the ${c}`);
	return named.length <= 1
		? named.join("")
		: `${named.slice(0, -1).join(", ")} and ${named.at(-1)}`;
}

/**
 * Only a preposition answers on the entry. Governing a case is what a
 * preposition is for, so the question always applies and always has an
 * answer. A verb's case belongs to one of its meanings instead: pāreō takes
 * the dative when it means "obey" and nothing when it means "appear".
 */
export function hasGoverns(partOfSpeech: string) {
	return partOfSpeech === "preposition";
}

/**
 * Whether a sense says which case it takes. Three answers, because there are
 * three kinds of word here:
 *
 *   - required: a preposition with more than one case. Which case goes with
 *     which meaning is the whole point of in, so every sense has to say.
 *   - optional: verbs and adjectives. Most of their senses take no marked case
 *     — an ordinary object, or none — so NULL is the usual answer and means
 *     "nothing to mark", the way an empty usage label does.
 *   - inapplicable: everything else, and a preposition with one case. ad's
 *     accusative is already on the entry, and saying it again on each sense
 *     would be a second place to say it and a first place to contradict it.
 *
 * Takes the entry's governs because, for a preposition, the answer depends on
 * it — the same way hasTerminations depends on the declension.
 */
export function senseGoverns(
	partOfSpeech: string,
	governs: string,
): "required" | "optional" | "inapplicable" {
	if (partOfSpeech === "verb" || partOfSpeech === "adjective") {
		return "optional";
	}
	return hasGoverns(partOfSpeech) && readCases(governs).cases.length > 1
		? "required"
		: "inapplicable";
}

/** The cases a sense may pick from: the entry's, a verb's any, otherwise none. */
export function offeredCases(
	partOfSpeech: string,
	governs: string,
): ReadonlyArray<GovernedCase> {
	switch (senseGoverns(partOfSpeech, governs)) {
		case "optional":
			return GOVERNED_CASES;
		case "required":
			return readCases(governs).cases;
		case "inapplicable":
			return [];
	}
}

export type SenseDraft = {
	meaningEn: string;
	/** 'medical', 'military', 'poetic' — a label on this sense only. */
	usage: string | null;
	/** The case this sense takes, canonical — see senseGoverns. */
	governs: string | null;
	/** A line of Latin showing this sense in use, and its translation. */
	exampleLa: string | null;
	exampleEn: string | null;
};

/** A validated row plus its senses */
export type EntryDraft = {
	lemma: string;
	lemmaPlain: string;
	partOfSpeech: PartOfSpeech;
	principalParts: string | null;
	gender: Gender | null;
	declension: Declension | null;
	terminations: Terminations | null;
	stemClass: StemClass | null;
	conjugation: Conjugation | null;
	/** Regular verbs only — see hasPassive. */
	passive: Passive | null;
	/** Prepositions only: the cases it takes, canonical — see hasGoverns. */
	governs: string | null;
	notes: string | null;
	/** Position is the rank, so ranks running 1..n with no gaps falls out of the array. */
	senses: [SenseDraft, ...Array<SenseDraft>];
};

/**
 * Every problem at once, keyed by field, so the form can put each message
 * beside the input that caused it. `message` is the first of them: a thrown
 * error crossing the RPC boundary arrives as a plain Error, and the message is
 * the only part of it that survives. That is enough, because the form runs this
 * same function before it sends — the server's copy is the guard, not the UI.
 */
export class EntryValidationError extends Error {
	readonly fields: Record<string, string>;

	constructor(fields: Record<string, string>) {
		super(Object.values(fields)[0] ?? "This entry is not valid.");
		this.name = "EntryValidationError";
		this.fields = fields;
	}
}

/** The three ranges scripts/check-macrons.ts scans for, with its hints. */
const SUSPECT = [
	{
		from: 0x0300,
		to: 0x036f,
		kind: "a combining mark",
		hint: "paste a vowel that already carries its macron rather than one built from two characters",
	},
	{
		from: 0x0370,
		to: 0x03ff,
		kind: "a Greek letter",
		hint: "it looks Latin, and is not",
	},
	{
		from: 0x0400,
		to: 0x04ff,
		kind: "a Cyrillic letter",
		hint: "it looks Latin, and is not",
	},
];

/**
 * The rule scripts/check-macrons.ts holds over source files, applied to the entry form
 * Rendered under lang="la", a macron built from a combining mark or a lookalike
 * letter from another script looks identical and makes that attribute a lie.
 *
 * The caller normalizes to NFC first, which composes a decomposed macron away;
 * what this can still find is a mark with no precomposed form, and those are
 * exactly the ones worth refusing.
 */
export function suspectCharacter(value: string) {
	for (const char of value) {
		const code = char.codePointAt(0) as number;
		const suspect = SUSPECT.find((s) => code >= s.from && code <= s.to);

		if (suspect) {
			return `“${char}” is ${suspect.kind} — ${suspect.hint}. Latin here is rendered under lang="la", so it has to be Latin.`;
		}
	}

	return null;
}

/**
 * What is missing when principal_parts is empty, said in the word's own terms.
 * Keyed by the parts of speech hasPrincipalParts admits, so the two cannot drift.
 */
const EMPTY_FILING: Record<FiledPartOfSpeech, string> = {
	verb: "A verb is filed by its principal parts, separated by commas.",
	noun: "A noun is filed with its genitive.",
	adjective:
		"An adjective is filed with its other terminations: acer, acris, acre — or vetus, veteris, where there is only a genitive to give.",
	numeral:
		"A numeral that declines is filed with its other terminations: ūnus, ūna, ūnum — or trēs, tria.",
	pronoun:
		"A pronoun is filed with its other forms: hic, haec, hoc — or ego, meī, where there are no genders to give.",
};

/** "a noun", but "an adverb" — a part of speech is named inside a sentence. */
function aWord(word: string) {
	return `${/^[aeiou]/.test(word) ? "an" : "a"} ${word}`;
}

/** …and sometimes at the start of one. */
function opens(phrase: string) {
	return phrase.charAt(0).toUpperCase() + phrase.slice(1);
}

function text(value: unknown) {
	return typeof value === "string" ? value.trim() : "";
}

/** Latin is stored precomposed, so normalize before anything else looks at it. */
export function latin(value: unknown) {
	return text(value).normalize("NFC");
}

/**
 * Turns whatever arrived into the row to write, or throws with every problem it
 * found. `unknown` in, because this runs as a server function's validator, and
 * a server function is an RPC before it is a form handler.
 */
export function parseEntryDraft(input: unknown): EntryDraft {
	const raw = (
		typeof input === "object" && input !== null ? input : {}
	) as Record<string, unknown>;

	const fields: Record<string, string> = {};

	// --- lemma -------------------------------------------------------------
	const lemma = latin(raw.lemma);
	const suspect = suspectCharacter(lemma);

	if (lemma === "") {
		fields.lemma = "A lemma is required — it is the headword.";
	} else if (suspect) {
		fields.lemma = suspect;
	} else if (normalizeLemma(lemma) === "") {
		fields.lemma =
			"Nothing is left of this lemma once macrons are stripped, so no search could ever reach it.";
	}

	// --- part of speech ----------------------------------------------------
	const partOfSpeech = text(raw.partOfSpeech);

	if (partOfSpeech === "") {
		fields.partOfSpeech = "Pick a part of speech.";
	} else if (!isPartOfSpeech(partOfSpeech)) {
		fields.partOfSpeech = `“${partOfSpeech}” is not a part of speech this dictionary files. Add it to INFLECTS first, and say there whether it inflects.`;
	}

	// Undefined for a part of speech nobody has classified, which is what keeps
	// the two checks below quiet instead of guessing which question applies.
	const asks = isPartOfSpeech(partOfSpeech)
		? INFLECTS[partOfSpeech]
		: undefined;

	// --- declension / conjugation ------------------------------------------
	// The question that applies must be answered, and answered in the
	// vocabulary. The one that does not must stay empty, or NULL goes straight
	// back to meaning two different things.
	const declensionInput = text(raw.declension);
	let declension: Declension | null = null;

	if (asks === "declension") {
		if (declensionInput === "") {
			fields.declension = `${opens(aWord(partOfSpeech))} inflects, so say how (${declensionsFor(partOfSpeech).join(" | ")}).`;
		} else if (!isDeclension(declensionInput)) {
			fields.declension = `“${declensionInput}” is not one of ${DECLENSIONS.join(" | ")}.`;
		} else if (!isDeclensionFor(partOfSpeech, declensionInput)) {
			fields.declension = `“${declensionInput}” is not a declension ${aWord(partOfSpeech)} files under — use ${declensionsFor(partOfSpeech).join(" | ")}.`;
		} else {
			declension = declensionInput;
		}
	} else if (asks !== undefined && declensionInput !== "") {
		fields.declension = `${opens(aWord(partOfSpeech))} does not decline, so it cannot carry a declension.`;
	}

	const conjugationInput = text(raw.conjugation);
	let conjugation: Conjugation | null = null;

	if (asks === "conjugation") {
		if (conjugationInput === "") {
			fields.conjugation = `${opens(aWord(partOfSpeech))} inflects, so say how (${CONJUGATIONS.join(" | ")}).`;
		} else if (!isConjugation(conjugationInput)) {
			fields.conjugation = `“${conjugationInput}” is not one of ${CONJUGATIONS.join(" | ")}.`;
		} else {
			conjugation = conjugationInput;
		}
	} else if (asks !== undefined && conjugationInput !== "") {
		fields.conjugation = `${opens(aWord(partOfSpeech))} does not conjugate, so it cannot carry a conjugation.`;
	}

	// --- terminations ------------------------------------------------------
	// The follow-up question to declension, and the only one that depends on an
	// answer rather than on the part of speech: a 3rd-declension adjective has
	// to say how many forms it files with, because counting them cannot.
	const terminationsInput = text(raw.terminations);
	let terminations: Terminations | null = null;

	if (hasTerminations(partOfSpeech, declensionInput)) {
		if (terminationsInput === "") {
			fields.terminations = `A 3rd-declension adjective files with one, two or three terminations (${TERMINATIONS.join(" | ")}) — acer, acris, acre is three.`;
		} else if (!isTerminations(terminationsInput)) {
			fields.terminations = `“${terminationsInput}” is not one of ${TERMINATIONS.join(" | ")}.`;
		} else {
			terminations = terminationsInput;
		}
	} else if (terminationsInput !== "") {
		// Said precisely, because "1-2 adjective" and "3rd-declension noun" are
		// wrong here for two different reasons and the editor should know which.
		fields.terminations =
			partOfSpeech === "adjective"
				? `Terminations are counted for 3rd-declension adjectives only, and this one is ${declensionInput === "" ? "not yet given a declension" : `“${declensionInput}”`}.`
				: `Only an adjective is filed by its terminations, and this is ${aWord(partOfSpeech)}.`;
	}

	// --- stem class ----------------------------------------------------------
	// The other follow-up to `3`, for nouns as well as adjectives.
	const stemClassInput = text(raw.stemClass);
	let stemClass: StemClass | null = null;

	if (hasStemClass(partOfSpeech, declensionInput)) {
		if (stemClassInput === "") {
			fields.stemClass = `A 3rd-declension word is a consonant stem or an i-stem (${STEM_CLASSES.join(" | ")}) — pater, patrum; urbs, urbium.`;
		} else if (!isStemClass(stemClassInput)) {
			fields.stemClass = `“${stemClassInput}” is not one of ${STEM_CLASSES.join(" | ")}.`;
		} else {
			stemClass = stemClassInput;
		}
	} else if (stemClassInput !== "") {
		fields.stemClass =
			partOfSpeech === "noun" || partOfSpeech === "adjective"
				? `Only the 3rd declension has i-stems, and this ${partOfSpeech} is ${declensionInput === "" ? "not yet given a declension" : `“${declensionInput}”`}.`
				: `Only a noun or an adjective is an i-stem or a consonant stem, and this is ${aWord(partOfSpeech)}.`;
	}

	// --- passive -------------------------------------------------------------
	// The follow-up to a regular conjugation.
	const passiveInput = text(raw.passive);
	let passive: Passive | null = null;

	if (hasPassive(partOfSpeech, conjugationInput)) {
		if (passiveInput === "") {
			fields.passive = `Say how the verb is used in the passive (${PASSIVES.join(" | ")}): dūcor is personal, venītur impersonal, a deponent none.`;
		} else if (!isPassive(passiveInput)) {
			fields.passive = `“${passiveInput}” is not one of ${PASSIVES.join(" | ")}.`;
		} else if (lemma.endsWith("r") && passiveInput !== "none") {
			fields.passive =
				"A deponent's passive forms are active in meaning (hortātur, “he urges”), so it has no passive of its own: none.";
		} else {
			passive = passiveInput;
		}
	} else if (passiveInput !== "") {
		fields.passive =
			partOfSpeech === "verb"
				? `Only a verb with a regular conjugation is asked about its passive, and this one is ${conjugationInput === "" ? "not yet given a conjugation" : `“${conjugationInput}”`}.`
				: `Only a verb has a passive, and this is ${aWord(partOfSpeech)}.`;
	}

	// --- gender ------------------------------------------------------------
	// A noun's third filing fact, and nothing else has one: an adjective
	// inflects for every gender rather than having one of its own.
	const genderInput = text(raw.gender);
	let gender: Gender | null = null;

	if (partOfSpeech === "noun") {
		if (genderInput === "") {
			fields.gender = `A noun is filed with its gender (${GENDERS.join(" | ")}).`;
		} else if (!isGender(genderInput)) {
			fields.gender = `“${genderInput}” is not one of ${GENDERS.join(" | ")}.`;
		} else {
			gender = genderInput;
		}
	} else if (asks !== undefined && genderInput !== "") {
		fields.gender = `Only nouns carry a gender, and this is ${aWord(partOfSpeech)}.`;
	}

	// --- principal parts ---------------------------------------------------
	// The rest of the dictionary filing: the four parts for a verb, the genitive
	// for a noun, and null wherever the lemma is the whole filing.
	const principalPartsInput = latin(raw.principalParts);
	let principalParts: string | null = null;

	if (hasPrincipalParts(partOfSpeech, declensionInput)) {
		const suspectPart = suspectCharacter(principalPartsInput);

		if (principalPartsInput === "") {
			fields.principalParts = EMPTY_FILING[partOfSpeech];
		} else if (suspectPart) {
			fields.principalParts = suspectPart;
		} else {
			principalParts = principalPartsInput;
		}
	} else if (asks !== undefined && principalPartsInput !== "") {
		// Indeclinables land here, and "the lemma is the whole filing for a noun"
		// would be a lie about nouns in general.
		fields.principalParts =
			partOfSpeech === "noun"
				? "An indeclinable noun never changes shape, so it has no genitive to file."
				: partOfSpeech === "adjective"
					? "An indeclinable adjective never changes shape, so it has no other terminations to file."
					: partOfSpeech === "pronoun"
						? "An indeclinable pronoun never changes shape, so it has no other forms to file."
						: `The lemma is the whole filing for ${aWord(partOfSpeech)}, so leave this empty.`;
	}

	// --- governs -----------------------------------------------------------
	// A preposition's filing is incomplete without the case it takes, the way
	// a noun's is without its gender. Everything else leaves the entry's empty;
	// a verb says it on the sense that takes it, if at all.
	const governsInput = text(raw.governs);
	const governed = readCases(governsInput);
	let governs: string | null = null;

	if (hasGoverns(partOfSpeech)) {
		if (governed.unknown.length > 0) {
			fields.governs = `“${governed.unknown[0]}” is not one of ${GOVERNED_CASES.join(" | ")}.`;
		} else if (governed.cases.length === 0) {
			fields.governs = `A preposition is filed with the case it takes (${GOVERNED_CASES.join(" | ")}) — ad the accusative; in the accusative or the ablative.`;
		} else {
			governs = formatCases(governed.cases);
		}
	} else if (asks !== undefined && governsInput !== "") {
		fields.governs =
			senseGoverns(partOfSpeech, "") === "optional"
				? `${opens(aWord(partOfSpeech))} says which case it takes on the sense that takes it: pāreō takes the dative when it means “obey” and nothing when it means “appear”.`
				: `Only a preposition governs a case, and this is ${aWord(partOfSpeech)}.`;
	}

	// Which of the three questions a sense is asked. Undefined — ask nothing —
	// while the part of speech is unclassified or the entry's own answer is
	// wrong: judging senses against a case list that is about to change would
	// only produce messages that stop being true the moment it is fixed.
	const senseAsk =
		asks === undefined || fields.governs !== undefined
			? undefined
			: senseGoverns(partOfSpeech, governs ?? "");

	// --- senses ------------------------------------------------------------
	// Rank is position, so ranks run 1..n by construction. That is also why a
	// blank meaning in the middle is an error rather than a row to skip:
	// skipping it would silently renumber every sense after it.
	const senses = (Array.isArray(raw.senses) ? raw.senses : []).map((sense) => {
		const row = (
			typeof sense === "object" && sense !== null ? sense : {}
		) as Record<string, unknown>;

		return {
			meaningEn: text(row.meaningEn),
			usage: text(row.usage) || null,
			// Read raw here and settled below, where the entry's answer is known.
			governs: text(row.governs) || null,
			// The example is Latin, and the detail page renders it under lang="la"
			// — so it answers to the same script rule the lemma does.
			exampleLa: latin(row.exampleLa) || null,
			exampleEn: text(row.exampleEn) || null,
		};
	});

	if (senses.length === 0) {
		fields.senses = "A word with no meaning is not an entry — add a sense.";
	}

	senses.forEach((sense, i) => {
		if (sense.meaningEn === "") {
			fields[`senses.${i}.meaningEn`] = `Sense ${i + 1} has no meaning.`;
		}

		const suspectExample =
			sense.exampleLa === null ? null : suspectCharacter(sense.exampleLa);

		if (suspectExample) {
			fields[`senses.${i}.exampleLa`] = suspectExample;
		}

		// One-way: a Latin line on its own is an example a reader can work at,
		// but a translation with nothing above it renders as a quotation of
		// nothing. See the detail page, which sets them in that order.
		if (sense.exampleEn !== null && sense.exampleLa === null) {
			fields[`senses.${i}.exampleEn`] =
				`Sense ${i + 1} has a translation but no Latin example to translate.`;
		}

		// The case this sense takes, held to whichever of the three questions
		// senseGoverns says it is being asked. Canonicalised in place, so what is
		// written is the one spelling check-governs.ts expects.
		const key = `senses.${i}.governs`;
		const taken = readCases(sense.governs ?? "");
		const answered = taken.cases.length > 0 || taken.unknown.length > 0;

		if (senseAsk === undefined) return;

		if (taken.unknown.length > 0 && senseAsk !== "inapplicable") {
			fields[key] =
				`“${taken.unknown[0]}” is not one of ${GOVERNED_CASES.join(" | ")}.`;
		} else if (senseAsk === "required") {
			const outside = taken.cases.filter((c) => !governed.cases.includes(c));

			if (!answered) {
				fields[key] =
					`Sense ${i + 1} does not say which case it takes — this preposition governs ${theCases(governed.cases)}, so every sense has to say which.`;
			} else if (outside.length > 0) {
				fields[key] =
					`Sense ${i + 1} takes ${theCases(outside)}, which this preposition is not filed as governing.`;
			}
		} else if (senseAsk === "inapplicable" && answered) {
			fields[key] = hasGoverns(partOfSpeech)
				? `Sense ${i + 1} says which case it takes, but this preposition only ever takes ${theCases(governed.cases)}, so its senses need not say.`
				: `Sense ${i + 1} says which case it takes, and only the senses of a preposition, verb or adjective do.`;
		}

		sense.governs = taken.cases.length > 0 ? formatCases(taken.cases) : null;
	});

	// Every case a preposition claims needs a meaning to show for it, or the
	// card says "+ acc./abl." above a list with no accusative in it. Checked
	// only once each sense has answered cleanly, so one gap is one message.
	if (
		senseAsk === "required" &&
		!senses.some((_, i) => fields[`senses.${i}.governs`] !== undefined)
	) {
		const shown = new Set(
			senses.flatMap((sense) => readCases(sense.governs ?? "").cases),
		);
		const unshown = governed.cases.filter((c) => !shown.has(c));

		if (unshown.length > 0) {
			fields.governs = `Filed as taking ${theCases(unshown)}, but no sense takes it — tick it on a sense, or untick it here.`;
		}
	}

	if (Object.keys(fields).length > 0) {
		throw new EntryValidationError(fields);
	}

	return {
		lemma,
		// Derived here rather than by the caller, so the row this hands on already
		// satisfies check-lemmas: lemma_plain is never typed, only computed.
		lemmaPlain: normalizeLemma(lemma),
		partOfSpeech: partOfSpeech as PartOfSpeech,
		principalParts,
		gender,
		declension,
		terminations,
		stemClass,
		conjugation,
		passive,
		governs,
		notes: text(raw.notes) || null,
		// The empty case threw above; this cast is what tells the type that.
		senses: senses as [SenseDraft, ...Array<SenseDraft>],
	};
}
