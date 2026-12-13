import { relations } from "drizzle-orm";
import {
	index,
	integer,
	primaryKey,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { nowSeconds } from "../utils/analytics/rules";
import type { Frequency } from "../utils/entries/frequency";

export const entries = sqliteTable(
	"entries",
	{
		id: integer("id").primaryKey({ autoIncrement: true }),
		// display form, with macrons: "labōrō"
		lemma: text("lemma").notNull(),
		// homographs: cum¹ the preposition, cum² the conjunction. Runs 1..n per lemma.
		homonym: integer("homonym").notNull().default(1),
		// search key, macrons stripped: "laboro"
		lemmaPlain: text("lemma_plain").notNull(),
		partOfSpeech: text("part_of_speech").notNull(), // 'verb' | 'noun' | 'adverb' | ...
		// verbs: "labōrō, labōrāre, labōrāvī, labōrātum"
		// nouns: the genitive, e.g. "puellae"
		// adjectives: the other terminations, e.g. "ācer, ācris, ācre"
		principalParts: text("principal_parts"),
		gender: text("gender"), // nouns: 'm' | 'f' | 'n'
		declension: text("declension"), // nouns/adjectives: '1'..'5'
		// 3rd-declension adjectives: '1' | '2' | '3' — how many nominative
		// terminations it files with. NULL wherever the question does not apply.
		terminations: text("terminations"),
		// 3rd-declension nouns and adjectives: 'consonant' | 'i-stem'. Same NULL rule.
		stemClass: text("stem_class"),
		conjugation: text("conjugation"), // verbs: '1'..'4' | 'irregular'
		// regular verbs: 'personal' | 'impersonal' | 'none'. Same NULL rule.
		passive: text("passive"),
		// prepositions: the case or cases it takes, e.g. "accusative,ablative".
		// NULL for every other part of speech — see hasGoverns.
		governs: text("governs"),
		notes: text("notes"),
		/**
		 * Nullable, and the NULLs are the point: NULL signifies 'added before we added analytics'
		 *
		 * Stamped in JS rather than by a DDL default because SQLite refuses a
		 * non-constant DEFAULT in ALTER TABLE ADD COLUMN — `DEFAULT (unixepoch())`
		 * is rejected outright there. The consequence: an insert that bypasses
		 * Drizzle (the sqlite3 CLI, Studio's row editor) gets NULL
		 */
		createdAt: integer("created_at").$defaultFn(nowSeconds),
	},
	(t) => [uniqueIndex("entries_lemma_homonym_unique").on(t.lemma, t.homonym)],
);

export type Entry = typeof entries.$inferSelect;

export const senses = sqliteTable(
	"senses",
	{
		id: integer("id").primaryKey({ autoIncrement: true }),
		entryId: integer("entry_id")
			.notNull()
			.references(() => entries.id, { onDelete: "cascade" }),
		/** 1 is the core meaning; the rest follow in dictionary order. */
		rank: integer("rank").notNull(),
		meaningEn: text("meaning_en").notNull(),
		/** 'military', 'poetic', 'vulgar' — a label on this sense only. */
		usage: text("usage"),
		/**
		 * The case this sense construes with: "dative" for noceō, "accusative"
		 * for in's "into". Alternatives, never a combination. Who is asked is
		 * senseGoverns in src/utils/entries/rules.ts.
		 */
		governs: text("governs"),
		exampleLa: text("example_la"),
		exampleEn: text("example_en"),
	},
	// One word cannot have two sense number 2s.
	(t) => [uniqueIndex("senses_entry_rank_unique").on(t.entryId, t.rank)],
);

export const entriesRelations = relations(entries, ({ many }) => ({
	senses: many(senses),
}));

export const sensesRelations = relations(senses, ({ one }) => ({
	entry: one(entries, { fields: [senses.entryId], references: [entries.id] }),
}));

export type Sense = typeof senses.$inferSelect;

/** An entry with its senses attached, in rank order — what the detail page reads. */
export type EntryWithSenses = Entry & { senses: Array<Sense> };

/**
 * As read for display: homographs counts the entries spelled this way, itself
 * included. frequency is looked up in LASLA on read; null when we have no data.
 */
export type ShownEntry = EntryWithSenses & {
	homographs: number;
	frequency: Frequency | null;
};

/**
 * The admin's own study list: words they find hard to remember. Kept off
 * entries because it is private — no public read touches this table.
 */
export const difficultWords = sqliteTable("difficult_words", {
	entryId: integer("entry_id")
		.primaryKey()
		.references(() => entries.id, { onDelete: "cascade" }),
	createdAt: integer("created_at").notNull().$defaultFn(nowSeconds),
});

/**
 * LiLa disagreements the admin has looked at and kept as filed. Both values are
 * stored, so editing the word or rebuilding the data asks again.
 */
export const acceptedDisagreements = sqliteTable(
	"accepted_disagreements",
	{
		entryId: integer("entry_id")
			.notNull()
			.references(() => entries.id, { onDelete: "cascade" }),
		field: text("field").notNull(), // 'class' | 'gender' | 'passive'
		ours: text("ours").notNull(),
		theirs: text("theirs").notNull(),
		createdAt: integer("created_at").notNull().$defaultFn(nowSeconds),
	},
	(t) => [primaryKey({ columns: [t.entryId, t.field] })],
);

export const proverbs = sqliteTable("proverbs", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	// display form, with macrons; unique so one proverb is filed once
	textLa: text("text_la").notNull().unique(),
	textPlain: text("text_plain").notNull(),
	// literal translation
	translationEn: text("translation_en").notNull(),
	// what it is used to mean. NULL when the translation already is the meaning
	meaningEn: text("meaning_en"),
	// not NULL. Use ANONYMOUS (src/utils/proverbs/rules.ts) for a saying with no known author.
	author: text("author").notNull(),
	// Where it is found: "Odes 1.11.8".
	source: text("source"),
	notes: text("notes"),
	createdAt: integer("created_at").notNull().$defaultFn(nowSeconds),
});

