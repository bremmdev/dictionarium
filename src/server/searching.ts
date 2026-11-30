import "@tanstack/react-start/server-only";

import { count, eq, inArray, like, or, type SQL, sql } from "drizzle-orm";

import type { Db } from "#/db";
import { homographCount } from "#/db/homographs";
import { entries, type ShownEntry } from "#/db/schema";
import { findForms, suggestForms } from "#/server/forms";
import { withFrequency } from "#/server/frequency";
import type { FormLine } from "#/utils/inflection/describe";
import { type SearchKey, searchKey } from "#/utils/search/key";
import { MAX_RESULTS } from "#/utils/search/rules";
import {
	maxEditsFor,
	nearestSuggestions,
	type Suggestion,
	scoreLemmas,
} from "#/utils/search/suggestions";

/** Why a result is listed: the query is its lemma, one of its forms, or inside its lemma. */
export type SearchResult = ShownEntry & {
	match: "lemma" | "form" | "other";
	/** For a form match, what the query is in this entry: "rēgis: gen. sg.". */
	forms: Array<FormLine>;
};

/** Where a search ended up; the page renders it as is. */
export type SearchOutcome =
	| {
			state: "idle";
			/** Every entry in the dictionary; cum¹ and cum² are two. */
			words: number;
	  }
	| { state: "tooShort" }
	| {
			state: "miss";
			/** Lemmas and forms close to the query, when there are any. */
			suggestions: Array<Suggestion>;
	  }
	| {
			state: "found";
			/** The word itself and the words it is a form of; every match when there are none. */
			results: Array<SearchResult>;
			/** Words that only contain the query, listed apart when something in results matched it. */
			others: Array<SearchResult>;
			/** Every entry the query matches, listed or not. */
			matchCount: number;
			/** More matched than fit in MAX_RESULTS. */
			cut: boolean;
	  };

export type Search = {
	/** What ran, for recording; null when the query was blank or too short. */
	ran: { key: SearchKey; matchCount: number } | null;
	outcome: SearchOutcome;
};

/** Tier 0 and 1 are the lemma and form matches; 2 (prefix) and 3 (contains) are both "other". */
const MATCH_BY_TIER = ["lemma", "form"] as const;

/** lemma_plain keeps its v; folding it here is free, since every search is a full scan. */
const foldedPlain = sql`replace(replace(${entries.lemmaPlain}, 'v', 'u'), 'j', 'i')`;

/** One search of the dictionary, as vault/search.md describes it. Reads only. */
export async function search(db: Db, q: string): Promise<Search> {
	if (q.trim() === "") {
		return { ran: null, outcome: { state: "idle", words: countWords(db) } };
	}
	const key = searchKey(q);
	if (key === null) return { ran: null, outcome: { state: "tooShort" } };

	// Forms are looked up in memory and come back as ids, so the cap and the count still hold.
	const forms = findForms(db, key);
	const lemmaIds = [...forms.lemmaIds];
	const { formIds } = forms;
	const contains = like(foldedPlain, `%${key.folded}%`);
	const ids = [...lemmaIds, ...formIds];
	const matches =
		ids.length > 0 ? (or(contains, inArray(entries.id, ids)) as SQL) : contains;
	const isLemma =
		lemmaIds.length > 0
			? or(eq(foldedPlain, key.folded), inArray(entries.id, lemmaIds))
			: eq(foldedPlain, key.folded);
	const isForm = formIds.length > 0 ? inArray(entries.id, formIds) : sql`false`;
	// The word itself, then a word it is a form of, then words starting with the query, then the rest.
	const tier = sql<number>`case when ${isLemma} then 0 when ${isForm} then 1 when ${foldedPlain} like ${`${key.folded}%`} then 2 else 3 end`;
	// Commonest first among the form matches, in the order findForms ranked them.
	// Left out when there are none: a bare ORDER BY 0 is a column number to SQLite.
	const formOrder =
		formIds.length > 0
			? [
					sql`case ${entries.id} ${sql.join(
						formIds.map((id, i) => sql`when ${id} then ${i}`),
						sql` `,
					)} else ${formIds.length} end`,
				]
			: [];

	const rows = await db.query.entries.findMany({
		where: matches,
		// Shortest first in each tier, so am finds amō before ambulō.
		orderBy: [
			tier,
			...formOrder,
			sql`length(${entries.lemmaPlain})`,
			entries.lemmaPlain,
			entries.lemma,
			entries.homonym,
		],
		// rank is the dictionary order of an entry's senses, so it is the display order too.
		with: { senses: { orderBy: (s, { asc }) => [asc(s.rank)] } },
		extras: {
			homographs: homographCount(entries).as("homographs"),
			tier: tier.as("tier"),
		},
		limit: MAX_RESULTS,
	});
	if (rows.length === 0) {
		return {
			ran: { key, matchCount: 0 },
			outcome: { state: "miss", suggestions: findSuggestions(db, key) },
		};
	}
	const matchCount =
		rows.length < MAX_RESULTS ? rows.length : countMatches(db, matches);

	const listed = rows.map(
		({ tier, ...entry }): SearchResult => ({
			...withFrequency(entry),
			match: MATCH_BY_TIER[tier] ?? "other",
			forms: forms.lines.get(entry.id) ?? [],
		}),
	);
	const direct = listed.filter((r) => r.match !== "other");

	return {
		ran: { key, matchCount },
		outcome: {
			state: "found",
			results: direct.length > 0 ? direct : listed,
			others:
				direct.length > 0 ? listed.filter((r) => r.match === "other") : [],
			matchCount,
			cut: matchCount > rows.length,
		},
	};
}

/** For the idle page's "Search N words". */
function countWords(db: Db) {
	const [row] = db.select({ n: count() }).from(entries).all();
	return row?.n ?? 0;
}

/** Only run when the list came back full, since a short list already is the count. */
function countMatches(db: Db, where: SQL) {
	const [row] = db.select({ n: count() }).from(entries).where(where).all();
	return row?.n ?? 0;
}

/** Only on a miss; every lemma is compared in JS — see vault/search.md. */
function findSuggestions(db: Db, key: SearchKey) {
	const max = maxEditsFor(key);
	if (max === 0) return [];
	const candidates = db
		.selectDistinct({ lemma: entries.lemma })
		.from(entries)
		.all();
	return nearestSuggestions(key, [
		...scoreLemmas(key, candidates),
		...suggestForms(db, key, max),
	]);
}
