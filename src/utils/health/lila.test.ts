import assert from "node:assert/strict";
import { test } from "node:test";

import type { Lexeme, Voices } from "#/utils/entries/frequency";
import { disagreements } from "#/utils/health/lila";

/** A filed verb and LASLA's word for it, with its finite forms by voice (counts from LASLA). */
function compare(lemma: string, passive: string | null, voices?: Voices) {
	const entry = {
		id: 1,
		lemma,
		homonym: 1,
		partOfSpeech: "verb",
		declension: null,
		conjugation: "3",
		gender: null,
		passive,
	};
	const lexeme: Lexeme = {
		lemma,
		prosody: "",
		upos: "VERB",
		flcat: "v3",
		gender: "",
		count: 500,
		rank: 500,
		...(voices ? { voices } : {}),
	};
	return disagreements(entry, [lexeme]).map(({ field, ours, theirs }) => ({
		field,
		ours,
		theirs,
	}));
}

test("a verb filed personal whose passives are all 3rd singular is flagged impersonal", () => {
	assert.deepEqual(compare("currō", "personal", [169, 4, 0]), [
		{ field: "passive", ours: "personal", theirs: "impersonal" },
	]);
});

test("a verb filed personal, used often and never in the passive, is flagged none", () => {
	assert.deepEqual(compare("ambulō", "personal", [61, 0, 0]), [
		{ field: "passive", ours: "personal", theirs: "none" },
	]);
});

test("a personal passive anywhere outside the 3rd singular is personal", () => {
	assert.deepEqual(compare("dūcō", "personal", [669, 71, 81]), []);
	assert.deepEqual(compare("dūcō", "impersonal", [669, 71, 81]), [
		{ field: "passive", ours: "impersonal", theirs: "personal" },
	]);
	assert.deepEqual(compare("dūcō", "none", [669, 71, 81]), [
		{ field: "passive", ours: "none", theirs: "personal" },
	]);
});

test("an impersonal passive LASLA never uses is no contradiction", () => {
	assert.deepEqual(compare("sedeō", "impersonal", [267, 0, 0]), []);
	assert.deepEqual(compare("veniō", "impersonal", [2333, 17, 0]), []);
});

test("too few passives, a deponent, or an unanswered filing gets no opinion", () => {
	assert.deepEqual(compare("x", "personal", [30, 2, 0]), []);
	assert.deepEqual(compare("x", "personal", [30, 0, 0]), []);
	assert.deepEqual(compare("hortor", "none", [0, 75, 71]), []);
	assert.deepEqual(compare("currō", null, [169, 4, 0]), []);
	assert.deepEqual(compare("currō", "personal"), []);
});
