import assert from "node:assert/strict";
import { test } from "node:test";

import {
	EntryValidationError,
	hasPrincipalParts,
	isDeclensionFor,
	parseEntryDraft,
} from "#/utils/entries/rules";

function pronoun(fields: Record<string, string>) {
	return {
		partOfSpeech: "pronoun",
		senses: [{ meaningEn: "nothing" }],
		...fields,
	};
}

function fieldsOf(input: unknown) {
	try {
		parseEntryDraft(input);
		return {};
	} catch (error) {
		if (error instanceof EntryValidationError) return error.fields;
		throw error;
	}
}

test("a pronoun can be indeclinable, and then it files no other forms", () => {
	assert.ok(isDeclensionFor("pronoun", "indeclinable"));
	assert.equal(hasPrincipalParts("pronoun", "indeclinable"), false);
	assert.equal(hasPrincipalParts("pronoun", "irregular"), true);

	const draft = parseEntryDraft(
		pronoun({ lemma: "nihil", declension: "indeclinable" }),
	);
	assert.equal(draft.declension, "indeclinable");
	assert.equal(draft.principalParts, null);
});

test("an indeclinable pronoun with forms filed is refused", () => {
	const fields = fieldsOf(
		pronoun({
			lemma: "nihil",
			declension: "indeclinable",
			principalParts: "nihil, nihilī",
		}),
	);
	assert.match(fields.principalParts ?? "", /indeclinable pronoun/);
});

test("an irregular pronoun still has to file its forms", () => {
	const fields = fieldsOf(pronoun({ lemma: "hic", declension: "irregular" }));
	assert.ok(fields.principalParts);
});

test("a numeral that declines files its terminations; one that does not, none", () => {
	const draft = parseEntryDraft({
		lemma: "ūnus",
		partOfSpeech: "numeral",
		declension: "1-2",
		principalParts: "ūnus, ūna, ūnum",
		senses: [{ meaningEn: "one" }],
	});
	assert.equal(draft.principalParts, "ūnus, ūna, ūnum");
	assert.equal(hasPrincipalParts("numeral", "indeclinable"), false);
	const fields = fieldsOf({
		lemma: "prīmus",
		partOfSpeech: "numeral",
		declension: "1-2",
		senses: [{ meaningEn: "first" }],
	});
	assert.match(fields.principalParts ?? "", /numeral/);
});

function verb(fields: Record<string, string>) {
	return {
		partOfSpeech: "verb",
		senses: [{ meaningEn: "to come" }],
		...fields,
	};
}

test("a regular verb says how it uses the passive", () => {
	const filing = {
		lemma: "veniō",
		principalParts: "veniō, venīre, vēnī, ventum",
		conjugation: "4",
	};
	assert.ok(fieldsOf(verb(filing)).passive);
	assert.equal(
		parseEntryDraft(verb({ ...filing, passive: "impersonal" })).passive,
		"impersonal",
	);
	assert.match(
		fieldsOf(verb({ ...filing, passive: "sometimes" })).passive ?? "",
		/not one of/,
	);
});

test("an irregular verb is not asked about its passive; its table says", () => {
	const filing = {
		lemma: "eō",
		principalParts: "eō, īre, iī, itum",
		conjugation: "irregular",
	};
	assert.equal(parseEntryDraft(verb(filing)).passive, null);
	assert.ok(fieldsOf(verb({ ...filing, passive: "impersonal" })).passive);
});

test("a deponent has no passive of its own", () => {
	const filing = {
		lemma: "hortor",
		principalParts: "hortor, hortārī, hortātus sum",
		conjugation: "1",
	};
	assert.match(
		fieldsOf(verb({ ...filing, passive: "personal" })).passive ?? "",
		/deponent/,
	);
	assert.equal(
		parseEntryDraft(verb({ ...filing, passive: "none" })).passive,
		"none",
	);
});

test("only a verb carries a passive", () => {
	assert.ok(
		fieldsOf(
			pronoun({ lemma: "hic", declension: "irregular", passive: "none" }),
		).passive,
	);
});
