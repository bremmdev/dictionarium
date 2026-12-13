// Data and logic for /grammar/conjugations/practice — no JSX, so the tests can import it.

import { IRREGULAR_VERBS } from "#/components/irregular-verbs/IrregularVerbs.utils";
import { PERFECT_PASSIVE_AUXILIARY } from "#/utils/inflection/endings";
import type { Cell as GeneratedCell } from "#/utils/inflection/types";
import {
	MOOD_TENSES,
	type Mood,
	PERSONS,
	type Person,
	TENSES,
	type Tense,
	type TenseForms,
	VOICES,
	type Voice,
} from "./Conjugations.utils";

export const PRACTICE_MOODS = ["indicative", "subjunctive"] as const;

/** The twenty mood, tense and voice triples. */
const TRIPLES = PRACTICE_MOODS.flatMap((mood) =>
	MOOD_TENSES[mood].flatMap((tense) =>
		VOICES.map((voice) => ({ mood, tense, voice })),
	),
);

/** Every cell the practice asks about, in a fixed order, so a verb's forms travel as a bare list. */
const SLOTS = TRIPLES.flatMap(({ mood, tense, voice }) =>
	PERSONS.map((person) => ({ mood, tense, voice, person })),
);

const slotKey = (slot: {
	mood: Mood;
	tense: Tense;
	voice: Voice;
	person: Person;
}) => `${slot.mood} ${slot.tense} ${slot.voice} ${slot.person}`;

/** The participle and a tense of sum: ductus erat, ductī essent. */
function perfectPassive(
	{ mood, tense, person }: { mood: Mood; tense: Tense; person: Person },
	participle: Record<"singular" | "plural", string>,
): string | null {
	const auxiliary = (
		PERFECT_PASSIVE_AUXILIARY[mood] as Partial<Record<Tense, Tense>>
	)[tense];
	if (!auxiliary) return null;
	const sum: Partial<Record<Tense, TenseForms>> | undefined =
		IRREGULAR_VERBS.find(({ id }) => id === "sum")?.[mood]?.active;
	const form = sum?.[auxiliary]?.[person].form;
	if (!form) return null;
	return `${participle[person.endsWith("pl") ? "plural" : "singular"]} ${form}`;
}

/** One verb of the pool: its forms in SLOTS order, null where it has none. */
export type PracticeVerb = {
	lemma: string;
	homonym: number;
	forms: Array<string | null>;
};

/** A paradigm's indicative and subjunctive main forms, in SLOTS order; the two-word perfect passives are built here. */
export function practiceForms(
	cells: ReadonlyArray<GeneratedCell>,
): Array<string | null> {
	const found = new Map<string, string>();
	const participle: { singular?: string; plural?: string; neuter?: string } =
		{};
	for (const { form, analysis, variant } of cells) {
		if (variant) continue;
		if (
			analysis.kind === "case" &&
			analysis.of === "perfectParticiple" &&
			analysis.case === "nominative"
		) {
			if (analysis.gender === "m") participle[analysis.number] ??= form;
			if (analysis.gender === "n" && analysis.number === "singular")
				participle.neuter ??= form;
		}
		if (analysis.kind !== "finite" || analysis.deponent) continue;
		if (!found.has(slotKey(analysis))) found.set(slotKey(analysis), form);
	}
	// Only a verb with an active perfect and a passive present has a perfect passive: not audeō, ausus sum.
	const hasPerfectPassive =
		found.has(
			slotKey({
				mood: "indicative",
				tense: "perfect",
				voice: "active",
				person: "3sg",
			}),
		) &&
		found.has(
			slotKey({
				mood: "indicative",
				tense: "present",
				voice: "passive",
				person: "3sg",
			}),
		);
	const { singular, plural, neuter } = participle;
	return SLOTS.map((slot) => {
		const form = found.get(slotKey(slot));
		if (form) return form;
		if (slot.voice !== "passive" || !hasPerfectPassive) return null;
		if (singular && plural) return perfectPassive(slot, { singular, plural });
		// An impersonal passive keeps only the neuter: ventum est.
		if (neuter && slot.person === "3sg")
			return perfectPassive(slot, { singular: neuter, plural: neuter });
		return null;
	});
}

/** One cell of a paradigm: which form a verb takes for this mood, tense, voice and person. */
export type Reading = {
	mood: Mood;
	tense: Tense;
	voice: Voice;
	person: Person;
	lemma: string;
	homonym: number;
};

export type Question = {
	form: string;
	/** Every cell this form fills: dūcam is both future indicative and present subjunctive. */
	readings: Reading[];
};

/** What the learner names: mood, tense and voice. The person is shown in the feedback, not asked. */
export type Answer = {
	mood: Mood | null;
	tense: Tense | null;
	voice: Voice | null;
};

export const EMPTY_ANSWER: Answer = { mood: null, tense: null, voice: null };

export type Cell = Reading & { form: string };

export type Pool = {
	cells: Cell[];
	readingsByForm: Map<string, Reading[]>;
};

export function buildPool(verbs: ReadonlyArray<PracticeVerb>): Pool {
	const cells = verbs.flatMap(({ lemma, homonym, forms }) =>
		SLOTS.flatMap((slot, i) => {
			const form = forms[i];
			return form ? [{ ...slot, form, lemma, homonym }] : [];
		}),
	);
	const readingsByForm = new Map<string, Reading[]>();
	for (const { form, ...reading } of cells) {
		readingsByForm.set(form, [...(readingsByForm.get(form) ?? []), reading]);
	}
	return { cells, readingsByForm };
}

