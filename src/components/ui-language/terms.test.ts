import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { grammarFacts } from "#/components/search/EntryCard";
import { Table } from "#/components/Table";
import type { Entry } from "#/db/schema";
import type { UiLanguage } from "#/utils/ui-language";
import { AnyLabel, type Label } from "./UiLabel";
import { UiLanguageContext } from "./UiLanguage";
import { TERMS } from "./terms";

const inLanguage = (language: UiLanguage, node: React.ReactNode) =>
	renderToStaticMarkup(
		createElement(
			UiLanguageContext,
			{ value: { language, choose: () => {} } },
			node,
		),
	);

/** What is on screen: the hidden glosses and the tags gone. */
const visible = (language: UiLanguage, labels: Array<Label>) =>
	labels.map((label) =>
		inLanguage(language, createElement(AnyLabel, { label }))
			.replace(/<span class="sr-only".*?<\/span>/g, "")
			.replace(/<[^>]+>/g, ""),
	);

const entry = (fields: Partial<Entry>) =>
	({
		governs: null,
		declension: null,
		terminations: null,
		conjugation: null,
		gender: null,
		...fields,
	}) as Entry;

test("an entry's grammar follows the UI language", () => {
	const dominus = grammarFacts(
		entry({ partOfSpeech: "noun", declension: "2", gender: "m" }),
	);
	assert.deepEqual(visible("en", dominus), ["noun", "2nd decl.", "masc."]);
	assert.deepEqual(visible("la", dominus), ["nōmen", "dēcl. II", "masc."]);

	const fortis = grammarFacts(
		entry({ partOfSpeech: "adjective", declension: "3", terminations: "2" }),
	);
	assert.deepEqual(visible("en", fortis), [
		"adjective",
		"3rd decl.",
		"two-termination",
	]);
	assert.deepEqual(visible("la", fortis), [
		"adiectīvum",
		"dēcl. III",
		"duārum terminātiōnum",
	]);

	const sum = grammarFacts(
		entry({ partOfSpeech: "verb", conjugation: "irregular" }),
	);
	assert.deepEqual(visible("en", sum), ["verb", "irregular"]);
	assert.deepEqual(visible("la", sum), ["verbum", "anōmalum"]);
});

test("a table sets a pair as a label and leaves other cells alone", () => {
	const table = createElement(Table, {
		columns: [
			{ key: "case", label: TERMS.case },
			{ key: "form", label: "What it marks" },
		],
		rows: [
			{ id: "dat", cells: { case: TERMS.dative, form: "the indirect object" } },
		],
	});
	const latin = inLanguage("la", table);
	assert.match(latin, /<span lang="la">Cāsus/);
	assert.match(latin, /<span lang="la">datīvus/);
	assert.match(latin, /What it marks/);

	const english = inLanguage("en", table);
	assert.match(english, />Case</);
	assert.match(english, />dative</);
	assert.doesNotMatch(english, /lang="la"/);
});
