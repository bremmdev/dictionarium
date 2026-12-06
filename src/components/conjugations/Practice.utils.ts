// Data and logic for /grammar/conjugations/practice — no JSX, so the tests can import it.

import {
	CONJUGATION_GROUPS,
	MOOD_TENSES,
	type Mood,
	PERSONS,
	type Person,
	type Tense,
} from "./Conjugations.utils";

export const PRACTICE_MOODS = ["indicative", "subjunctive"] as const;

/** One cell of a paradigm: which form a verb takes for this mood, tense and person. */
export type Reading = {
	mood: Mood;
	tense: Tense;
	person: Person;
	lemma: string;
	/** The verb's group anchor on /grammar/conjugations. */
	groupId: string;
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

type Cell = Reading & { form: string };

/** Every active indicative and subjunctive form of the five example verbs; alts left out. */
export const CELLS: Cell[] = CONJUGATION_GROUPS.flatMap((group) =>
	group.verbs.flatMap((verb) =>
		PRACTICE_MOODS.flatMap((mood) =>
			MOOD_TENSES[mood].flatMap((tense) =>
				PERSONS.flatMap((person) => {
					const tenses: Partial<
						Record<Tense, Record<Person, { form: string }>>
					> = verb[mood]?.active ?? {};
					const form = tenses[tense]?.[person]?.form;
					return form
						? [
								{
									form,
									mood,
									tense,
									person,
									lemma: verb.principalParts[0],
									groupId: group.id,
								},
							]
						: [];
				}),
			),
		),
	),
);

const READINGS_BY_FORM = new Map<string, Reading[]>();
for (const { form, ...reading } of CELLS) {
	READINGS_BY_FORM.set(form, [...(READINGS_BY_FORM.get(form) ?? []), reading]);
}

/** The ten mood and tense pairs, each drawn equally often. */
const PAIRS = PRACTICE_MOODS.flatMap((mood) =>
	MOOD_TENSES[mood].map((tense) => ({ mood, tense })),
);

const pick = <T>(items: ReadonlyArray<T>, random: () => number): T =>
	items[Math.floor(random() * items.length)];

/**
 * A mood and tense pair first, then a cell within it, so the indicative's two
 * extra tenses do not tip the draw towards it. Never the same form twice running.
 */
export function drawQuestion(
	previousForm: string | null = null,
	random: () => number = Math.random,
): Question {
	for (;;) {
		const { mood, tense } = pick(PAIRS, random);
		const cells = CELLS.filter(
			(cell) =>
				cell.mood === mood &&
				cell.tense === tense &&
				cell.form !== previousForm,
		);
		if (cells.length === 0) continue;
		const { form } = pick(cells, random);
		return { form, readings: READINGS_BY_FORM.get(form) ?? [] };
	}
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
