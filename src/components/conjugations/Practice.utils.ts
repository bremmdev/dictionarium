// Data and logic for /grammar/conjugations/practice — no JSX, so the tests can import it.

import type { Cell as GeneratedCell } from "#/utils/inflection/types";
import {
	MOOD_TENSES,
	type Mood,
	PERSONS,
	type Person,
	TENSES,
	type Tense,
} from "./Conjugations.utils";

export const PRACTICE_MOODS = ["indicative", "subjunctive"] as const;

/** The ten mood and tense pairs. */
const PAIRS = PRACTICE_MOODS.flatMap((mood) =>
	MOOD_TENSES[mood].map((tense) => ({ mood, tense })),
);

/** Every cell the practice asks about, in a fixed order, so a verb's forms travel as a bare list. */
const SLOTS = PAIRS.flatMap(({ mood, tense }) =>
	PERSONS.map((person) => ({ mood, tense, person })),
);

/** One verb of the pool: its forms in SLOTS order, null where it has none. */
export type PracticeVerb = {
	lemma: string;
	homonym: number;
	forms: Array<string | null>;
};

/** The active indicative and subjunctive main forms of a generated paradigm, in SLOTS order. */
export function practiceForms(
	cells: ReadonlyArray<GeneratedCell>,
): Array<string | null> {
	const found = new Map<string, string>();
	for (const { form, analysis, variant } of cells) {
		if (variant || analysis.kind !== "finite") continue;
		if (analysis.voice !== "active" || analysis.deponent) continue;
		const key = `${analysis.mood} ${analysis.tense} ${analysis.person}`;
		if (!found.has(key)) found.set(key, form);
	}
	return SLOTS.map(
		({ mood, tense, person }) =>
			found.get(`${mood} ${tense} ${person}`) ?? null,
	);
}

/** One cell of a paradigm: which form a verb takes for this mood, tense and person. */
export type Reading = {
	mood: Mood;
	tense: Tense;
	person: Person;
	lemma: string;
	homonym: number;
};

export type Question = {
	form: string;
	/** Every cell this form fills: dūcam is both future indicative and present subjunctive. */
	readings: Reading[];
};

/** What the learner names: mood and tense. The person is shown in the feedback, not asked. */
export type Answer = {
	mood: Mood | null;
	tense: Tense | null;
};

export const EMPTY_ANSWER: Answer = { mood: null, tense: null };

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
 * A mood and tense pair first, then a cell within it, so the indicative's two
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
	const pairs = PAIRS.filter(({ mood, tense }) =>
		pool.cells.some(
			(cell) =>
				cell.mood === mood && cell.tense === tense && cell.form !== avoid,
		),
	);
	if (pairs.length === 0) return null;
	const { mood, tense } = pick(pairs, random);
	const cells = pool.cells.filter(
		(cell) => cell.mood === mood && cell.tense === tense && cell.form !== avoid,
	);
	const { form } = pick(cells, random);
	return { form, readings: pool.readingsByForm.get(form) ?? [] };
}

export type Part = keyof Answer;

export const PARTS: Part[] = ["mood", "tense"];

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
const STORAGE_KEY = "conjugation-practice:v1";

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
	(value.tense === null || isOneOf(TENSES, value.tense));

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
