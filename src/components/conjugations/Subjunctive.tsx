import { Accordion, AccordionItem } from "#/components/Accordion";
import { Heading } from "#/components/Heading";
import { GrammarSection } from "#/components/GrammarSection";
import { LatinWord } from "#/components/LatinWord";
import { Table } from "#/components/Table";
import {
	CONJUGATION_GROUPS,
	type RegularConjugation,
} from "./Conjugations.utils";
import { UiLabel } from "#/components/ui-language/UiLabel";
import { TERMS, ORDINAL_LABELS } from "#/components/ui-language/terms";

// Checked against Allen & Greenough §§ 154, 157, 439, 441–447, 483–484,
// 515–517, 531, 533, 537–538, 545–547, 549 and 574.

const MOOD_COLUMNS = [
	{ key: "mood", label: TERMS.mood },
	{ key: "use", label: "Used for" },
	{ key: "example", label: TERMS.example },
];

const MOOD_ROWS = [
	{
		id: "indicative",
		la: "indicātīvus",
		en: "indicative",
		use: "statements and questions: what is, was or will be",
		example: "salūtat",
		english: "he greets",
	},
	{
		id: "imperative",
		la: "imperātīvus",
		en: "imperative",
		use: "orders",
		example: "salūtā",
		english: "greet!",
	},
	{
		id: "subjunctive",
		la: "coniūnctīvus",
		en: "subjunctive",
		use: "what is wanted, wondered or only possible, and most clauses that hang on another verb",
		example: "salūtet",
		english: "let him greet",
	},
].map(({ id, la, en, use, example, english }) => ({
	id,
	cells: {
		mood: (
			<>
				<LatinWord>{la}</LatinWord> <span className="text-ink-600">({en})</span>
			</>
		),
		use,
		example: (
			<>
				<LatinWord>{example}</LatinWord>, <em>{english}</em>
			</>
		),
	},
}));

/** The vowel of each group's present subjunctive, and its letters in "we fear a liar". */
const VOWELS: Record<
	RegularConjugation,
	{ label: string; vowel: string; word: [string, string, string] }
> = {
	"1": { label: "1st", vowel: "e", word: ["w", "e", ""] },
	"2": { label: "2nd", vowel: "ea", word: ["f", "ea", "r"] },
	"3": { label: "3rd", vowel: "a", word: ["", "a", ""] },
	"4": { label: "4th", vowel: "ia", word: ["l", "ia", "r"] },
	"3io": { label: "Mixed", vowel: "ia", word: ["l", "ia", "r"] },
};

const VOWEL_COLUMNS = [
	{ key: "conjugation", label: TERMS.conjugation },
	{ key: "indicative", label: { la: "Indicātīvus", en: "Indicative" } },
	{ key: "subjunctive", label: { la: "Coniūnctīvus", en: "Subjunctive" } },
	{ key: "vowel", label: { la: "Vōcālis", en: "Vowel" } },
	{ key: "word", label: "Mnemonic" },
];

// Read off the paradigms, so this table cannot disagree with them.
const VOWEL_ROWS = CONJUGATION_GROUPS.map(({ conjugation, verbs }) => {
	const [verb] = verbs;
	const { label, vowel, word } = VOWELS[conjugation];
	const [before, marked, after] = word;
	return {
		id: conjugation,
		cells: {
			conjugation: ORDINAL_LABELS[label],
			indicative: (
				<LatinWord>{verb.indicative.active?.present?.["3sg"].form}</LatinWord>
			),
			subjunctive: (
				<LatinWord>{verb.subjunctive?.active?.present?.["3sg"].form}</LatinWord>
			),
			vowel: <LatinWord>{vowel}</LatinWord>,
			word: (
				<>
					{before}
					<strong className="font-semibold text-accent">{marked}</strong>
					{after}
				</>
			),
		},
	};
});

function Example({ la, en, tense }: { la: string; en: string; tense: string }) {
	return (
		<>
			<LatinWord>{la}</LatinWord>
			<span className="block text-ink-600">
				<em>{en}</em>
			</span>
			<span className="block text-ink-600 text-sm">{tense}</span>
		</>
	);
}

const SEQUENCE_COLUMNS = [
	{ key: "main", label: "Main verb" },
	{ key: "same", label: "Same time" },
	{ key: "before", label: "Earlier" },
];

const SEQUENCE_ROWS = [
	{
		id: "primary",
		cells: {
			main: "Present or future",
			same: (
				<Example
					la="sciō quid faciās"
					en="I know what you are doing"
					tense="present subjunctive"
				/>
			),
			before: (
				<Example
					la="sciō quid fēcerīs"
					en="I know what you have done"
					tense="perfect subjunctive"
				/>
			),
		},
	},
	{
		id: "secondary",
		cells: {
			main: "Past",
			same: (
				<Example
					la="sciēbam quid facerēs"
					en="I knew what you were doing"
					tense="imperfect subjunctive"
				/>
			),
			before: (
				<Example
					la="sciēbam quid fēcissēs"
					en="I knew what you had done"
					tense="pluperfect subjunctive"
				/>
			),
		},
	},
];