export type Proverb = typeof proverbs.$inferSelect;

/**
 * Analytics: two event logs, one row per thing that happened.
 *
 * Rows rather than rolled-up counters, because rows can be asked anything later
 *
 * Two tables rather than one polymorphic `events` table with a `type` column. A
 * search has a result count and a view does not, so sharing one table would
 * mean a column that is NULL for half its rows purely because of the sharing
 */
export const searchEvents = sqliteTable(
	"search_events",
	{
		id: integer("id").primaryKey({ autoIncrement: true }),
		createdAt: integer("created_at").notNull().$defaultFn(nowSeconds),
		/**
		 * The normalized key, not what was typed. "Vīlla " and "villa" are one search,
		 */
		query: text("query").notNull(),
		/** 0 is the interesting value: a word someone wanted and we do not have. */
		resultCount: integer("result_count").notNull(),
	},
	(t) => [index("search_events_created_at").on(t.createdAt)],
);

export const viewEvents = sqliteTable(
	"view_events",
	{
		id: integer("id").primaryKey({ autoIncrement: true }),
		createdAt: integer("created_at").notNull().$defaultFn(nowSeconds),
		/**
		 * The macronned lemma — the URL key — as text, deliberately not a foreign
		 * key to entries.id. A view records which page was visited, and that fact
		 * does not stop being true when the word is deleted;
		 * History should not change when the dictionary does.
		 */
		lemma: text("lemma").notNull(),
		/** With lemma, the URL key. Every view before homographs was of homonym 1. */
		homonym: integer("homonym").notNull().default(1),
	},
	(t) => [
		index("view_events_created_at").on(t.createdAt),
		index("view_events_lemma").on(t.lemma),
	],
);

export type SearchEvent = typeof searchEvents.$inferSelect;
export type ViewEvent = typeof viewEvents.$inferSelect;
