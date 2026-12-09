// Data and logic for /grammar/conjugations/practice — no JSX, so the tests can import it.

import type { Cell as GeneratedCell } from "#/utils/inflection/types";
import {
	MOOD_TENSES,
	type Mood,
	PERSONS,
	type Person,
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

export type Answer = {
	mood: Mood | null;
	tense: Tense | null;
	person: Person | null;
};

export const EMPTY_ANSWER: Answer = { mood: null, tense: null, person: null };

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

export const PARTS: Part[] = ["mood", "tense", "person"];

export function missingParts(answer: Answer): Part[] {
	return PARTS.filter((part) => answer[part] === null);
}

export type Grade = {
	correct: boolean;
	/** The reading the answer is measured against: the one it matches best. */
	reading: Reading;
	/** Which of the three choices agree with that reading. */
	parts: Record<Part, boolean>;
	/** The form's other readings, named in the feedback. */
	others: Reading[];
};

const partsMatching = (answer: Answer, reading: Reading) => ({
	mood: answer.mood === reading.mood,
	tense: answer.tense === reading.tense,
	person: answer.person === reading.person,
});

const score = (parts: Record<Part, boolean>) =>
	PARTS.filter((part) => parts[part]).length;

/** Right when all three choices match any one reading of the form. */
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