const pick = <T>(items: ReadonlyArray<T>, random: () => number): T =>
	items[Math.floor(random() * items.length)];

/**
 * A mood, tense and voice first, then a cell within it, so the indicative's two
 * extra tenses do not tip the draw towards it. Never the same form twice running.
 * null for an empty pool.
 */
export function drawQuestion(
	pool: Pool,
	previousForm: string | null = null,
	random: () => number = Math.random,
): Question | null {
	// A pool of one form has to repeat it.
	const avoid = pool.readingsByForm.size > 1 ? previousForm : null;
	const inTriple =
		(triple: { mood: Mood; tense: Tense; voice: Voice }) => (cell: Cell) =>
			cell.mood === triple.mood &&
			cell.tense === triple.tense &&
			cell.voice === triple.voice &&
			cell.form !== avoid;
	const triples = TRIPLES.filter((triple) => pool.cells.some(inTriple(triple)));
	if (triples.length === 0) return null;
	const cells = pool.cells.filter(inTriple(pick(triples, random)));
	const { form } = pick(cells, random);
	return { form, readings: pool.readingsByForm.get(form) ?? [] };
}

export type Part = keyof Answer;

export const PARTS: Part[] = ["mood", "tense", "voice"];

export function missingParts(answer: Answer): Part[] {
	return PARTS.filter((part) => answer[part] === null);
}

export type Grade = {
	correct: boolean;
	/** The reading the answer is measured against: the one it matches best. */
	reading: Reading;
	/** Which of the choices agree with that reading. */
	parts: Record<Part, boolean>;
	/** The form's other readings, named in the feedback. */
	others: Reading[];
};

const partsMatching = (answer: Answer, reading: Reading) => ({
	mood: answer.mood === reading.mood,
	tense: answer.tense === reading.tense,
	voice: answer.voice === reading.voice,
});

const score = (parts: Record<Part, boolean>) =>
	PARTS.filter((part) => parts[part]).length;

/** Right when every choice matches any one reading of the form. */
export function grade(question: Question, answer: Answer): Grade {
	let best = question.readings[0];
	let bestParts = partsMatching(answer, best);
	for (const reading of question.readings.slice(1)) {
		const parts = partsMatching(answer, reading);
		if (score(parts) > score(bestParts)) {
			best = reading;
			bestParts = parts;
		}
	}
	return {
		correct: score(bestParts) === PARTS.length,
		reading: best,
		parts: bestParts,
		others: question.readings.filter((reading) => reading !== best),
	};
}

/** The subjunctive has no future, so this pair can never be right. */
export function isImpossible(answer: Answer): boolean {
	return (
		answer.mood !== null &&
		answer.tense !== null &&
		!(MOOD_TENSES[answer.mood] as ReadonlyArray<Tense>).includes(answer.tense)
	);
}

export type Score = { correct: number; total: number };

export const NO_SCORE: Score = { correct: 0, total: 0 };

/**
 * What survives a trip to the dictionary and back: the form on screen, the
 * answer, whether it was checked, and the score. The grade is worked out again.
 */
export type PracticeState = {
	question: Question;
	answer: Answer;
	checked: boolean;
	score: Score;
};

// Bump the version when PracticeState changes shape, so old sessions are dropped.
const STORAGE_KEY = "conjugation-practice:v2";

const isObject = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null;

const isOneOf = <T>(options: ReadonlyArray<T>, value: unknown): value is T =>
	options.includes(value as T);

const isCount = (value: unknown): value is number =>
	Number.isInteger(value) && (value as number) >= 0;

const isReading = (value: unknown): value is Reading =>
	isObject(value) &&
	isOneOf(PRACTICE_MOODS, value.mood) &&
	isOneOf(TENSES, value.tense) &&
	isOneOf(VOICES, value.voice) &&
	isOneOf(PERSONS, value.person) &&
	typeof value.lemma === "string" &&
	isCount(value.homonym);

const isQuestion = (value: unknown): value is Question =>
	isObject(value) &&
	typeof value.form === "string" &&
	Array.isArray(value.readings) &&
	value.readings.length > 0 &&
	value.readings.every(isReading);

const isAnswer = (value: unknown): value is Answer =>
	isObject(value) &&
	(value.mood === null || isOneOf(PRACTICE_MOODS, value.mood)) &&
	(value.tense === null || isOneOf(TENSES, value.tense)) &&
	(value.voice === null || isOneOf(VOICES, value.voice));

const isScore = (value: unknown): value is Score =>
	isObject(value) &&
	isCount(value.correct) &&
	isCount(value.total) &&
	value.correct <= value.total;

/** A saved state, or null for anything missing, malformed or from an older shape. */
export function parsePracticeState(json: string | null): PracticeState | null {
	if (json === null) return null;
	let value: unknown;
	try {
		value = JSON.parse(json);
	} catch {
		return null;
	}
	if (
		!isObject(value) ||
		!isQuestion(value.question) ||
		!isAnswer(value.answer) ||
		typeof value.checked !== "boolean" ||
		!isScore(value.score)
	) {
		return null;
	}
	// Feedback needs every part of a checked answer.
	if (value.checked && missingParts(value.answer).length > 0) return null;
	return {
		question: value.question,
		answer: value.answer,
		checked: value.checked,
		score: value.score,
	};
}

// sessionStorage throws where it is blocked; practice then just lasts for the page.
export function savePracticeState(state: PracticeState) {
	try {
		sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
	} catch {}
}

export function loadPracticeState(): PracticeState | null {
	try {
		return parsePracticeState(sessionStorage.getItem(STORAGE_KEY));
	} catch {
		return null;
	}
}