export function Subjunctive() {
	return (
		<GrammarSection
			id="subjunctive"
			title={<UiLabel la="Coniūnctīvus" en="The subjunctive" gloss={null} />}
		>
			<p>
				A Latin verb has three moods that take personal endings. The indicative
				states things and asks about them, the imperative gives orders, and the
				subjunctive covers almost everything else.
			</p>
			<Table
				caption={
					<>
						The three moods of <span lang="la">salūtō</span>.
					</>
				}
				columns={MOOD_COLUMNS}
				rows={MOOD_ROWS}
				className="max-w-wide"
			/>
			<p>
				The subjunctive is often called the mood of the unreal, but that is only
				part of it. It is often translated by a plain English indicative: a
				result clause states a fact, and a reported question asks about one. The
				Latin name is a better guide. <LatinWord>coniūnctīvus</LatinWord> comes
				from <LatinWord>coniungō</LatinWord>, <em>to join</em>, and most
				subjunctives stand in a clause joined to another verb. Its uses fall
				into a handful of types, each with its own signal word or position.
			</p>

			<Heading variant="h3" as="h3">
				Spotting the subjunctive
			</Heading>
			<p>
				The present subjunctive swaps the vowel before the ending. Read the new
				vowels down the groups and they spell <em>we fear a liar</em>. The first
				conjugation is the only one without an <LatinWord>a</LatinWord>.
			</p>
			<Table
				caption="The third person singular of each example verb, indicative against subjunctive."
				columns={VOWEL_COLUMNS}
				rows={VOWEL_ROWS}
				nowrap
			/>
			<p>
				The imperfect is the present infinitive with the endings on it:{" "}
				<LatinWord>salūtāre</LatinWord>, <LatinWord>salūtārem</LatinWord>. The
				perfect is the perfect stem with <LatinWord>-erim</LatinWord>:{" "}
				<LatinWord>salūtāverim</LatinWord>. The pluperfect is the perfect
				infinitive with the endings on it: <LatinWord>salūtāvisse</LatinWord>,{" "}
				<LatinWord>salūtāvissem</LatinWord>.
			</p>

			<Heading variant="h3" as="h3">
				On its own
			</Heading>
			<Accordion>
				<AccordionItem title="Let us, let them">
					<p>
						The imperative mostly speaks to <em>you</em>. For <em>let us</em>{" "}
						and <em>let them</em> Latin uses the present subjunctive, called
						hortatory or jussive: <LatinWord>eāmus</LatinWord>,{" "}
						<em>let us go</em>.
					</p>
				</AccordionItem>
				<AccordionItem
					title={
						<>
							Wishes, often with <LatinWord>utinam</LatinWord>
						</>
					}
				>
					<p>
						The present wishes for something that may still happen:{" "}
						<LatinWord>valeant cīvēs meī; sint incolumēs</LatinWord>,{" "}
						<em>farewell to my fellow citizens; may they be safe from harm</em>.
						With <LatinWord>utinam</LatinWord>, the imperfect wishes for what is
						not so now and the pluperfect for what was not so:{" "}
						<LatinWord>utinam Clōdius vīveret</LatinWord>,{" "}
						<em>would that Clodius were alive</em>;{" "}
						<LatinWord>utinam mē mortuum vīdissēs</LatinWord>,{" "}
						<em>would you had seen me dead</em>.
					</p>
				</AccordionItem>
				<AccordionItem title="Questions to yourself">
					<p>
						The deliberative subjunctive asks what to do:{" "}
						<LatinWord>quid agam, iūdicēs? quō mē vertam?</LatinWord>,{" "}
						<em>what am I to do, judges? Which way shall I turn?</em> In the
						past it becomes <LatinWord>quid facerem?</LatinWord>,{" "}
						<em>what was I to do?</em>.
					</p>
				</AccordionItem>
				<AccordionItem title="Might, would, could">
					<p>
						The potential subjunctive puts something forward as only possible:{" "}
						<LatinWord>aliquis dīcat</LatinWord>, <em>somebody may say</em>. It
						is narrower than the English. It is mostly found in polite first
						persons like <LatinWord>velim</LatinWord>, <em>I should like</em>,
						and in a general <em>you</em>:{" "}
						<LatinWord>crēderēs victōs</LatinWord>,{" "}
						<em>you would have thought them beaten</em>.
					</p>
				</AccordionItem>
			</Accordion>

			<Heading variant="h3" as="h3">
				In a joined clause
			</Heading>
			<Accordion>
				<AccordionItem
					title={
						<>
							Purpose, with <LatinWord>ut</LatinWord> or{" "}
							<LatinWord>nē</LatinWord>
						</>
					}
				>
					<p>
						Latin prose never uses a plain infinitive for a purpose:{" "}
						<LatinWord>veniō ut tē salūtem</LatinWord>,{" "}
						<em>I come to greet you</em>, literally{" "}
						<em>so that I may greet you</em>;{" "}
						<LatinWord>fugiō nē mē capiant</LatinWord>,{" "}
						<em>I run away so that they don't catch me</em>. The clause says
						what was aimed at, not what came of it.
					</p>
				</AccordionItem>
				<AccordionItem
					title={
						<>
							Result, with <LatinWord>ut</LatinWord> or{" "}
							<LatinWord>ut nōn</LatinWord>
						</>
					}
				>
					<p>
						It usually follows <LatinWord>tam</LatinWord>,{" "}
						<LatinWord>ita</LatinWord>, <LatinWord>tantus</LatinWord> or{" "}
						<LatinWord>adeō</LatinWord>:{" "}
						<LatinWord>tam clārē clāmat ut omnēs eum audiant</LatinWord>,{" "}
						<em>he shouts so loudly that everyone hears him</em>. Here the
						subjunctive states a fact.
					</p>
				</AccordionItem>
				<AccordionItem title="Reported questions">
					<p>
						A question that is reported rather than asked always takes the
						subjunctive: <LatinWord>rogat mē quid sentiam</LatinWord>,{" "}
						<em>he asks me what I think</em>. Asked straight out, it is{" "}
						<LatinWord>quid sentīs?</LatinWord>, in the indicative.
					</p>
				</AccordionItem>
				<AccordionItem
					title={
						<>
							<LatinWord>cum</LatinWord>: when, since, although
						</>
					}
				>
					<p>
						In a story, <LatinWord>cum</LatinWord> with the imperfect or
						pluperfect subjunctive sets the scene:{" "}
						<LatinWord>cum in forō essem, amīcum salūtāvī</LatinWord>,{" "}
						<em>when I was in the forum, I greeted a friend</em>. Meaning{" "}
						<em>since</em> or <em>although</em>, it takes the subjunctive in any
						tense: <LatinWord>cum fessus sīs, domī manē</LatinWord>,{" "}
						<em>since you are tired, stay at home</em>;{" "}
						<LatinWord>cum dīves sit, nōn est laetus</LatinWord>,{" "}
						<em>although he is rich, he is not happy</em>. A plain <em>when</em>{" "}
						in the present or future is indicative:{" "}
						<LatinWord>cum Rōmae sum, amīcōs salūtō</LatinWord>,{" "}
						<em>when I'm in Rome, I greet my friends</em>.
					</p>
				</AccordionItem>
				<AccordionItem
					title={
						<>
							Conditions, with <LatinWord>sī</LatinWord> or{" "}
							<LatinWord>nisi</LatinWord>
						</>
					}
				>
					<p>
						An <em>if</em> that the speaker treats as real is indicative:{" "}
						<LatinWord>sī tū exercitusque valētis, bene est</LatinWord>,{" "}
						<em>if you and the army are well, it is well</em>. The subjunctive
						is for the rest, and its tense says how far from real: the present
						for a future only imagined, <LatinWord>sī moneam, audiat</LatinWord>
						, <em>if I should warn, he would hear</em>; the imperfect for what
						is not true now,{" "}
						<LatinWord>sī vīveret, verba eius audīrētis</LatinWord>,{" "}
						<em>if he were alive, you would hear his words</em>; the pluperfect
						for what did not happen,{" "}
						<LatinWord>nisi tū āmīsissēs, numquam recēpissem</LatinWord>,{" "}
						<em>if you had not lost it, I should never have recovered it</em>.
					</p>
				</AccordionItem>
			</Accordion>

			<Heading variant="h3" as="h3">
				Which tense
			</Heading>
			<p>
				In a joined clause the subjunctive's tense does not give the time by
				itself. It follows the main verb: a present or future main verb takes
				the present or perfect subjunctive, a past one the imperfect or
				pluperfect. Within that pair, the choice is whether the joined action
				happens at the same time as the main verb or before it.
			</p>
			<Table
				caption="The sequence of tenses, in a reported question."
				columns={SEQUENCE_COLUMNS}
				rows={SEQUENCE_ROWS}
			/>
			<div className="space-y-3 text-base text-ink-600 leading-relaxed">
				<p>
					<em>Same time</em> also covers what is still ahead when the clause
					looks forward, as a purpose does:{" "}
					<LatinWord>scrībit ut nōs moneat</LatinWord>,{" "}
					<em>he writes to warn us</em>;{" "}
					<LatinWord>scrīpsit ut nōs monēret</LatinWord>,{" "}
					<em>he wrote to warn us</em>. The perfect subjunctive{" "}
					<LatinWord>fēcerīs</LatinWord> has a long <LatinWord>ī</LatinWord>,
					against the future perfect <LatinWord>fēceris</LatinWord>.
				</p>
				<p className="text-sm">
					After Allen and Greenough, <cite>New Latin Grammar</cite>, §§ 154,
					157, 439, 441–447, 483–484, 515–517, 531, 533, 537–538, 545–547, 549
					and 574.
				</p>
			</div>
		</GrammarSection>
	);
}
