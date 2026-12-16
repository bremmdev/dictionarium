# Schema: one row = one lemma

Latin dictionaries do not file inflected forms. You will not find _currunt_ or _rīdent_. Words have dozens of forms, so a dictionary stores one canonical form — the **lemma** — plus just enough extra to reconstruct the rest.

That is the design of this schema. Inflected forms are a later layer. Wiktionary is the north star for how rich an entry can eventually become; this table is the skeleton.

The app will be public — read-only lookup for everyone, an authenticated admin panel for editing.

## Filing conventions

| Word type       | Filed as                        | Example                           |
| --------------- | ------------------------------- | --------------------------------- |
| Verb            | the four principal parts        | _currō, currere, cucurrī, cursum_ |
| Noun            | nominative + genitive + gender  | _puella, puellae, f._             |
| Adjective       | one form per termination        | _ācer, ācris, ācre_               |
| Preposition     | the word + the case(s) it takes | _in_ + acc./abl.                  |
| Everything else | the word itself                 | _quoque_                          |

On the row:

- **lemma** is the canonical headword (1st principal part of a verb; nominative of a noun; the word itself otherwise).
- **principal_parts** holds the dictionary filing: all four parts for a verb, the genitive for a noun, one form per termination for an adjective. Null when the lemma is the whole filing — which for a noun or an adjective means only the indeclinable ones. _fās_ is filed "indecl. n." with no genitive, because it has none (A&G §103a; Lewis & Short).
- The lemma repeats inside the string wherever a dictionary prints it there. A verb's first principal part is its lemma and always was; an adjective's masculine is the same, and _bonus, bona, bonum_ is the line a reader expects. A noun is the exception, because _puella, puellae_ is filed as a nominative and a genitive rather than as one run-on line.
- A verb with no present files what it has, perfect first: _coepī, coepisse, coeptum_; _meminī, meminisse_; _ōdī, ōdisse, ōsūrus_. The infinitive in -isse is how the page knows to label the first part "perfect".
- **gender** is its own column on nouns (`m` / `f` / `n`), not buried in the principal-parts string.
- **governs** is its own column on prepositions, and on senses — see `[governs](#governs-the-case-a-word-takes)`.

## Store what you query by

The genitive already encodes declension (_-ae_ → 1st, _-ī_ → 2nd, _-is_ → 3rd…). A verb’s infinitive already encodes conjugation. Store both **declension** and **conjugation** anyway, so the app can filter and group — “show me every 3rd-declension noun” — which is the backbone of quiz mode later.

Rule of thumb: store what you want to query by, even if it is derivable.

