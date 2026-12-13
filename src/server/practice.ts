import { createServerFn } from "@tanstack/react-start";
import { asc, eq } from "drizzle-orm";

import {
	type PracticeVerb,
	practiceForms,
} from "#/components/conjugations/Practice.utils";
import { db } from "#/db";
import { entries } from "#/db/schema";
import { laslaCandidates } from "#/server/frequency";
import { bandFor, matchLexeme } from "#/utils/entries/frequency";
import { fixedInflection } from "#/utils/inflection/fixed";
import { paradigm } from "#/utils/inflection/paradigm";

/** Every filed regular Core verb with forms to ask about, for /grammar/conjugations/practice. */
export const getPracticeVerbs = createServerFn({ method: "GET" }).handler(
	async (): Promise<Array<PracticeVerb>> => {
		const verbs = await db
			.select({
				lemma: entries.lemma,
				homonym: entries.homonym,
				partOfSpeech: entries.partOfSpeech,
				principalParts: entries.principalParts,
				gender: entries.gender,
				declension: entries.declension,
				terminations: entries.terminations,
				stemClass: entries.stemClass,
				conjugation: entries.conjugation,
				passive: entries.passive,
			})
			.from(entries)
			.where(eq(entries.partOfSpeech, "verb"))
			.orderBy(asc(entries.lemmaPlain), asc(entries.homonym));

		return verbs.flatMap((verb) => {
			// Irregulars and their compounds (adsum, afferō) come from tables, not rules.
			if (
				verb.conjugation === "irregular" ||
				fixedInflection(verb) !== undefined
			)
				return [];
			const lexeme = matchLexeme(verb, laslaCandidates(verb.lemma));
			if (!lexeme || bandFor(lexeme.rank) !== "core") return [];
			const forms = practiceForms(paradigm(verb));
			// A deponent has no active forms to ask about.
			if (forms.every((form) => form === null)) return [];
			return [{ lemma: verb.lemma, homonym: verb.homonym, forms }];
		});
	},
);
