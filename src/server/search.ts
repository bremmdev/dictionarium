import { createServerFn } from "@tanstack/react-start";
import { and, eq, ne, type SQL } from "drizzle-orm";

import { db } from "#/db";
import { homographCount } from "#/db/homographs";
import { type Entry, entries, type ShownEntry } from "#/db/schema";
import { withFrequency } from "#/server/frequency";
import { recordSearch, recordView } from "#/server/recording";
import { type SearchOutcome, search } from "#/server/searching";
import { type FullTable, fullTableFor } from "#/utils/entries/tables";
import { type PassiveParts, passiveParts } from "#/utils/inflection/passive";

export type { SearchOutcome, SearchResult } from "#/server/searching";

export const searchEntries = createServerFn({ method: "GET" })
	.validator((input: unknown) => {
		const raw = (
			typeof input === "object" && input !== null ? input : {}
		) as Record<string, unknown>;

		return {
			q: typeof raw.q === "string" ? raw.q.trim() : "",
			// Opt-in, so a preload or any other read is never counted by default.
			record: raw.record === true,
		};
	})
	.handler(async ({ data: { q, record } }): Promise<SearchOutcome> => {
		const { ran, outcome } = await search(db, q);

		// Only searches that actually ran are counted, and by the plain key rather
		// than q: "Vīlla " and "villa" are one search, "uilla" another. Awaited, since recording decrypts
		// the session cookie and a floating promise could reject unhandled.
		if (record && ran !== null) {
			await recordSearch(ran.key.plain, ran.matchCount);
		}
		return outcome;
	});

function findEntry(where: SQL | undefined) {
	return db.query.entries
		.findFirst({
			where,
			with: { senses: { orderBy: (s, { asc }) => [asc(s.rank)] } },
			extras: { homographs: homographCount(entries).as("homographs") },
		})
		.then((entry) => (entry ? withFrequency(entry) : null));
}

/** Another entry spelled the same way, as the detail page's "Also spelled" line names it. */
export type Homograph = Pick<
	Entry,
	"id" | "lemma" | "homonym" | "partOfSpeech"
> & {
	meaningEn: string | null;
};

export type EntryPage = ShownEntry & {
	siblings: Array<Homograph>;
	fullTable: FullTable | null;
	passiveParts: PassiveParts | null;
};

async function findSiblings(entry: Entry): Promise<Array<Homograph>> {
	const rows = await db.query.entries.findMany({
		where: and(eq(entries.lemma, entry.lemma), ne(entries.id, entry.id)),
		columns: { id: true, lemma: true, homonym: true, partOfSpeech: true },
		with: {
			senses: {
				columns: { meaningEn: true },
				orderBy: (s, { asc }) => [asc(s.rank)],
				limit: 1,
			},
		},
		orderBy: [entries.homonym],
	});

	return rows.map(({ senses, ...row }) => ({
		...row,
		meaningEn: senses[0]?.meaningEn ?? null,
	}));
}

/**
 * Looks an entry up by its URL key: the exact macron form and which homograph
 * it is. lemma_plain would not do here, since malum and mālum share it, and
 * lemma alone would not either, since cum¹ and cum² share that. Brings the
 * other cums along, for the page's "Also spelled" line, and counts the visit
 * when asked to.
 */
export const getEntry = createServerFn({ method: "GET" })
	.validator((input: unknown) => {
		const raw = (
			typeof input === "object" && input !== null ? input : {}
		) as Record<string, unknown>;

		return {
			lemma: typeof raw.lemma === "string" ? raw.lemma.normalize("NFC") : "",
			homonym:
				typeof raw.homonym === "number" &&
				Number.isInteger(raw.homonym) &&
				raw.homonym > 0
					? raw.homonym
					: 0,
			// Opt-in, as on searchEntries, so a preload or any other read is never a visit.
			record: raw.record === true,
		};
	})
	.handler(
		async ({ data: { lemma, homonym, record } }): Promise<EntryPage | null> => {
			if (lemma === "" || homonym === 0) {
				return null;
			}

			const entry = await findEntry(
				and(eq(entries.lemma, lemma), eq(entries.homonym, homonym)),
			);
			if (!entry) {
				return null;
			}

			if (record) {
				await recordView(entry);
			}

			// Only asked when there is someone to find, which is almost never.
			const siblings = entry.homographs > 1 ? await findSiblings(entry) : [];
			return {
				...entry,
				siblings,
				fullTable: fullTableFor(entry),
				passiveParts: passiveParts(entry),
			};
		},
	);

/** The admin desk's lookup: the id survives a rename, the URL key does not. */
export const getEntryById = createServerFn({ method: "GET" })
	.validator((id: unknown) =>
		typeof id === "number" && Number.isInteger(id) && id > 0 ? id : 0,
	)
	.handler(
		async ({ data: id }): Promise<ShownEntry | null> =>
			id === 0 ? null : findEntry(eq(entries.id, id)),
	);
