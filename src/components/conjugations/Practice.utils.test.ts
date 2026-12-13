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
	type PracticeState,
	type PracticeVerb,
	parsePracticeState,
	practiceForms,
	type Question,
} from "#/components/conjugations/Practice.utils";
import { paradigm } from "#/utils/inflection/paradigm";
import type { Filing } from "#/utils/inflection/types";

const verb = (
	principalParts: string,
	conjugation: string,
	passive = "personal",
): PracticeVerb => {
	const filing: Filing = {
		lemma: principalParts.split(", ")[0],
		partOfSpeech: "verb",
		principalParts,
		conjugation,
		gender: null,
		declension: null,
		terminations: null,
		stemClass: null,
		passive,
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

test("the pool is five verbs, twenty mood, tense and voice triples, six persons", () => {
	assert.equal(POOL.cells.length, 600);
	assert.equal(new Set(POOL.cells.map((cell) => cell.lemma)).size, 5);
});

test("the pool holds main forms only", () => {
	const forms = new Set(POOL.cells.map((cell) => cell.form));
	assert.ok(forms.has("salūtāvērunt"));
	assert.ok(!forms.has("salūtāvēre"));
	assert.ok(!forms.has("salūtāstī"));
	assert.ok(forms.has("salūtāris"));
	assert.ok(!forms.has("salūtāre"));
});

test("the perfect passives are the participle and a tense of sum", () => {
	const cell = (form: string) => question(form).readings[0];
	assert.deepEqual(cell("ductus sum"), {
		mood: "indicative",
		tense: "perfect",
		voice: "passive",
		person: "1sg",
		lemma: "dūcō",
		homonym: 1,
	});
	assert.equal(cell("monitī erant").tense, "pluperfect");
	assert.equal(cell("audītus eris").tense, "futurePerfect");
	assert.equal(cell("captī sīmus").mood, "subjunctive");
	assert.equal(cell("salūtātus esset").tense, "pluperfect");
});

test("a verb without an active perfect gets no perfect passive", () => {
	const { cells } = buildPool([verb("audeō, audēre, ausus sum", "2")]);
	assert.ok(cells.some((cell) => cell.voice === "passive"));
	assert.ok(!cells.some((cell) => cell.form.includes(" ")));
});

test("an impersonal passive is asked in the 3rd singular, with the neuter participle", () => {
	const { cells } = buildPool([
		verb("veniō, venīre, vēnī, ventum", "4", "impersonal"),
	]);
	const passives = cells.filter((cell) => cell.voice === "passive");
	assert.ok(passives.every((cell) => cell.person === "3sg"));
	const forms = new Set(passives.map((cell) => cell.form));
	for (const form of ["venītur", "veniētur", "ventum est", "ventum esset"]) {
		assert.ok(forms.has(form), form);
	}
	assert.ok(!forms.has("venior"));
	assert.ok(!forms.has("ventus est"));
	// The active keeps every person.
	assert.ok(cells.some((cell) => cell.form === "venīmus"));
});

test("a verb filed with no passive is asked about in the active only", () => {
	const { cells } = buildPool([verb("audeō, audēre, ausus sum", "2", "none")]);
	assert.ok(cells.length > 0);
	assert.ok(cells.every((cell) => cell.voice === "active"));
});

test("a deponent has no forms to ask about", () => {
	const { forms } = verb("hortor, hortārī, hortātus sum", "1");
	assert.ok(forms.every((form) => form === null));
});

test("an impersonal verb is asked about in the 3rd singular only", () => {
	const { cells } = buildPool([verb("oportet, oportēre, oportuit", "2")]);
	assert.ok(cells.length > 0);
	assert.ok(cells.every((cell) => cell.person === "3sg"));
});

test("a form with one reading is right only on mood, tense and voice together", () => {
	const q = question("salūtāveram");
	const right: Answer = {
		mood: "indicative",
		tense: "pluperfect",
		voice: "active",
	};
	assert.equal(grade(q, right).correct, true);

	const wrongTense = grade(q, { ...right, tense: "perfect" });
	assert.equal(wrongTense.correct, false);
	assert.deepEqual(wrongTense.parts, {
		mood: true,
		tense: false,
		voice: true,
	});
	assert.equal(wrongTense.reading.tense, "pluperfect");

	const wrongVoice = grade(q, { ...right, voice: "passive" });
	assert.equal(wrongVoice.correct, false);
	assert.deepEqual(wrongVoice.parts, {
		mood: true,
		tense: true,
		voice: false,
	});
});

test("dūcam is right as future indicative and as present subjunctive", () => {
	const q = question("dūcam");
	assert.equal(q.readings.length, 2);

	const future = grade(q, {
		mood: "indicative",
		tense: "future",
		voice: "active",
	});
	assert.equal(future.correct, true);
	assert.equal(future.others[0].mood, "subjunctive");
	assert.equal(future.others[0].tense, "present");

	const present = grade(q, {
		mood: "subjunctive",
		tense: "present",
		voice: "active",
	});
	assert.equal(present.correct, true);
	assert.equal(present.others[0].tense, "future");
});

test("dūcar is right as future indicative passive and as present subjunctive passive", () => {
	const q = question("dūcar");
	assert.equal(q.readings.length, 2);
	assert.equal(
		grade(q, { mood: "indicative", tense: "future", voice: "passive" }).correct,
		true,
	);
	assert.equal(
		grade(q, { mood: "subjunctive", tense: "present", voice: "passive" })
			.correct,
		true,
	);
});

test("-erit and -erint are right as future perfect and as perfect subjunctive", () => {
	for (const form of ["salūtāverit", "dūxerit", "monuerint", "cēperint"]) {
		const q = question(form);
		assert.equal(
			grade(q, { mood: "indicative", tense: "futurePerfect", voice: "active" })
				.correct,
			true,
		);
		assert.equal(
			grade(q, { mood: "subjunctive", tense: "perfect", voice: "active" })
				.correct,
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
		voice: "active",
	});
	assert.equal(result.correct, false);
	assert.equal(result.reading.mood, "subjunctive");
	assert.equal(result.reading.tense, "present");
});

test("missing parts are named in the order of the form", () => {
	assert.deepEqual(missingParts(EMPTY_ANSWER), ["mood", "tense", "voice"]);
	assert.deepEqual(
		missingParts({ mood: "indicative", tense: null, voice: "passive" }),
		["tense"],
	);
});

test("the subjunctive has no future", () => {
	assert.equal(
		isImpossible({ ...EMPTY_ANSWER, mood: "subjunctive", tense: "future" }),
		true,
	);
	assert.equal(
		isImpossible({
			mood: "subjunctive",
			tense: "futurePerfect",
			voice: "passive",
		}),
		true,
	);
	assert.equal(
		isImpossible({ ...EMPTY_ANSWER, mood: "indicative", tense: "future" }),
		false,
	);
	assert.equal(isImpossible({ ...EMPTY_ANSWER, tense: "future" }), false);
});

test("each mood, tense and voice triple is drawn equally often", () => {
	const counts = new Map<string, number>();
	for (let i = 0; i < 20; i++) {
		// 0.025, 0.075 … lands once in each twentieth; the second number picks the cell.
		const q = drawQuestion(POOL, null, sequence((i + 0.5) / 20, 0));
		assert.ok(q);
		const { mood, tense, voice } = q.readings[0];
		const key = `${mood} ${tense} ${voice}`;
		counts.set(key, (counts.get(key) ?? 0) + 1);
	}
	assert.equal(counts.size, 20);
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

const SAVED: PracticeState = {
	question: question("dūcam"),
	answer: { mood: "indicative", tense: "future", voice: "active" },
	checked: true,
	score: { correct: 3, total: 5 },
};

test("a saved state reads back as it was", () => {
	assert.deepEqual(parsePracticeState(JSON.stringify(SAVED)), SAVED);
	const unchecked = { ...SAVED, answer: EMPTY_ANSWER, checked: false };
	assert.deepEqual(parsePracticeState(JSON.stringify(unchecked)), unchecked);
});

test("nothing saved, or nothing readable, gives null", () => {
	assert.equal(parsePracticeState(null), null);
	assert.equal(parsePracticeState(""), null);
	assert.equal(parsePracticeState("{not json"), null);
	assert.equal(parsePracticeState("null"), null);
	assert.equal(parsePracticeState("[]"), null);
});

test("a saved state of the wrong shape gives null", () => {
	const broken = (change: object) =>
		parsePracticeState(JSON.stringify({ ...SAVED, ...change }));
	assert.equal(broken({ question: null }), null);
	assert.equal(broken({ question: { form: "dūcam", readings: [] } }), null);
	assert.equal(
		broken({
			question: {
				form: "dūcam",
				readings: [{ ...SAVED.question.readings[0], tense: "aorist" }],
			},
		}),
		null,
	);
	assert.equal(
		broken({ answer: { mood: "optative", tense: null, voice: null } }),
		null,
	);
	assert.equal(
		broken({ answer: { mood: null, tense: null, voice: "middle" } }),
		null,
	);
	// A v1 reading has no voice.
	const { voice: _, ...v1Reading } = SAVED.question.readings[0];
	assert.equal(
		broken({ question: { form: "dūcam", readings: [v1Reading] } }),
		null,
	);
	assert.equal(broken({ checked: "yes" }), null);
	assert.equal(broken({ score: { correct: 6, total: 5 } }), null);
	assert.equal(broken({ score: { correct: -1, total: 5 } }), null);
});

test("a checked answer has to be complete", () => {
	const gap = { ...SAVED, answer: { ...SAVED.answer, voice: null } };
	assert.equal(parsePracticeState(JSON.stringify(gap)), null);
});
