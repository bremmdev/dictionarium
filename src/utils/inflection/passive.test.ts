import assert from "node:assert/strict";
import { test } from "node:test";

import { passiveParts } from "#/utils/inflection/passive";

function verb(
	principalParts: string,
	conjugation: string,
	passive: string | null,
) {
	return {
		lemma: principalParts.split(", ")[0],
		partOfSpeech: "verb",
		principalParts,
		conjugation,
		passive,
		declension: null,
		gender: null,
		terminations: null,
		stemClass: null,
	};
}

test("a personal passive gives its 1st singular, infinitive and perfect", () => {
	assert.deepEqual(
		passiveParts(verb("dūcō, dūcere, dūxī, ductum", "3", "personal")),
		{
			use: "personal",
			present: "dūcor",
			infinitive: "dūcī",
			perfect: "ductus sum",
		},
	);
});

test("an impersonal passive gives the 3rd singular and the neuter perfect", () => {
	assert.deepEqual(
		passiveParts(verb("veniō, venīre, vēnī, ventum", "4", "impersonal")),
		{
			use: "impersonal",
			present: "venītur",
			infinitive: "venīrī",
			perfect: "ventum est",
		},
	);
});

test("no supine, no perfect passive", () => {
	assert.deepEqual(
		passiveParts(verb("timeō, timēre, timuī", "2", "personal")),
		{
			use: "personal",
			present: "timeor",
			infinitive: "timērī",
			perfect: null,
		},
	);
});

test("faciō's present system is fīō's, its perfect its own", () => {
	assert.deepEqual(
		passiveParts(verb("faciō, facere, fēcī, factum", "3io", "personal")),
		{
			use: "personal",
			present: "fīō",
			infinitive: "fierī",
			perfect: "factus sum",
			from: "fīō",
		},
	);
});

test("none and deponents say only that", () => {
	assert.deepEqual(
		passiveParts(verb("valeō, valēre, valuī, valitum", "2", "none")),
		{ use: "none" },
	);
	assert.deepEqual(
		passiveParts(verb("hortor, hortārī, hortātus sum", "1", "none")),
		{ use: "deponent" },
	);
});

test("an unanswered or irregular verb says nothing", () => {
	assert.equal(
		passiveParts(verb("amō, amāre, amāvī, amātum", "1", null)),
		null,
	);
	assert.equal(
		passiveParts(verb("volō, velle, voluī", "irregular", null)),
		null,
	);
});
