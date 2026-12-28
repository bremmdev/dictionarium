import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { parseUiLanguage, type UiLanguage } from "#/utils/ui-language";
import { UiLabel } from "./UiLabel";
import { UiLanguageContext } from "./UiLanguage";

const render = (language: UiLanguage, props: Parameters<typeof UiLabel>[0]) =>
	renderToStaticMarkup(
		createElement(
			UiLanguageContext,
			{ value: { language, choose: () => {} } },
			createElement(UiLabel, props),
		),
	);

test("the UI language is English unless the cookie says Latin", () => {
	assert.equal(parseUiLanguage("la"), "la");
	assert.equal(parseUiLanguage("en"), "en");
	assert.equal(parseUiLanguage(undefined), "en");
	assert.equal(parseUiLanguage("nl"), "en");
	assert.equal(parseUiLanguage("LA"), "en");
});

test("in English a label is the English alone", () => {
	assert.equal(render("en", { la: "Quaere", en: "Search" }), "Search");
});

test("in Latin a label is marked Latin and glossed in hidden English", () => {
	assert.equal(
		render("la", { la: "Quaere", en: "Search" }),
		'<span lang="la">Quaere<span class="sr-only" lang="en"> (search)</span></span>',
	);
});

test("a gloss can say more than the English label", () => {
	assert.equal(
		render("la", { la: "Adde", en: "Add", gloss: "add entry" }),
		'<span lang="la">Adde<span class="sr-only" lang="en"> (add entry)</span></span>',
	);
});

test("a message the English beside it explains takes no gloss", () => {
	assert.equal(
		render("la", { la: "Nōn licet.", en: "Not saved.", gloss: null }),
		'<span lang="la">Nōn licet.</span>',
	);
});
