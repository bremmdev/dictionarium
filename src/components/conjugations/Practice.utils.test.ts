import assert from "node:assert/strict";
import { test } from "node:test";

import {
	type Answer,
	buildPool,
	drawQuestion,
	EMPTY_ANSWER,
	grade,
	isImpossible,
	missingParts,
	type PracticeVerb,
	practiceForms,
	type Question,
} from "#/components/conjugations/Practice.utils";
import { paradigm } from "#/utils/inflection/paradigm";
import type { Filing } from "#/utils/inflection/types";

const verb = (principalParts: string, conjugation: string): PracticeVerb => {
	const filing: Filing = {
		lemma: principalParts.split(", ")[0],
		partOfSpeech: "verb",
		principalParts,
		conjugation,
		gender: null,
		declension: null,
		terminations: null,
		stemClass: null,
	};
	return {
		lemma: filing.lemma,
		homonym: 1,
		forms: practiceForms(paradigm(filing)),
	};
};

/** The five example verbs, generated the way the server builds the Core verbs. */
const POOL = buildPool([
	verb("salūtō, salūtāre, salūtāvī, salūtātum", "1"),
	verb("moneō, monēre, monuī, monitum", "2"),
	verb("dūcō, dūcere, dūxī, ductum", "3"),
	verb("audiō, audīre, audīvī, audītum", "4"),
	verb("capiō, capere, cēpī, captum", "3io"),
]);

const question = (form: string): Question => {
	const readings = POOL.readingsByForm.get(form) ?? [];
	assert.ok(readings.length > 0, `${form} is not in the pool`);
	return { form, readings };
};

/** A fixed sequence standing in for Math.random. */
const sequence = (...values: number[]) => {
	let i = 0;
	return () => values[i++ % values.length];
};

test("the pool is five verbs, ten mood and tense pairs, six persons", () => {
	assert.equal(POOL.cells.length, 300);
	assert.equal(new Set(POOL.cells.map((cell) => cell.lemma)).size, 5);
});

test("the pool holds main forms only", () => {
	const forms = new Set(POOL.cells.map((cell) => cell.form));
	assert.ok(forms.has("salūtāvērunt"));
	assert.ok(!forms.has("salūtāvēre"));
	assert.ok(!forms.has("salūtāstī"));
});

test("a deponent has no active forms to ask about", () => {
	const { forms } = verb("hortor, hortārī, hortātus sum", "1");
	assert.ok(forms.every((form) => form === null));
});

test("an impersonal verb is asked about in the 3rd singular only", () => {
	const { cells } = buildPool([verb("oportet, oportēre, oportuit", "2")]);
	assert.ok(cells.length > 0);
	assert.ok(cells.every((cell) => cell.person === "3sg"));
});

test("a form with one reading is right only on all three parts", () => {
	const q = question("salūtāveram");
	const right: Answer = {
		mood: "indicative",
		tense: "pluperfect",
		person: "1sg",
	};
	assert.equal(grade(q, right).correct, true);

	const wrongTense = grade(q, { ...right, tense: "perfect" });
	assert.equal(wrongTense.correct, false);
	assert.deepEqual(wrongTense.parts, {
		mood: true,
		tense: false,
		person: true,
	});
	assert.equal(wrongTense.reading.tense, "pluperfect");
});

test("dūcam is right as future indicative and as present subjunctive", () => {
	const q = question("dūcam");
	assert.equal(q.readings.length, 2);

	const future = grade(q, {
		mood: "indicative",
		tense: "future",
		person: "1sg",
	});
	assert.equal(future.correct, true);
	assert.equal(future.others[0].mood, "subjunctive");
	assert.equal(future.others[0].tense, "present");

	const present = grade(q, {
		mood: "subjunctive",
		tense: "present",
		person: "1sg",
	});
	assert.equal(present.correct, true);
	assert.equal(present.others[0].tense, "future");
});

test("-erit and -erint are right as future perfect and as perfect subjunctive", () => {
	const forms = [
		["salūtāverit", "3sg"],
		["dūxerit", "3sg"],
		["monuerint", "3pl"],
		["cēperint", "3pl"],
	] as const;
	for (const [form, person] of forms) {
		const q = question(form);
		assert.equal(
			grade(q, { mood: "indicative", tense: "futurePerfect", person }).correct,
			true,
		);
		assert.equal(
			grade(q, { mood: "subjunctive", tense: "perfect", person }).correct,
			true,
		);
	}
});

test("macrons keep -erimus and -erīmus apart", () => {
	assert.equal(question("salūtāverimus").readings.length, 1);
	assert.equal(question("salūtāverīmus").readings.length, 1);
});

test("a wrong answer is measured against the reading it comes closest to", () => {
	const result = grade(question("dūcam"), {
		mood: "subjunctive",
		tense: "imperfect",
		person: "1sg",
	});
	assert.equal(result.correct, false);
	assert.equal(result.reading.mood, "subjunctive");
	assert.equal(result.reading.tense, "present");
});

test("missing parts are named in the order of the form", () => {
	assert.deepEqual(missingParts(EMPTY_ANSWER), ["mood", "tense", "person"]);
	assert.deepEqual(
		missingParts({ mood: "indicative", tense: null, person: "2pl" }),
		["tense"],
	);
});

test("the subjunctive has no future", () => {
	assert.equal(
		isImpossible({ mood: "subjunctive", tense: "future", person: null }),
		true,
	);
	assert.equal(
		isImpossible({ mood: "subjunctive", tense: "futurePerfect", person: null }),
		true,
	);
	assert.equal(
		isImpossible({ mood: "indicative", tense: "future", person: null }),
		false,
	);
	assert.equal(isImpossible({ ...EMPTY_ANSWER, tense: "future" }), false);
});

test("each mood and tense pair is drawn equally often", () => {
	const counts = new Map<string, number>();
	for (let i = 0; i < 10; i++) {
		// 0.05, 0.15 … lands once in each tenth; the second number picks the cell.
		const q = drawQuestion(POOL, null, sequence((i + 0.5) / 10, 0));
		assert.ok(q);
		const { mood, tense } = q.readings[0];
		counts.set(`${mood} ${tense}`, (counts.get(`${mood} ${tense}`) ?? 0) + 1);
	}
	assert.equal(counts.size, 10);
});

test("the same form is never drawn twice running", () => {
	const random = sequence(0, 0);
	const first = drawQuestion(POOL, null, random);
	assert.ok(first);
	const second = drawQuestion(POOL, first.form, random);
	assert.notEqual(second?.form, first.form);
});

test("an empty pool draws nothing", () => {
	assert.equal(drawQuestion(buildPool([])), null);
});