The counterpart rule: do not store the same fact twice when the copies can drift. That is why `meaning_en` _moved_ to the [senses](#senses) table instead of being duplicated onto the entry — a headword’s core meaning is simply its first sense, and the UI reads it as `senses[0]`.

Both columns are **text, not integer**, and that decision has now paid out — see [The inflection vocabulary](#the-inflection-vocabulary).

## Macrons

Display _labōrō_; search for `laboro`. Two columns, always:

| Column        | Role                         | Example  |
| ------------- | ---------------------------- | -------- |
| `lemma`       | display form, with macrons   | `labōrō` |
| `lemma_plain` | search key, macrons stripped | `laboro` |

`lemma_plain` is deliberately **not** unique: different words can share it — _liber_ (book) and _līber_ (free) both search as `liber` — and search should return both.

## Unique on `(lemma, homonym)`

A few words are spelled identically, macrons included, yet are different words: _cum_ the preposition and _cum_ the conjunction; _volō, velle_ (to want) and _volō, volāre_ (to fly). Part of speech cannot tell them apart — both _volō_s are verbs — so each carries a `homonym` number, the superscript a printed dictionary sets: cum¹, cum².

- **Unique on `(lemma, homonym)`**, never on `lemma` alone. An upsert targets both columns: `onConflictDoNothing({ target: [entries.lemma, entries.homonym] })`.
- **`homonym` defaults to 1**, so a word with no homograph is homonym 1 and every row filed before the column existed already is.
- **Homonyms run 1..n per lemma with no gaps**, the same promise sense ranks make. The bare `/verbum/cum` is homonym 1, so a lone cum² would leave that URL pointing at nothing. The index cannot say this; `npm run check:homonyms` does.

Showing them is in [search.md](./search.md#showing-the-homograph-number); filing them, and when two entries spelled alike are one word, in [editor.md](./editor.md#words-spelled-alike).

## `entries`

| Column            | Required | Notes                                                                                                                 |
| ----------------- | -------- | --------------------------------------------------------------------------------------------------------------------- |
| `id`              | yes      | surrogate key                                                                                                         |
| `lemma`           | yes      | display lemma, macrons kept; unique with `homonym`                                                                    |
| `homonym`         | yes      | default 1; cum¹ / cum². Runs 1..n per lemma — see [Unique on `(lemma, homonym)`](#unique-on-lemma-homonym)            |
| `lemma_plain`     | yes      | macron-stripped search key                                                                                            |
| `part_of_speech`  | yes      | `verb`, `noun`, `adverb`, …                                                                                           |
| `principal_parts` | no       | four parts (verb), genitive (noun), or the terminations (adjective)                                                   |
| `gender`          | no       | nouns: `m` / `f` / `n`                                                                                                |
| `declension`      | no       | text — `1`…`5`, `1-2`, `indeclinable`, `irregular`; NULL only where the question does not apply                       |
| `terminations`    | no       | 3rd-declension adjectives: `1` / `2` / `3`; same NULL rule                                                            |
| `stem_class`      | no       | 3rd-declension nouns and adjectives: `consonant` / `i-stem`; same NULL rule — see [forms.md](./forms.md#i-stems)      |
| `conjugation`     | no       | text — `1`…`4`, `3io`, `irregular`; same NULL rule                                                                    |
| `passive`         | no       | verbs with a regular conjugation: `personal` / `impersonal` / `none`; same NULL rule — see [conjugations.md](./conjugations.md#personal-and-impersonal-passive) |
| `governs`         | no       | prepositions: the case(s) it takes — `accusative`, `accusative,ablative`; see [below](#governs-the-case-a-word-takes) |
| `notes`           | no       | free text                                                                                                             |

`meaning_en` used to live here. It moved to `senses` and the column was dropped — see `[senses](#senses)`.

### `created_at`

Nullable unix seconds, added after the app went live. NULLs mean "filed before this dictionary started keeping a date". Nothing was backfilled, because there is no real date to backfill _with_ — see [analytics.md](./analytics.md#created_at-and-why-the-old-words-are-null), which also explains why the column has no DDL default and could not have one.

The two event tables that arrived with it, `search_events` and `view_events`, are documented there rather than here. They are not part of the dictionary: nothing relates to them, and losing them would cost a chart, not a word.

## The inflection vocabulary

Making `declension` text rather than an integer was a bet on outliers, and _septem_ collected it.

Before it, every NULL in the column happened to mean "not applicable" — all the nouns carried a declension, all the verbs a conjugation. That was true by luck of what had been filed, not by design. _septem_ is the word that ends it: it is a numeral, it is the kind of word that declines, and it never changes shape. Filing it as NULL would make the column say two different things with one empty slot:

| Word     | `declension` | What the NULL would mean                           |
| -------- | ------------ | -------------------------------------------------- |
| _ambulō_ | NULL         | the question does not apply — verbs do not decline |
| _septem_ | NULL         | the question applies, and the answer is _never_    |

NULL in SQL means _no value here_. It cannot tell you whether that is because nobody asked the question or because the answer is nothing — which is exactly the defect `meaning_en` had one column over, a slot holding two facts that a reader has to guess between.

So the fix is a **value, not a column**. No `indeclinable` boolean sitting beside `declension` waiting to contradict it, and no migration — the column has been text since the beginning.

| Value in `declension` | Means                                                                                               |
| --------------------- | --------------------------------------------------------------------------------------------------- |
| `1` … `5`             | declines, and here is which table                                                                   |
| `1-2`                 | an adjective using 1st-declension endings for the feminine, 2nd for the rest (_bonus, bona, bonum_) |
| `indeclinable`        | the word never changes shape                                                                        |
| `irregular`           | a pronoun that declines its own way (_hic_, _ego_); see below                                       |
| NULL                  | the question does not apply to this part of speech                                                  |

Not every value answers for every part of speech. `DECLENSIONS_BY_PART_OF_SPEECH` in `src/utils/entries/rules.ts` narrows the list, and the form's chips, `parseEntryDraft`, the Wiktionary fill and `check-inflection.ts` all read it:

| Part of speech | Files under                          |
| -------------- | ------------------------------------ |
| `noun`         | `1` … `5`, `indeclinable`            |
| `adjective`    | `1-2`, `3`, `indeclinable`           |
| `numeral`      | `1-2`, `3`, `indeclinable`           |
| `pronoun`      | `irregular`, `1-2`, `indeclinable`   |

A noun under `1-2` is a typo, and an adjective under a bare `2` or `4` is in a class no word list can find it in. Pronouns are `irregular`, as the irregular verbs are: _hic_, _ego_, _quis_, _īdem_ and _nēmō_ each decline their own way, and their tables are on /grammar/pronouns. The possessives are the exception: _meus_ declines as _bonus_, so a possessive filed as a pronoun is `1-2`. A pronoun files its other forms in `principal_parts`, lemma first: _hic, haec, hoc_, or the genitive where there are no genders (_ego, meī_; _nēmō, nēminis_). _nihil_ and _nīl_ (and _nōnnihil_) are `indeclinable`, with NULL `principal_parts`: nominative and accusative only, as Wiktionary and LASLA file them.

The column's question was never "which numbered table?" — it is **how does this word inflect?**, and _indeclinable_ is a perfectly good answer to that, where NULL is not an answer at all. `conjugation` already worked this way: `irregular` is the same move, made earlier.

It is not a numeral problem, either. The grammar has a named class for it: "A few adjectives are indeclinable: _damnās, frūgī, nēquam, necesse, tot, quot, aliquot, totidem, potis_" ([A&G §122](https://dcc.dickinson.edu/grammar/latin/indeclinable-adjectives)).

Nor an adjective one. A&G §103a lists the native indeclinable nouns — _fās, nefās, īnstar, nihil, opus_ ("need"), _secus_ — "used only as nominative and accusative singular" ([A&G §103](https://dcc.dickinson.edu/node/26676)). Lewis & Short files them with a gender and no genitive ("fas, indecl. n."), and so does this dictionary: `indeclinable`, a gender, and NULL `principal_parts`. Borrowed names (_Abraham_, _alpha_) are the same class in larger numbers.

_nihil_ is the exception: it is filed as an indeclinable **pronoun**, beside _nēmō_. A&G and the OLD call it a noun, but Wiktionary, the source of the fill, and LASLA, the source of the frequency badge, call it a pronoun. Filed as a noun, it got the wrong fill and no badge. "gen. _nihilī_, abl. _nihilō_ (from _nihilum_)" goes in `notes`. Wiktionary's other indeclinable pronouns (_satis, parum, nimium, affatim, invicem_) are adverbs or adjectives in every dictionary, and are filed that way.

**Follow the dictionary's label.** "indecl." means `indeclinable`. A _defective_ noun the dictionary still files with a genitive (_fors_, _vicis_; A&G §103b–h) keeps its numbered declension, and the missing cases go in `notes`. _opus_ "need" is a sense of _opus, operis_ (_opus est_), not a second row.

### `terminations`, and why counting the forms cannot replace it

A 3rd-declension adjective files with one, two or three nominative forms, and the grammar has a name for each class ([A&G §§115–121](https://dcc.dickinson.edu/grammar/latin/adjectives-third-declension)). Printed dictionaries never name it. Lewis & Short files _ācer, cris, cre, adj._ and the OLD files _ACER ~cris ~cre, a._ — the forms are the statement, and the reader is expected to count.

So the first question was whether this column is a column at all, or whether `principal_parts` already holds the answer. It does not:

| Lemma    | `principal_parts`   | Forms | Class               |
| -------- | ------------------- | ----- | ------------------- |
| _ācer_   | _ācer, ācris, ācre_ | 3     | three-termination   |
| _fortis_ | _fortis, forte_     | 2     | two-termination     |
| _vetus_  | _vetus, veteris_    | 2     | **one**-termination |

_fortis_ and _vetus_ file the same number of forms and are not the same class. The second form of _fortis, forte_ is a neuter; the second form of _vetus, veteris_ is a **genitive**, printed because a one-termination adjective has no separate genders to give and its nominative hides the stem (_veter-_). Counting commas gets _vetus_ wrong, and gets it wrong silently.

That is the whole case for the column. It is the same case `declension` makes one row up — store what you query by — with a harder edge: `declension` is derivable from the genitive and stored anyway for convenience, whereas `terminations` is **not derivable at all** from what the row holds.

| Value in `terminations` | Means                                                              |
| ----------------------- | ------------------------------------------------------------------ |
| `3`                     | one form per gender (_ācer, ācris, ācre_)                          |
| `2`                     | masculine and feminine share a form (_fortis, forte_)              |
| `1`                     | one form for all three, filed with its genitive (_vetus, veteris_) |
| NULL                    | the question does not apply                                        |

**Only `declension = '3'` is asked.** A `1-2` adjective has already answered by being `1-2`: built from 1st- and 2nd-declension endings, it has one form per gender by construction, so a `terminations` beside it would be a second place to say the same thing and a first place to contradict it. An indeclinable adjective is not asked for the opposite reason — it has no terminations to count, and it is the one adjective whose `principal_parts` is NULL (as an indeclinable noun is the one noun).

This makes `terminations` the only column whose applicability turns on **another column's value** rather than on the part of speech. `hasTerminations(partOfSpeech, declension)` is where that is written down, and the form, the validator and `check-inflection.ts` all read it rather than each restating the rule.

It also means the admin form has a field that appears when a _different_ field changes, and two ways to strand an answer instead of one: moving an adjective off `3` leaves a termination count with no question, and moving it onto `indeclinable` leaves a filing with no forms. `clearInapplicable` empties both in the same pass that handles a changed part of speech.

#### `stem_class`, the other follow-up to `3`

Most 3rd-declension adjectives are i-stems; _vetus_, _pauper_, _dīves_, _prīnceps_ and _particeps_ are not, and decline with ablative singular _-e_ and genitive plural _-um_. Among nouns the split is closer to even, and the rules of thumb fail on _pater_ and _canis_. This used to stay in `notes`, "until something generates full paradigms". The forms search is that thing ([forms.md](./forms.md#i-stems)): without the answer it described _patrium_ as a form of _pater_. So it is a column, asked by `hasStemClass(partOfSpeech, declension)` of 3rd-declension nouns and adjectives, NULL everywhere else.

#### What is deliberately not a column

**Numerals.** _trēs, tria_ is 3rd-declension and files with two forms, but `hasTerminations` asks adjectives only. If a numeral ever needs the answer it is one condition, not a new column.

### `numeral` is a filing label, not a grammatical claim

`part_of_speech` gains `numeral`, covering cardinals and ordinals alike. The grammar would not group them: it calls _prīmus_ an adjective of the 1st and 2nd declensions and _septem_ an indeclinable one ([A&G §134](https://dcc.dickinson.edu/grammar/latin/numerals)). But `part_of_speech` is what a reader sees on the card, and _numeral_ is what they are looking for. The grammar goes in `notes`, where it can be a sentence instead of an enum.

Which is why one lesson's worth of numbers produces four different rows:

| Lemma    | `part_of_speech` | `declension`                                                                      |
| -------- | ---------------- | --------------------------------------------------------------------------------- |
| _septem_ | `numeral`        | `indeclinable`                                                                    |
| _mīlle_  | `numeral`        | `indeclinable` (the plural _mīlia_ is a 3rd-decl. neuter noun — a `notes` matter) |
| _prīmus_ | `numeral`        | `1-2`                                                                             |
| _ūnus_   | `numeral`        | `1-2` (with the pronominal genitive _ūnīus_, dative _ūnī_)                        |
| _quot_   | `adjective`      | `indeclinable`                                                                    |

A numeral that declines files its terminations in `principal_parts`, as an adjective does: _ūnus, ūna, ūnum_; _trēs, tria_; _ducentī, ducentae, ducenta_. An indeclinable one files NULL.

Wiktionary gives _ūnus_ both an Adjective and a Numeral section. It is one word, so the fill files the numeral and adds the adjective's senses after its own ("alone", _ad ūnum_).

### `determiner` is not one of them

Wiktionary files _alius_, _ūllus_, _nūllus_ and _tōtus_ as **determiners**. This dictionary files them as adjectives, and `determiner` is deliberately absent from `INFLECTS`.

The label is not wrong, it is from another inventory. Wiktionary applies one part-of-speech list across every language it covers, and modern treebanks tag these words `DET` for the same reason: it is a syntactic category that earns its keep when you are comparing Latin with English. The Latin grammars do not use it. A&G [§113](https://dcc.dickinson.edu/grammar/latin/1st-and-2nd-declension-adjectives-genitive-%C4%ABus-dative-%C4%AB) files them under _1st and 2nd Declension Adjectives_ and opens "the following **nine adjectives** with their compounds have the Genitive Singular in **-īus** and the Dative in **-ī** in all genders" — an adjective heading, with the irregularity as the sentence under it. That is exactly the split this schema wants: the label is the class, the oddity is a note. `part_of_speech` is what a reader sees on the card — the same argument `numeral` makes one section up — and a reader who meets _ūllus_ in a sentence is looking up an adjective.

Three things would break if it were added:

1. **The declensions page already teaches them as adjectives.** `Adjectives.tsx` carries all nine as a footnote under _bonus, bona, bonum_: "Nine adjectives break the genitive and dative singular — _ūnus, sōlus, tōtus, nūllus, ūllus, alius, alter, uter_ and _neuter_". A `/verbum/alius` card reading "determiner" would make the dictionary disagree with its own worked example.
2. **The filing rules are written in terms of `adjective`.** `hasPrincipalParts` admits `noun | verb | adjective | numeral | pronoun`, so a determiner's lemma would be its whole filing — and `check-inflection.ts` would report _alius, alia, aliud_ as principal parts that should be NULL. The repair is to widen `hasPrincipalParts` and `hasTerminations` to admit `determiner`, at which point it is `adjective` under a second name, which is the drift the guard exists to catch.
3. **The set does not line up with anything.** What actually distinguishes these words is the **pronominal declension** — genitive singular _-īus_, dative singular _-ī_, in all three genders — and that cuts straight across the filing labels: _ūnus_ is a `numeral` here, _uter_ is a pronoun on Wiktionary, _tōtus_ an adjective. No part of speech selects the nine.

So they file as `adjective`, `1-2`, with the irregularity in `notes` — the same shape as the _ūnus_ row above:

| Lemma   | `principal_parts`    | `notes`                                                        |
| ------- | -------------------- | -------------------------------------------------------------- |
| _ūllus_ | _ūllus, ūlla, ūllum_ | pronominal genitive _ūllīus_, dative _ūllī_                    |
| _alius_ | _alius, alia, aliud_ | neuter _aliud_; _alterīus_ is used for the genitive (A&G §113) |

**What was parked.** Paradigm generation has to emit _-īus_ / _-ī_ for these words, and `notes` is prose the generator cannot read. It reads them by lemma from `PRONOMINAL_ADJECTIVES` instead, a closed list, so `declension` gained no value ([forms.md](./forms.md#decisions)). It does not belong in `part_of_speech`, for reason 3: a generator keyed on the part of speech would miss _ūnus_.

### The invariant this creates

NULL now carries exactly one meaning, and nothing in the schema enforces it. A part of speech that inflects must say **how** — with a number or with the word `indeclinable` — because a forgotten field is otherwise indistinguishable from a deliberate one.

`scripts/check-inflection.ts` is what enforces it, and the fact it needs is not in the database: _which_ of the two questions applies is a property of the part of speech, not of the row. So `INFLECTS` in `src/utils/entries/rules.ts` writes that down.

```ts
export const INFLECTS = {
	noun: "declension",
	numeral: "declension",
	verb: "conjugation",
	adverb: "neither",
	// …
} as const satisfies Record<string, "declension" | "conjugation" | "neither">;
```

Five rules fall out of that map — three from the map itself, two more from the filing:

1. the question that applies must be answered, and answered in the vocabulary above — a noun with `declension` NULL is a finding;
2. the question that does not apply must stay NULL — a noun carrying a `conjugation` is a finding too, or NULL goes straight back to meaning two things;
3. **a part of speech the map has never heard of is itself a finding.** Nobody has decided whether it inflects, so neither of its columns can be read either way.

Then the same shape again, one question further down, for the two columns that hold a word's filing rather than its inflection class:

4. a 3rd-declension adjective must say how many terminations it has, a 3rd-declension noun or adjective whether it is an i-stem, a verb with a regular conjugation how it uses the passive (a deponent: `none`), and nothing else may carry any of these answers;
5. a word whose filing is more than its lemma must hold it — a verb's four parts, a noun's genitive, an adjective's terminations — and a word whose lemma is the whole filing must leave it NULL.

The third rule is the one that earns the script. `adjective` and `pronoun` sat in the map for a long time with nothing filed under them; the day the first adjective arrived, either its declension was there or the check named the word. What cannot happen is a new word class slipping past on the reading "both columns are NULL, so presumably it does not inflect" — the script holds no opinion it was not given, and says so rather than guessing.

## `governs`: the case a word takes

A preposition is not filed until it says which case it takes: _ad_ + accusative, _cum_ + ablative. For a long time it said so in `notes` — "takes the ablative" — which nothing could filter on, nothing checked, and which had no way at all to file _in_, whose meanings split by case: _in_ + ablative is "in, on", _in_ + accusative is "into, against".

Verbs have the same fact, one level down. _noceō_ takes the dative. _pāreō_ takes the dative when it means "obey" and nothing when it means "appear". For a verb the case belongs to a **meaning**, not to the word.

So there are two columns, one on each table, and one vocabulary:

| Column            | Holds                              | Example                                           |
| ----------------- | ---------------------------------- | ------------------------------------------------- |
| `entries.governs` | every case a **preposition** takes | _in_ `accusative,ablative`; _ad_ `accusative`     |
| `senses.governs`  | the case **this meaning** takes    | _in_ "into" `accusative`; _noceō_ "harm" `dative` |

The values are the four oblique cases, `GOVERNED_CASES` in `rules.ts` — `genitive`, `dative`, `accusative`, `ablative` — stored in **one spelling**: grammar order, comma-joined, no spaces. `formatCases` writes it, `readCases` reads it, and `check-governs.ts` holds every stored value to it, the same "stored equals derived" rule `check-lemmas` holds `lemma_plain` to. One spelling is what makes "every preposition taking both" an equality. No classical preposition takes the dative, but a verb does, and one vocabulary for both is simpler than two that agree about three cases.

A card prints the set as one label, `+ acc./abl.`, and a meaning's case as a pill in front of it: _noceō_ reads "+ dat. to injure" on the search card as well as the detail page.

### A list is a choice, never a combination

`accusative,ablative` means **either**. _super_ "above, over" takes the accusative or the ablative; _meminī_ takes the genitive or the accusative. It never means both at once. A construction with two complements — _doceō_ with two accusatives, _crēdō alicui aliquid_ "to entrust something to someone", _pudet mē tuī_ — is not a case list. It goes in an example or in `notes`, and the case a learner would get wrong can be filed on its own: _crēdō_ "to entrust" is `dative`.

### Who is asked

`hasGoverns` and `senseGoverns` in `rules.ts` say it once; the form, the gate, the reducer and the guard all read them.

| Row                               | `entries.governs` | `senses.governs`                                   |
| --------------------------------- | ----------------- | -------------------------------------------------- |
| preposition, one case (_ad_)      | **required**      | NULL — the entry already says it                   |
| preposition, several cases (_in_) | **required**      | **required** on every sense, from the entry's list |
| verb, adjective                   | NULL              | **optional** — NULL means no marked case           |
| everything else                   | NULL              | NULL                                               |

Three of those need a word.

**_ad_'s senses stay NULL** for the reason `terminations` stays NULL on a `1-2` adjective: repeating the entry's one case on every sense would be a second place to say it and a first place to contradict it.

**_in_'s senses must answer, from its own list, and every case on the list needs a sense.** Which case goes with which meaning is the whole point of _in_, so a sense with no answer is a finding. A sense claiming a case the entry does not list is one too. And an entry claiming a case no sense takes is a third, because the card would print "+ acc./abl." above a list with no accusative in it. That last rule is also what keeps the two columns from drifting: for a multi-case preposition, `entries.governs` is exactly the cases its senses take, and the gate and the guard both check it. It is stored anyway because it is what the card prints and what a query filters on — store what you query by — and it is the only answer a one-case preposition has.

**A verb's NULL is the `usage` kind of NULL, not the `declension` kind.** It marks the exception. Most senses take no marked case — an ordinary accusative object, or none — so NULL is the usual answer and means "nothing to mark", the way an empty usage label does. Requiring an answer would need a `none` value on every sense of every verb. The price is stated rather than hidden: **`check-governs.ts` cannot catch a verb that should have been marked with a dative and was not.** That is the editor's, like a forgotten usage label.

Verbs get no entry-level column. The case belongs to a meaning (_pāreō_), "every verb taking the dative" is an `EXISTS` over senses, and an entry copy would be derivable with nothing to police it.

Adjectives are asked what verbs are asked: _dignus_ "worthy of" + ablative, _similis_ + genitive or dative.

### Words that are also adverbs

_ante_, _post_, _circum_, _super_, _clam_, _contrā_ are prepositions and adverbs both. This dictionary files the preposition, and the adverbial use goes in `notes`. A preposition's senses are its prepositional meanings; that is what lets every one of _super_'s say which case it takes. _cum_ the conjunction is different: a true homograph, numbered by the [`homonym` column](#unique-on-lemma-homonym).

### What is deliberately not here

Constructions that are not cases — `+ infinitive`, _ut_ + subjunctive, accusative and infinitive. They are prose, and stay in `notes` and examples.

## `senses`

One row per genuinely distinct meaning, one-to-many from `entries`. Shipped in migrations `0001`–`0003`.

| Column       | Required | Notes                                                                                         |
| ------------ | -------- | --------------------------------------------------------------------------------------------- |
| `id`         | yes      | surrogate key                                                                                 |
| `entry_id`   | yes      | FK → `entries.id`, `ON DELETE CASCADE`                                                        |
| `rank`       | yes      | 1 is the core meaning; the rest follow in dictionary order                                    |
| `meaning_en` | yes      | the comma-separated glosses of this _one_ sense                                               |
| `usage`      | no       | `medical`, `military`, `poetic`, … — a label on this sense only                               |
| `governs`    | no       | the case this sense takes — _noceō_ `dative`; see `[governs](#governs-the-case-a-word-takes)` |
| `example_la` | no       | a quotation showing the sense                                                                 |
| `example_en` | no       | its translation                                                                               |

Unique on **(`entry_id`, `rank`)**: one word cannot have two sense number 2s. That single index is the curation guard.

**Commas within a sense, rows between senses.** _rīdeō_ "to laugh, smile" is one meaning with two English words for it — a gloss, and it stays one string. _auxilium_ "help, aid, assistance" and "remedy, antidote" are two jobs the same word does, and the second one wants the label `medical` hung off it. A comma has nowhere to put that label. The dividing question is not "how many English words?" but "would I ever want to say something about one of these and not the other?" A sense is a unit of meaning. A gloss is a short label that points at one.

Two invariants the schema cannot express:

- every entry has at least one sense — a word with no meaning is not an entry;
- ranks run 1..n with no gaps, because rank 1 _is_ the headline meaning and the UI reads `senses[0]` on the strength of that promise.

UNIQUE `(entry_id, rank)` stops duplicates and says nothing about either. `scripts/check-senses.ts` does, reading entries and senses together in the [one query](#reading-it-back-is-one-query-not-eleven) the app already uses, then sorting each entry's ranks and comparing them with `1..n`.

It guards a third thing the column type lets through: `meaning_en` is `NOT NULL`, and `NOT NULL` accepts the empty string. A blank gloss is the same absent meaning wearing a different hat, so it is reported alongside the entries that have no senses at all.

### Relations vs. foreign keys

Two different objects, and one does not imply the other. `.references(() => entries.id, { onDelete: "cascade" })` writes a `FOREIGN KEY` clause into the SQL — the database's rule, enforced by SQLite. `relations()` writes nothing to the database at all; it is a TypeScript description that unlocks `db.query`. Both are needed, plus `{ schema }` handed to `drizzle()` — see [db.md](./db.md).

The cascade only fires when `PRAGMA foreign_keys` is on, which is per-connection and off in a stock SQLite build. `createClient()` pins it. That is why the `sqlite3` CLI can make a cascade look broken while the app's cascade works fine.

### Reading it back is one query, not eleven

`with: { senses: … }` compiles to a correlated subquery that SQLite aggregates into JSON before it reaches Node — not a join, not an N+1. The shape matters: a join returns one row per _sense_, so `limit 10` would cut a word in half and ten result rows could be four words. The subquery keeps one row per entry, which is what `MAX_RESULTS` was always counting.

## `proverbs`

A table of their own because a proverb is a sentence, not a word: it has no part of speech, no filing and no rank.

| Column           | Required | Notes                                                                          |
| ---------------- | -------- | ------------------------------------------------------------------------------ |
| `id`             | yes      | surrogate key                                                                  |
| `text_la`        | yes      | display text, macrons kept; **unique**                                         |
| `text_plain`     | yes      | `normalizeLemma(text_la)`, the search key; same rule as `lemma_plain`          |
| `translation_en` | yes      | what it says: "Make haste slowly."                                             |
| `meaning_en`     | no       | what it means, when that differs: "More haste, less speed."                    |
| `author`         | yes      | "Horace", or `anonymous` for a saying with no author to name                   |
| `source`         | no       | the locus: "Odes 1.11.8"                                                       |
| `notes`          | no       | free text                                                                      |
| `created_at`     | yes      | unix seconds via `nowSeconds`; NOT NULL because no proverb predates the column |

**`anonymous` is a value, not a NULL**, for the reason `[indeclinable](#the-inflection-vocabulary)` is one. An empty `author` could mean "proverbial, nobody to name" or "nobody looked it up". So the column is NOT NULL, and "no author" is answered with `ANONYMOUS` from `src/utils/proverbs/rules.ts`.

No link to `entries` yet. Showing "proverbs using this word" on a word's page would take a join table filled in by hand. _iacta_ files under _iaciō_, and no string match finds that.

## `difficult_words`

The admin's own study list: words they find hard to remember. One row per marked word, `entry_id` as primary key (FK → `entries.id`, `ON DELETE CASCADE`), plus `created_at`.

A table rather than a column on `entries`, because it is private. No public read joins it, so no public read can leak it. Only `getIsDifficult`, `setDifficult` (`src/server/difficult.ts`) and `listDifficultEntries` (`src/server/wordlist.ts`) touch it, and all three carry `authMiddleware`. Marked from the detail page (*Difficile*), listed on `/practice/word-list?difficult=true`.

## `accepted_disagreements`

LiLa disagreements the admin has marked fine as filed, for [the health page](./health.md#fine-as-filed). Primary key `(entry_id, field)`, `entry_id` FK → `entries.id` with `ON DELETE CASCADE`. `field` is `class`, `gender` or `passive`. `ours` and `theirs` hold both values as they stood, so a row stops applying as soon as either changes. `created_at` as elsewhere.

## Later

Inflected forms are not rows. When they arrive, they hang off a lemma — they do not replace it.

The same pattern governs meanings — `senses` did exactly this, and is [done](#senses). So are the two guard scripts, now in [the check chain](#the-check-chain). Next up, roughly in order:

1. **Admin panel + auth** (leaning toward a single admin password/session — no user accounts), replacing Drizzle Studio as the editing tool.
2. **Railway deploy**, SQLite file on a mounted volume (`DB_FILE_NAME` already supports this). _When_ migrations run was the open question here; the answer is by hand, before the code ([migrations.md](./migrations.md)). The guards add a second one: six of the nine read the database, so anything running `npm run check` has to migrate before it can open the gate.

Parked: synonym cross-references between entries, spaced-repetition quiz mode as a separate private layer. Prepositions and the case they govern are [done](#governs-the-case-a-word-takes).

## Operations

The database is a SQLite file at `src/db/dictionarium.db` (override with `DB_FILE_NAME`); connection details in [db.md](./db.md). Schema: `src/db/schema.ts`. Browse: `npm run db:studio`.

### The check chain

`npm run check` is the gate. It runs the nine guards, then Biome:

| Guard                 | Alone                      | What it holds                                                                                                                    |
| --------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `check-macrons.ts`    | `npm run check:macrons`    | Latin text is precomposed Latin, never a combining mark or a lookalike — [a11y.md](./a11y.md)                                    |
| `check-lemmas.ts`     | `npm run check:lemmas`     | every `lemma_plain` still equals `normalizeLemma(lemma)` — [search.md](./search.md)                                              |
| `check-homonyms.ts`   | `npm run check:homonyms`   | the homonyms of a lemma run 1..n — [above](#unique-on-lemma-homonym)                                                             |
| `check-senses.ts`     | `npm run check:senses`     | every entry has senses, and their ranks run 1..n — [above](#senses)                                                              |
| `check-inflection.ts` | `npm run check:inflection` | NULL in `declension` / `conjugation` / `terminations` / `stem_class` / `passive` / `principal_parts` means one thing — [above](#the-invariant-this-creates) |
| `check-governs.ts`    | `npm run check:governs`    | a preposition says which case it takes, and its senses agree with it — [above](#governs-the-case-a-word-takes)                   |
| `check-conjugations.ts` | `npm run check:conjugations` | every regular form on `/grammar/conjugations` is its stem plus the endings sheet — [conjugations.md](./conjugations.md#macron-verification) |
| `check-pronouns.ts`   | `npm run check:pronouns`   | every patterned form on `/grammar/pronouns` is its stem plus the endings sheet — [pronouns.md](./pronouns.md)                    |
| `check-forms.ts`      | `npm run check:forms`      | the forms generator reproduces the grammar pages cell for cell, and every filed entry's forms start with a key it is found by — [forms.md](./forms.md#checks) |

Each names the rows it objects to, and exits non-zero:

```sh
soror (noun): declension is NULL — this word inflects, so say how (1 | 2 | 3 | 4 | 5 | indeclinable)
uxor (noun): conjugation is "2" — this part of speech does not conjugate, so it must be NULL
in (preposition): governs the accusative, but no sense takes it
māter: ranks are [1, 3, 4, 5, 6] — must run 1..5 with no gaps
deus: no senses — a word with no meaning is not an entry
```

The database rules themselves are pure functions in `src/utils/health/checks.ts`, which [`/admin/health`](./health.md) also runs against the live database.

### Migrations, not push

The schema is applied by a migration chain in `drizzle/`, generated from `schema.ts`:

```sh
npm run db:generate   # diff schema.ts against the last snapshot → drizzle/NNNN_*.sql
npm run db:migrate    # apply what has not been applied
```

Production runs the same chain with `scripts/migrate.mjs`, by hand, in a deploy of its own before the code: [migrations.md](./migrations.md).

`push` is not a beginner's tool that got outgrown — the Drizzle docs are explicit that teams run it in production. It was dropped because of what it _takes as input_: it reads the TypeScript schema, compares it with the live database, and applies the difference. Every input to that is a **shape**. Nowhere in it is there a place to say "and the contents of this column must end up over there". Asked to add `senses` and drop `meaning_en` in one go, push would do both, and the words would be gone.

**Expand → backfill → contract.** The move off `meaning_en` was three migrations rather than one edit, and only the middle one is about data:

| Step     | Migration                                                      | Safe against a running app?            |
| -------- | -------------------------------------------------------------- | -------------------------------------- |
| Expand   | `0001_add_senses` — add the new shape, leave the old one alone | yes — old code does not know it exists |
| Backfill | `0002_backfill_senses` — copy the data across                  | yes — nothing reads the new table yet  |
| Contract | `0003_drop_entries_meaning`                                    | only after the new code is deployed    |

The reason to keep them apart is the moment _between_ them. On a laptop that moment lasts a second; on Railway, with a server holding the file open, old code asking for a dropped `meaning_en` does not degrade, it 500s.

**A migration must never guess.** The backfill is hand-written SQL (`db:generate --custom`) and it is deliberately dumb:

```sql
INSERT INTO senses (entry_id, rank, meaning_en)
SELECT id, 1, meaning_en FROM entries;
```

Splitting `meaning_en` on commas is four characters away and it is the wrong thing to do — it would turn _rīdeō_ "to laugh, smile" into two senses of a word that has one, silently, across every row, with nothing to diff against. The comma is a judgement, not a delimiter. Splitting is editorial work, and it happens at the editor's desk one word at a time, where the word is visible while the decision is made.

**`0000_baseline`.** The chain starts by describing the database that `push` had already built: generate the baseline, delete the `.db`, replay from zero. That trick worked only while every word also lived in code. **It expired the day the admin panel shipped**, when the `.db` became the only copy of anything hand-entered. Which is the reason for adopting migrations one lesson before needing them.

### Backups

Under WAL a committed write lives in the `-wal` sidecar until a checkpoint folds it in, so use `VACUUM INTO` for backups:

```sh
sqlite3 src/db/dictionarium.db "VACUUM INTO 'src/db/dictionarium.db.bak'"
```

`VACUUM INTO` reads through a real transaction, so it sees the WAL and writes one consistent file. Corollary: the database is three files, so deleting it is `rm src/db/dictionarium.db*`.
