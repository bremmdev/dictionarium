import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import type { UiLanguage } from "#/utils/ui-language";
import { BannerTitle } from "./BannerTitle";
import { UiLanguageContext } from "./ui-language/UiLanguage";

const la = { title: "Prōnōmina", meaning: "“Pronouns.”", info: "From Latin." };
const tooltip = { label: "About the word pronoun", info: "From Latin." };

const render = (
	language: UiLanguage,
	en: Parameters<typeof BannerTitle>[0]["en"],
) =>
	renderToStaticMarkup(
		createElement(
			UiLanguageContext,
			{ value: { language, choose: () => {} } },
			createElement(BannerTitle, { la, en }),
		),
	);

test("in English the title and its tooltip label hold no Latin", () => {
	const html = render("en", { title: "Pronouns", tooltip });
	assert.match(html, />Pronouns\.<\/h1>/);
	assert.match(html, /About the word pronoun/);
	assert.doesNotMatch(html, /lang="la"|Prōnōmina/);
});

test("an English title without a tooltip has no button", () => {
	assert.doesNotMatch(render("en", { title: "Pronouns" }), /<button/);
});

test("in Latin the title is marked Latin and always has its tooltip", () => {
	const html = render("la", { title: "Pronouns" });
	assert.match(html, /<h1[^>]*lang="la"[^>]*>Prōnōmina\.<\/h1>/);
	assert.match(html, /What does <span lang="la">Prōnōmina<\/span> mean\?/);
});
