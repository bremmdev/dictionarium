# Plan: /grammar/conjugations resource page

## Progress

- **2026-10-16, present indicative active done** for all five groups. Live: Persōnae, Filing a verb, The conjugations, Terminātiōnēs (present only), `check:conjugations`, resources menu entry. All 30 forms and 20 principal parts checked against Wiktionary. Not built yet: Tempora (waits until there is more than one tense) and everything from the imperfect onwards.
- **2026-10-16, perfect indicative active done.** Each verb now has a heading plus present-system and perfect-system tables side by side from lg up (to recheck once more tenses join). Per-table notes. `perfectStem` on each verb. `PERFECT_ENDINGS` is shared by every conjugation, and " / " in it marks a genuine alternative (-ērunt / -ēre) that the check also verifies. Filing gained a perfect-stem table. All 35 perfect forms checked against Wiktionary.
- **2026-10-16, Translating the tenses added** (`Translating.tsx`, between the conjugations and Terminātiōnēs). It covers the present (*I greet / am greeting / do greet*), the perfect as present perfect against historical perfect, and the present with *iam* rendered by an English perfect. Checked against Allen & Greenough §§ 160–161, 465–466, 473 and Gildersleeve & Lodge §§ 227, 235–240; the citation is printed on the page. Extend its table as each new tense lands.
- **2026-10-17, Terminātiōnēs removed** by the user (`Endings.tsx` deleted). `ENDINGS` stays because `check:conjugations` reads it; `ENDING_COLUMNS` is now unused.
- **2026-10-17, imperfect indicative active done.** `ENDINGS` carries -ābam / -ēbam / -ēbam / -iēbam / -iēbam, and the present-system tables now have two columns. At lg they still fit side by side (432px each, no overflow). Each verb's present note gained one imperfect sentence. Filing's two steps and Persōnae's -m line mention it. Translating gained three imperfect rows (*I was greeting*, *I used to greet*, *I tried / began to greet*), plus paragraphs on imperfect against perfect (*ita cēnsēbat itaque disseruit*) and the imperfect with *iam dūdum* rendered by an English pluperfect (*iam dūdum flēbam*), after A&G §§ 470–471. All 30 forms checked against Wiktionary.
- **2026-10-18, pluperfect indicative active done.** `PERFECT_ENDINGS` carries -eram … -erant. The perfect-system tables now need ~546px, so the two tables sit side by side from xl (grid `max-w-6xl`, 560px each) and stack below that. Grid items got `min-w-0`, which also fixes a 19px page scroll at 375px that had been there since the imperfect. Notes: salūtō (syncopated *salūtāram*, -erā- shortening like -bā-), audiō (*audieram*), capiō. Persōnae's -m line and Filing's perfect-stem paragraph mention it. Translating gained a pluperfect row (*I had greeted*) and three paragraphs: the past of the past (the user's own sentence *puer, quem rēx lēgerat, dīxit “ēheu”*; rule after A&G § 477, G&L § 241), an English pluperfect for a Latin perfect after *postquam / ubi / ut / simul ac* (*postquam Caesar pervēnit*, A&G § 543, G&L § 561), and *ōderam, nōveram* as plain pasts (A&G § 205 b, G&L § 241 R.). All 30 forms checked against Wiktionary.
- **2026-10-18, tense timeline** (`src/assets/tense-timeline.svg`, top of Translating), drawn in the style of the abacus illustrations: pluperfect far back, imperfect as a stretch with the perfect as a point inside it, present on the now bar, future side empty. Add the future and future perfect pebbles when those tenses land. Scrolls in its own box below 560px.
- **2026-10-21, future indicative active done.** `ENDINGS` carries -ābō / -ēbō / -am / -iam / -iam. Present-system tables now have three columns, max 510px natural width in the 560px xl box; no page scroll at 375px. Each verb's present note gained a future sentence (dūcēs against monēs; audībō as pre-classical and poetic, after Wiktionary's footnote). Filing's steps and Persōnae's -ō/-m line mention it. Translating gained a future row and two paragraphs: the future in a future *sī/cum* clause (*sānābimur sī volēmus*, A&G § 472 b) and the future as a command (*faciēs ut sciam*, A&G § 449 b). G&L wasn't reached for the future, so it isn't cited there. The timeline gained a future pebble; the future perfect pebble is still to come. All 155 indicative active forms (main and alt) diffed against Wiktionary with zero mismatches.
- **2026-10-28, future perfect indicative active done.** `PERFECT_ENDINGS` carries -erō … -erint, with short i in -eris, -erimus, -eritis (A&G convention; the salūtō note says Roman poets also made it long). The perfect-system tables now need up to ~700px, more than half the page, so the two systems stack at every width (`max-w-4xl`); no overflow from 1024px up and no page scroll at 375px. Notes: salūtō (syncopated *salūtārō*, endings like the future of *sum* except -erint), audiō (*audierō*), capiō (*capiēs* against *cēperis*). Persōnae's -ō/-m line and Filing's perfect-stem paragraph mention it. Translating gained a future perfect row (*I will have greeted*) and three paragraphs: the past of the future (*crās hōc tempore epistulam scrīpserō*), the future perfect as an English present (*ut sēmentem fēceris, ita metēs*, A&G § 478, G&L § 244), and *meminerō, ōderō, nōverō* as plain futures. The timeline was widened to 820 units (min-w-160) and gained the future perfect pebble between now and the future; the future label moved above. 185 forms pass `check:conjugations`. 2026-10-29: all 30 forms checked against Wiktionary (zero mismatches), endings and short i against A&G §§ 166, 169 c–d, 604; syncopated *salūtārō* / *audierō* against A&G § 181 a–b and Wiktionary.
- **2026-10-30, irregular verbs moved to their own route**, `/irregular-verbs` (*Verba anōmala.*), instead of a section here: /conjugations is about the five patterns, and irregulars are looked up verb by verb (`#sum`). Data in `src/components/irregular-verbs/IrregularVerbs.utils.ts` (`IrregularVerb` = `VerbParadigm` + `id` + `compounds`); `Verb` is reused with `headingAs="h3"`. `Verb` is now `VerbParadigm & { base }` and the supine is optional (sum has *futūrus*, possum none). *sum* indicative active done, with notes and a compounds table. `check:conjugations` checks the perfect system of irregulars against `PERFECT_ENDINGS` (cells marked `irregular` skipped). Not yet checked against Wiktionary. No SectionNav until a second verb lands.
- **2026-11-07, present subjunctive active done; Tabs appear.** `ENDINGS` carries `subjunctive.active.present` (-em / -eam / -am / -iam / -iam). `Verb` shows one m7kit `Tabs` per verb with a tab per mood that has forms (*Indicātīvus*, *Coniūnctīvus*, English gloss sr-only), and plain tables when there is only one mood, so /irregular-verbs is unchanged. Tabs are uncontrolled: syncing all five verbs would resize the panels above the one clicked and shift the page. `notes` is now keyed by mood, then system. Captions name the mood. Notes per verb on ē against ā, and on *dūcam* / *audiam* / *capiam* shared with the future. Persōnae's -m line and Filing's two-steps line mention it. Translating not extended yet. All 30 forms checked against Wiktionary (zero mismatches).
- **2026-11-07, Coniūnctīvus section added** (`Subjunctive.tsx`, `#subjunctive`, between Translating and The conjugations), from the user's own notes, fact-checked against A&G on Dickinson (dcc.dickinson.edu/grammar/latin/<slug>; Perseus refuses automated fetches). Contents: the three moods; the *we fear a liar* vowel table, read off `CONJUGATION_GROUPS`; four independent uses; five dependent uses; the sequence of tenses with *sciō / sciēbam quid faciās…*. Corrections made to the notes: the subjunctive is not only for the unreal (result clauses and reported questions state facts); temporal *cum* in the present takes the indicative (A&G § 547); the sequence columns are relative time, not aspect, and "same time" also covers a later action, as in purpose clauses. Its imperfect, perfect and pluperfect examples run ahead of the paradigm tables. Same day, at the user's request: the purpose, result and `cum` examples were replaced with short made-up sentences on the page's own verbs (*veniō ut tē salūtem*, *lentē ambulō nē cadam* / *ut nōn cadam*, *cum Rōmae sum, amīcōs salūtō*); the rules stay A&G's, and the new words' macrons were checked against Wiktionary.
- **2026-11-08, imperfect, perfect and pluperfect subjunctive active done**, so the subjunctive tab is complete for the active. `ENDINGS` carries the imperfect (-ārem / -ērem / -erem / -īrem / -erem). `PERFECT_ENDINGS` is now keyed by mood like `ENDINGS`, with the subjunctive -erim (long ī in -erīs, -erīmus, -erītis) and -issem; `check:conjugations` reads it per mood (379 forms). Both systems show two columns in the subjunctive. Notes: an imperfect sentence per verb (*capere* → *caperem*, unlike *audīrem*), and perfect-system notes on salūtō (-erim vs -erō, *salūtārim*, *salūtāssem*) and audiō (*audierim*, *audīssem* / *audiissem*). The Coniūnctīvus section's "Spotting" part now covers how the other three tenses are made. Persōnae's -m line and Filing's two passages mention them. All 120 subjunctive forms diffed against Wiktionary with zero mismatches; its only extras are the syncopated forms, left to the notes. No page scroll at 375px; no table overflow at 1280px.
- **2026-11-09, *sum* subjunctive active done**, so *sum* gets the mood tabs on /grammar/irregular-verbs (possum, eō, ferō still show plain tables). *forem* and the early *siem* / *fuam* are in the notes, not alts: A&G § 170 lists *forem* without a 1st/2nd plural. `check:conjugations` now also checks the subjunctive perfect system of irregulars (391 forms). All four irregulars (168 cells, indicative plus *sum*'s subjunctive) diffed against Wiktionary with zero mismatches. Its extras are rare 2sg futures *ere* / *potere*, *īvī* for eō and *tetulī* for ferō (both already in the notes), and *siem*, *fuam*, *forem* for sum. *sum*'s subjunctive also checked against the A&G § 170 charts on Dickinson. Those charts print a short i in *fueris*, *fuerimus*; the page keeps the long ī of `PERFECT_ENDINGS`.
- **2026-11-17, passive and Cētera done (phases 3 and 4)**, with [forms.md](./forms.md) phase 2, since the search builds from the same sheets. `ENDINGS` carries the passive of the present system (2sg *-ris / -re*), `NON_FINITE` the infinitives, imperatives, present participle, gerund and gerundive per conjugation, `SUPINE_ENDINGS` the perfect and future participles and the supine, `PERFECT_PASSIVE_AUXILIARY` which tense of *sum* the perfect passive takes. `Verb` has a tab per mood and voice (*Indicātīvus āctīvum* … *Coniūnctīvus passīvum*) plus *Cētera* (`Cetera.tsx`: imperative, infinitives, participles/gerundive/gerund/supine; empty slots are a dash with sr-only "none"). `notes` is now keyed voice, mood, system. Persōnae has a passive column and a paragraph. Passive notes: salūtō (the *-re* form spelled like the infinitive), moneō, dūcō (*dūceris* / *dūcēris*), capiō (*caperis*). `check:conjugations` rebuilds the perfect passive from the supine and *sum*'s table, and every Cētera cell from the sheets (1004 forms). Irregulars: ferō's passive, subjunctive and Cētera; possum's and eō's subjunctive; Cētera for sum, possum, eō; new *volō*, *nōlō*, *mālō* with notes. All single-word forms diffed against Wiktionary with zero mismatches; its gaps are the plural perfect passives (*salūtātī sumus*, printed there as "*salūtātus* + *sum*"), the auxiliaries, *eundus* (dropped: only impersonal *eundum*), *māvolt* / *māvoltis* (dropped), and *nōlītō*, which Wiktionary prints *nōlitō*; the page keeps A&G § 199. Not done yet: *fīō*, and the browser check of the tabs (the preview tool timed out; SSR checked: 25 tabs, no duplicate ids).
- **2026-12-06, practice page added**, `/grammar/conjugations/practice` (*Exercitātiō.*; file `conjugations_.practice.tsx`, so it is not nested in the tables page). It shows one form of the five example verbs (active indicative and subjunctive, main forms only) and asks for mood, tense and person. A mood/tense pair is drawn first, so the indicative is not favoured. A form with two readings (*dūcam*, *audiam*, *capiam*, every *-erit* and *-erint*) counts as right for either, worked out from the data. The score lasts for the visit. Logic and tests are in `Practice.utils.ts`.
- **2026-12-16, practice page moved** to `/practice/conjugations` (file `src/routes/practice/conjugations.tsx`), in the Practice group. See [navigation.md](./navigation.md).
- **2026-12-09, Coniūnctīvus uses collapsed.** *On its own* (four uses) and *In a joined clause* (five) are now `Accordion` / `AccordionItem` (`src/components/Accordion.tsx`, native `<details>`, not exclusive, all closed), titled by each use's old bold lead. Conditions and wishes gained their signal words in the title; the result paragraph's first sentence was reworded, since its lead no longer runs into it. Same day, the twelve notes under Translating the tenses got the same treatment; the leads that ran into their sentences (two perfects, present/imperfect needing an English perfect/pluperfect, pluperfect, future order, future perfect) had their openings reworded, and *More often it is an English present* became *The future perfect is more often an English present*. The source line stays outside the accordion. The notes got an h3 and lead-in, *When the table is not enough*, like the Coniūnctīvus groups.
- **2026-12-09, practice draws from the Core verbs.** The pool is no longer the five example verbs. It is now every filed regular verb whose LASLA match is Core ([frequency.md](./frequency.md)). Irregular verbs are left out: anything filed `irregular`, plus anything `fixedInflection` builds from a table, which covers ferō, which is filed as 3rd conjugation, and compounds like adsum and afferō. `getPracticeVerbs` (`src/server/practice.ts`) builds each verb's forms with the search's generator (`paradigm`) and sends them as a list in `SLOTS` order. `practiceForms` keeps only the active, non-variant forms, so deponents drop out and impersonals give only the 3rd singular. The feedback now links to the verb's dictionary entry, not to the tables. With no Core verbs filed, the page says so. The tests build the five example verbs through the same generator.
- **2026-12-11, practice no longer asks for the person.** The learner names mood and tense only; `Answer`, `PARTS` and `grade` drop person. The pool and `Reading` still carry it, so every person's form is asked about and the feedback still names the person (*dūcēbāmus* is imperfect indicative active, 1st pl.).
- **2026-12-11, practice survives the dictionary link.** Following the feedback's link to an entry used to unmount the page and lose the score. The form on screen, the answer, whether it was checked, and the score are now kept in `sessionStorage` (`conjugation-practice:v1`), so they last for the tab, through a reload, and Back lands on the same feedback. The grade is not stored; `grade` works it out again on load. `parsePracticeState` rejects anything malformed or of an older shape, and blocked storage just means practice lasts for the page, as before. On return the card is lifted into view as after Check, which is intended.
- **2026-12-12, practice asks for the voice.** The pool now holds the passive as well as the active, and the learner names mood, tense and voice (`Answer`, `PARTS`, `Reading` gain `voice`). The draw picks one of the twenty mood, tense and voice triples first, so neither voice is favoured. The search generator has no two-word forms, so `practiceForms` builds the perfect passives itself from the masculine perfect participle and the tense of sum named in `PERFECT_PASSIVE_AUXILIARY` (*ductus sum*, *ductī essent*). It does so only for a verb with an active perfect and a passive present, so semi-deponents like *audeō, ausus sum* get none. The filing does not record transitivity, so intransitive verbs are asked about in every passive person too (*venior*). The storage key is now `conjugation-practice:v2`.
- **2026-12-13, the filing records the passive.** This replaces the last sentence of the entry above. A regular verb now says how it is used in the passive, in a new column, `entries.passive`: `personal`, `impersonal` or `none` ([below](#personal-and-impersonal-passive)). The generator reads it, so the practice, the forms search and `check-forms` all change together. An impersonal verb is asked about only in the 3rd singular, and its perfect passive is built from the neuter participle (*ventum est*). A verb filed `none` is asked about only in the active. A verb with no answer yet keeps the full passive. Migration `0013_add_verb_passive` only adds the column. Filling it is a job for the editor, and `check:inflection` names each verb still waiting.
- **2026-12-13, the passive is shown.** After a prototype of four displays (local branch `prototype/verb-passive-display`), the user chose two. On /verbum, a regular verb's principal parts get a second row, *Passive*: present, infinitive and perfect (*dūcor, dūcī, ductus sum*). An impersonal verb gets *Passive · impersonal* (*venītur, venīrī, ventum est*) and a line saying there is never *venior*. A verb filed `none` gets a dashed box, and a deponent gets a line saying why it has no passive. A verb with no supine leaves the perfect out (*timeō*). An unanswered verb, or an irregular one, shows nothing. faciō shows *fīō, fierī, factus sum*: `SUPPLETIVE_PASSIVE` is now a map to the stand-in's present and infinitive. The parts are built on the server (`passiveParts`, `src/utils/inflection/passive.ts`, from `paradigm`) and travel on `EntryPage`. Search and word-list cards add *impers. passive*, *no passive* or *deponent* to the grammar line, and nothing for a personal passive. The verb page's chips leave it out.
- **2026-12-16, `personal` defined more narrowly.** It means the passive has a subject. Every person can be formed, but not every person needs to be attested. *audeō* is the case that prompted it: its passive has a thing as subject and only the 3rd person (*multa audēbantur*, Livy 39.8; *auderi*, Nepos, *Miltiades* 4; *audendaque*, Livy 35.35; all in Lewis & Short), and LASLA has 1 passive in the 3rd singular and 10 in other persons. So it is `personal`, with a note, and no longer `none` as a semi-deponent. A semi-deponent usually has no passive (*gaudeō*: Lewis & Short's only passive is late, Symmachus). [Below](#personal-and-impersonal-passive) and GLOSSARY.md say the same. The value follows the passive a verb usually has, not the widest one it has: *ambulō* is `impersonal`, and its one personal example (Pliny) goes in the notes. Docs only. The generator still builds every person for `personal`.
- How it differs from the plan below:
  - `principalParts` is a four-part tuple and the lemma is its first item.
  - Verbs carry a single `base` (salūt-, mon-, dūc-, aud-, cap-). `perfect` and `supine` stems get added when those tenses do.
  - Person and tense labels live in `Labels.tsx`.
  - `Table`'s scroll box is now `relative`, so an `sr-only` span in a far column can no longer widen the page on a phone.
  - `ENDINGS`, `PERFECT_ENDINGS` and the other sheets live in `src/utils/inflection/endings.ts`, shared with search ([forms.md](./forms.md#the-engine)).
  - The pages sit under `/grammar` and are listed in the Grammar group of `RESOURCE_GROUPS` (`src/components/resources.ts`), which the resources menu and the hub read. See [navigation.md](./navigation.md).

## Context

/grammar/declensions teaches the five noun patterns. Verbs are the other half of reading Latin and have no resource page. This adds `/grammar/conjugations` in the same style: a banner, a jump list, intro sections, one group per conjugation with a full paradigm per example verb, and an endings sheet. The data shape has to hold every conjugation group and every tense, mood and voice from the start, even though the page fills in over several phases. Irregular verbs (sum, possum, volō, nōlō, …) come in a later phase on the same data shape.

Example verbs (dūcō replaces mittō, at the user's request):

| Group | Stem | Verb | Gloss |
|---|---|---|---|
| 1st | ā-stems | salūtō, salūtāre, salūtāvī, salūtātum | greet |
| 2nd | ē-stems | moneō, monēre, monuī, monitum | warn, advise |
| 3rd | consonant stems | dūcō, dūcere, dūxī, ductum | lead |
| 4th | ī-stems | audiō, audīre, audīvī, audītum | hear |
| 3rd -iō (mixed) | short i-stems | capiō, capere, cēpī, captum | take, seize |

Decisions already made by the user:
- **Layout:** one m7kit `Tabs` per verb (Ind. active / Ind. passive / Subj. active / Subj. passive / Cētera). Each panel shows a present-system table and a perfect-system table.
- **Labels:** Latin tense, mood and voice names with a hidden English gloss, using the existing SectionNav pattern (`lang="la"` + `sr-only lang="en"`).

## Files

New, all under `src/components/conjugations/` unless noted:
- `src/routes/grammar/conjugations.tsx`: route, `head` meta, banner, page shell. Mirrors `src/routes/grammar/declensions.tsx`.
- `Conjugations.utils.ts`: data only, no JSX (same rule as `Declensions.utils.ts`).
- `Persons.tsx`, `Filing.tsx`, `Tenses.tsx`, `Paradigms.tsx`, `Verb.tsx`, `SystemTable.tsx`, `Endings.tsx`. Later `Irregulars.tsx`.
- `scripts/check-conjugations.ts`, plus `check:conjugations` added to the `check` chain in `package.json`.

Changed:
- `src/components/declensions/SectionNav.tsx` → `src/components/SectionNav.tsx`, taking a `sections` prop. Declensions passes its current list; conjugations passes its own. No other change to behaviour or markup.
- `src/components/declensions/Paradigm.tsx`: move its `Cell` (form plus muted "or" alt) into `src/components/FormCell.tsx` and import it from both pages.
- `src/components/ResourcesMenu.tsx`: add `{ to: "/conjugations", label: "Conjugations", description: "Verbs by person and tense", Icon: TableProperties }` after Declensions.
- `src/routeTree.gen.ts`: regenerated (dev server or `npm run generate-routes`). Never hand-edited.

Before touching route files, load the TanStack guidance listed in AGENTS.md: `npx @tanstack/intent@latest load @tanstack/router-core#router-core` and `@tanstack/router-plugin#router-plugin`.

## Data shape (`Conjugations.utils.ts`)

```ts
export const PERSONS = ["1sg", "2sg", "3sg", "1pl", "2pl", "3pl"] as const;
export const TENSES = ["present", "imperfect", "future",
                       "perfect", "pluperfect", "futurePerfect"] as const;
export const SYSTEMS = {
  present: ["present", "imperfect", "future"],
  perfect: ["perfect", "pluperfect", "futurePerfect"],
} as const;
// The subjunctive has no future tenses; SystemTable filters SYSTEMS by this.
export const MOOD_TENSES = {
  indicative: TENSES,
  subjunctive: ["present", "imperfect", "perfect", "pluperfect"],
} as const;

type Form = { form: string; alt?: string; irregular?: true }; // irregular: skip derivation check (dūc)
type TenseForms = Record<Person, Form>;

export type Verb = {
  lemma: string;                 // "salūtō", keys BLURBS/NOTES
  principalParts: string;        // printed as the caption, as a dictionary prints it
  english: string;
  stems: { present: string; perfect: string; supine: string }; // "salūt", "salūtāv", "salūtāt"
  indicative: { active?: Record<IndTense, TenseForms>; passive?: Record<IndTense, TenseForms> };
  subjunctive?: { active?: Record<SubjTense, TenseForms>; passive?: Record<SubjTense, TenseForms> };
  imperative?: { present: { sg: Form; pl: Form }; future: Record<"2sg"|"3sg"|"2pl"|"3pl", Form> };
  infinitive?: Record<"presentActive"|"perfectActive"|"futureActive"|"presentPassive"|"perfectPassive"|"futurePassive", Form>;
  participle?: Record<"present"|"perfect"|"future"|"gerundive", Form>;
  gerund?: Form;   // genitive form shown, "salūtandī"
  supine?: Form;
};

export type ConjugationGroup = {
  conjugation: Conjugation;      // from #/utils/entries/rules, so it matches the dictionary's own vocabulary
  title: string;                 // "First conjugation"
  stem: string;                  // "ā-stems"
  verbs: Verb[];
};

// The endings sheet AND the derivation check both read this, so the two can never drift.
export const ENDINGS: Record<"1"|"2"|"3"|"4"|"3io", {
  indicative: { active: Record<PresentSystemTense, Record<Person,string>>; passive?: … };
  subjunctive?: …;
}>;
// The perfect-system active endings are the same for every conjugation, so one table covers them.
export const PERFECT_ENDINGS: …;
```

Everything except the present indicative active is optional. A phase adds data, and the UI shows only what exists, so the page never displays half-filled tabs.

## Page sections (SectionNav ids)

1. **Persōnae** (`persons`): the six person/number slots and the personal endings (-ō/-m, -s, -t, -mus, -tis, -nt). A passive column (-r, -ris, -tur, -mur, -minī, -ntur) arrives in Phase 3. Short prose: the ending already contains the subject (*salūtō* = I greet), so the pronoun is dropped.
2. **Filing a verb** (`filing`): the four principal parts, using the labels from `PrincipalPartList.tsx` (present, infinitive, perfect, supine). A table reads the conjugation off the infinitive (-āre, -ēre, -ere, -īre, plus -iō + -ere for the mixed group), with columns conjugation / dictionary entry / infinitive / present stem. Then the three stems and which tenses each one builds, as the numbered `STEPS` list copied from `Stems.tsx`.
3. **Tempora** (`tenses`): one table mapping each Latin tense name to its English name, its stem and a rough English example (*salūtābam*, "I was greeting"), plus one paragraph on moods and voices.
4. **The conjugations** (`conjugations`): `Paradigms.tsx` loops over `CONJUGATION_GROUPS` like the declensions `Paradigms.tsx`: an h3 with `(stem)`, a `BLURBS[title]` paragraph, one `<Verb>` per verb, and `NOTES[lemma]` under it. Order: 1, 2, 3, 4, then mixed, because capiō is explained as part third and part fourth.
5. **Terminātiōnēs** (`endings`): rendered from `ENDINGS`, one table per tense with person rows and one column per conjugation. `nowrap`, and `md:[&_table]:table-fixed` as in `declensions/Endings.tsx`. Always fully visible, never tabbed, so find-in-page and print reach every ending.
6. **Verba anōmala** (`irregular`): Phase 5.

**`Verb.tsx`**: an h4 (lemma + English), the principal parts as the caption, then:
- one tab's worth of data → just the tables, no `Tabs`
- two or more → m7kit `Tabs` with one `Tabs.Tab`/`Tabs.Content` per non-empty set. Empty sets are left out with a plain conditional, because Tabs accepts any `ReactNode` children and registers only the tabs that render.

m7kit `Tabs` (0.66.0) details, read from its built source:
- Ids are scoped per instance (`useId` + the encoded label), so every verb can use the same plain labels: `indicative-active`, `indicative-passive`, `subjunctive-active`, `subjunctive-passive`, `cetera`.
- `Tab` spreads its other props onto the button, so `lang="la"` goes on the `Tabs.Tab` itself. The English gloss is a nested `sr-only lang="en"` span.
- Inactive panels are `display: none`. That is acceptable because the endings sheet stays visible.
- The tablist needs `flex-wrap` or `overflow-x-auto` so five tabs fit on a phone.
- Optional: controlled mode could keep all five verbs on the same tab. One `useState` in `Paradigms.tsx` is passed as `value`/`onValueChange` to every `Verb`, so switching dūcō to the subjunctive passive switches the others too. Decide when Tabs first appear in Phase 2.

**`SystemTable.tsx`**: one `Table` per system (caption "Present system" / "Perfect system"). Columns are a person row header plus that system's tenses, filtered by `MOOD_TENSES` for the subjunctive. `nowrap`. Person labels are visible "1st sg." with the full "first person singular" in sr-only content, following the hidden-content pattern from `Endings.tsx`. Inside a panel the two tables sit side by side only at 2xl and stack below that: *salūtāverāmus* in three columns does not fit half of an lg page. Confirm the breakpoint in the browser. The perfect passive cells read *salūtātus sum* / *salūtātī sumus*, and a note under the table says the participle agrees in gender (-us, -a, -um).

**Banner**: H1 *Coniugātiōnēs.* with an Info tooltip: "Conjugations." Literally a *yoking together*: the endings are yoked onto the stem. Use two unused `*-sketch.svg` illustrations, for example `scroll-sketch` and `wreath-sketch`; check that neither is used on another page. `head`: "Conjugations — Dictionarium Latinum" plus a one-line description.

Tab and tense names follow the UI language ([ui-language.md](./ui-language.md)); these are the Latin ones. Tab labels: *Indicātīvus āctīvum*, *Indicātīvus passīvum*, *Coniūnctīvus āctīvum*, *Coniūnctīvus passīvum*, *Cētera* (gloss: "imperative, infinitives and participles"). Table tense headers: *Praesēns*, *Imperfectum*, *Futūrum*, *Perfectum*, *Plūperfectum* (shortened from *Plūsquamperfectum* for column width, at the user's request), *Futūrum exāctum*.

## Phases

1. **Skeleton and indicative active**: SectionNav and FormCell extraction, route, banner, resources menu entry, sections 1–3, all five verbs' indicative active (6 tenses), the endings sheet for indicative active, and the check script.
2. **Subjunctive active** (4 tenses). Tabs appear for the first time.
3. **Passive**, indicative and subjunctive, plus the passive column in Persōnae.
4. **Cētera**: imperatives (present and future), the six infinitives, participles, gerund, gerundive, supine.
5. **Irregulars**: *sum* first, because possum is built from it and the perfect passive uses it, then possum, volō, nōlō, mālō, eō, ferō, fīō. All use the same `Verb` type with conjugation `"irregular"`. Only the tabs that exist are rendered: only ferō gets a passive tab, and nōlō gets its own imperative *nōlī, nōlīte*. Derivation check off (`irregular` group). Each verb gets a NOTES entry on what is irregular.

## Personal and impersonal passive

The endings give every regular verb a full passive, but not every verb has one. What decides it is who can be the subject of the passive.

- **Personal.** The active's direct object becomes the passive's subject: *Mārcus mē dūcit*, "Marcus leads me", becomes *dūcor*, "I am led", and likewise *dūceris*, *dūcimur*. Only a verb that takes a direct object can do this. Personal means the passive *has a subject*, not that every person turns up in texts. Every person can be formed, and the generator builds them all, but which ones are used depends on what the object can be. You dare a thing, never a person, so *audeō*'s passive is 3rd person with a thing as subject: *multa dolō, plēraque per vim audēbantur*, "much was dared by guile, most by force" (Livy 39.8), and the gerundive *agenda rēs est audendaque* (Livy 35.35). *audeor* is never found, and *audeō* is still `personal`. *bibor* and *tegor* are the same. When it matters, say so in the entry's `notes`. Splitting `personal` by person would mean a judgment call on every verb, and the dictionaries don't split it either.
- **Impersonal.** There is no object to promote, so the passive has no subject. Only the 3rd singular exists, and in the perfect only the neuter participle: *venītur*, "there is coming" (people come); *ventum est*, "people arrived"; *curritur*, "there is running". It names the action without naming who does it. This is what intransitive verbs do (*veniō*, *currō*), and so do verbs that take the dative: *noceō* gives *mihi nocētur*, "harm is done to me", not *noceor* (A&G §§ 208.d, 372). Poetry has the odd personal one (*cūr invideor*, Horace); prose does not. A transitive verb can make an impersonal passive too, when no object becomes the subject: *dīcitur Caesarem vēnisse* beside the personal *Caesar dīcitur vēnisse*. The value records the passive a verb **usually** has, and a rarer kind goes in the entry's `notes`. *dīcō* is `personal`, because *Caesar dīcitur* is far more common than the impersonal *dīcitur*. *ambulō* is `impersonal`: *ambulātum est* (Cicero, *De Legibus* 2.1; Seneca, Letter 113.15), *ambulātur* (Varro), *ambulētur* (Gellius 2.2). Its one personal example, with a distance as subject, *si bina stadia ambulentur* (Pliny the Elder, *Natural History* 23.16), goes in the notes.
- **None.** No passive of its own. A deponent's passive forms are active in meaning (*hortātur*, "he urges"), a semi-deponent like *gaudeō, gāvīsus sum* usually has none, and neither does *salveō*. *audeō* is the exception: its perfect *ausus sum* is active, but its present system has a personal passive (above).

So *venior* and *currimur* do not exist: there is no "I" that can be "come" or "run". *ventum est* is common, though: 102 of *veniō*'s 108 perfect participles in LASLA are that neuter. A single form can belong to either kind. *vidētur* is personal for *videō*, "he is seen". What gives the impersonal kind away is that it has no other persons at all.

**The column.** `entries.passive` holds `personal`, `impersonal` or `none` (`PASSIVES` in `src/utils/entries/rules.ts`). `hasPassive(partOfSpeech, conjugation)` asks it of verbs with a regular conjugation, which includes deponents (always `none`, and a lemma in *-r* filed otherwise is refused). Irregular verbs are not asked: their tables say what they have. It is a column for the same reason `stem_class` is one: transitivity is not in the principal parts. The form, `parseEntryDraft` and `check:inflection` read the one predicate.

**The generator** (`regularInflection`):

| Value        | Finite passive  | Passive infinitive, imperatives | Perfect participle, gerundive    |
| ------------ | --------------- | ------------------------------- | -------------------------------- |
| `personal`   | every person (formable, not all attested) | both  | declined in full                 |
| `impersonal` | 3rd singular    | infinitive (*venīrī*) only      | neuter nominative singular only (*ventum*, *veniendum*) |
| `none`       | none            | neither                         | as filed (*audendus*, *ausus*)   |
| NULL         | as `personal`   | as `personal`                   | as `personal`                    |

A deponent's forms do not depend on the column, and neither do those of an impersonal verb in *-t* (*licet*) or *faciō*, whose passive is *fīō* (`SUPPLETIVE_PASSIVE`). In the practice, `practiceForms` builds the perfect passive from the masculine participle when there is one (*ductus sum*), and otherwise from the neuter, in the 3rd singular (*ventum est*).

**Filling it.** The Wiktionary fill reads the headword line: "impersonal in the passive" and "third person-only in the passive" give `impersonal`; "deponent", "semi-deponent", "no passive" and a bare "impersonal" give `none`. The semi-deponent rule gets *audeō* wrong: its passive is personal (above), and LASLA's second opinion flags it. Silence gives `personal`, which is too generous. Wiktionary marks only some intransitive verbs, so *currō*, *ambulō* and *noceō* come out `personal`. LASLA catches these: its second opinion on /admin/health ([health.md](./health.md#the-passive-what-lasla-uses)) flags a `personal` verb whose LASLA passives are all 3rd singular, or that LASLA uses often and never in the passive. Once the column holds the passive, the fill no longer repeats it in `notes`. An irregular verb keeps "no passive" there, since it has no column for it.

## Macron verification

Every form is entered by hand with precomposed macrons (vault/a11y.md; `check:macrons` already guards against combining marks). Correctness is checked three ways:

1. **Derivation check, committed** (`scripts/check-conjugations.ts`, part of `npm run check`). For every regular verb and every filled cell, rebuild the form as `stems.present + ENDINGS[…]` (or perfect stem + `PERFECT_ENDINGS`, or supine + "-us/-ī" + the form of *sum*). Fail on any mismatch with the handwritten form. Cells marked `irregular` are skipped, as are `alt` forms. The paradigms and the endings sheet are two separately typed copies of the same facts, so a macron typo in either one fails the check.
2. **Wiktionary diff, one-off, not committed**: a scratchpad script that fetches each lemma's conjugation table from the Wiktionary API (same User-Agent and 1 s throttle as `src/utils/entries/wiktionary.ts`) and diffs every cell against the data. Mismatches are listed for the user to rule on.
3. **Convention points**, checked against Allen & Greenough (§§ 184–206) and noted on the page where a reader would trip:
   - A long vowel shortens before final -m, -t, -nt and before -nt-/-nd- anywhere: *salūtat*, *salūtābat*, *salūtant*, *salūtandus*, but *salūtātur*, *salūtāns*, *audiēns*.
   - 3rd conjugation: present passive *dūceris* (short) against future *dūcēris* (long). Future *dūcam, dūcēs, dūcet* against subjunctive *dūcam, dūcās, dūcat*.
   - Perfect 3pl *-ērunt* (alt *-ēre*).
   - Future perfect *-eris, -erimus, -eritis* against perfect subjunctive *-erīs, -erīmus, -erītis*, following the A&G/Wiktionary convention, with a note that Roman usage mixed them.
   - Hidden quantities: *dūxī* long but *ductum* short; *cēpī* long but *captum* short; *monitum* short i.
   - Present passive infinitive *dūcī*, *capī* (not *-erī*). Imperative *dūc* (marked irregular).
   - Alts: *audiī* beside *audīvī*, and *-re* beside *-ris* in the 2sg passive.
   - Irregulars: *nōlō, nōlle* (long ō), *māvīs, māvult*, *fīō* but *fierī, fierem*, *eunt*, *ferris, fertur*.

## Verification

- `npm run check`: macrons, the new conjugation derivation check, biome.
- `npm run dev`, then open `/grammar/conjugations` in Chrome:
  - Every SectionNav anchor lands on its section.
  - The resources menu shows the entry, marked current on the page.
  - Tabs switch with the mouse and with ←/→/Home/End, and there are no duplicate ids across the five verbs (`[role=tab]` ids are all unique).
  - Tables scroll inside their own box at 375px and there is no page-level horizontal scroll.
  - Tables sit side by side only at 2xl.
- /grammar/declensions looks and behaves the same after the SectionNav and FormCell moves.
- The Wiktionary diff reports zero unexplained mismatches before each phase is called done.
- Prod: no DB or schema change. Deploy is manual (user checklist): merge, deploy, open `/grammar/conjugations` on prod.
