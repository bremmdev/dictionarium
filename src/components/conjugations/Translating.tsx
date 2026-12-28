import tenseTimeline from "#/assets/tense-timeline.svg";
import { Accordion, AccordionItem } from "#/components/Accordion";
import { Heading } from "#/components/Heading";
import { GrammarSection } from "#/components/GrammarSection";
import { LatinWord } from "#/components/LatinWord";
import { Table } from "#/components/Table";
import { TenseLabel } from "./Labels";
import { TERMS } from "#/components/ui-language/terms";

// Checked against Allen & Greenough §§ 160–161, 205, 449 b, 465–466, 470–473,
// 477–478, 543 and Gildersleeve & Lodge §§ 227, 235–241, 244, 561.

const COLUMNS = [
	{ key: "tense", label: TERMS.tense },
	{ key: "latin", label: TERMS.latin },
	{ key: "english", label: TERMS.english },
	{ key: "when", label: "When" },
];

const ROWS = [
	{
		id: "present",
		cells: {
			tense: <TenseLabel tense="present" />,
			latin: <LatinWord>salūtō</LatinWord>,
			english: "I greet, I am greeting, I do greet",
			when: "now, as a habit, or always",
		},
	},
	{
		id: "imperfect-progressive",
		cells: {
			tense: <TenseLabel tense="imperfect" />,
			latin: <LatinWord>salūtābam</LatinWord>,
			english: "I was greeting",
			when: "going on at some time in the past — a scene, not an event",
		},
	},
	{
		id: "imperfect-habitual",
		cells: {
			tense: <TenseLabel tense="imperfect" />,
			latin: <LatinWord>salūtābam</LatinWord>,
			english: "I used to greet, I kept greeting",
			when: "again and again in the past, as a habit",
		},
	},
	{
		id: "imperfect-conative",
		cells: {
			tense: <TenseLabel tense="imperfect" />,
			latin: <LatinWord>salūtābam</LatinWord>,
			english: "I tried to greet, I began to greet",
			when: "started or attempted, but not carried through",
		},
	},
	{
		id: "future",
		cells: {
			tense: <TenseLabel tense="future" />,
			latin: <LatinWord>salūtābō</LatinWord>,
			english: "I will greet, I shall greet",
			when: "at some time still to come",
		},
	},
	{
		id: "perfect-pure",
		cells: {
			tense: <TenseLabel tense="perfect" />,
			latin: <LatinWord>salūtāvī</LatinWord>,
			english: "I have greeted",
			when: "done, seen from the present — the present perfect",
		},
	},
	{
		id: "perfect-historical",
		cells: {
			tense: <TenseLabel tense="perfect" />,
			latin: <LatinWord>salūtāvī</LatinWord>,
			english: "I greeted",
			when: "one event in the past, as in a story — the historical perfect",
		},
	},
	{
		id: "pluperfect",
		cells: {
			tense: <TenseLabel tense="pluperfect" />,
			latin: <LatinWord>salūtāveram</LatinWord>,
			english: "I had greeted",
			when: "done before some other moment in the past — the past of the past",
		},
	},
	{
		id: "future-perfect",
		cells: {
			tense: <TenseLabel tense="futurePerfect" />,
			latin: <LatinWord>salūtāverō</LatinWord>,
			english: "I will have greeted",
			when: "done before some moment still to come — the past of the future",
		},
	},
];

export function Translating() {
	return (
		<GrammarSection id="translating" title="Translating the tenses">
			<p>
				A Latin tense covers more ground than an English one, so one form can
				need two or three translations. English splits the present into{" "}
				<em>I greet</em> and <em>I am greeting</em>; Latin has{" "}
				<LatinWord>salūtō</LatinWord> for both. The past is cut the other way:
				English <em>I greeted</em> can be the imperfect or the perfect, and
				Latin makes you choose between what went on and what was done.
			</p>
			{/* Scrolls like a table on a phone, so the labels stay readable. */}
			<div className="max-w-wide overflow-x-auto">
				<img
					src={tenseTimeline}
					alt="A timeline from past to future. The pluperfect lies furthest back. The imperfect covers a stretch of the past, and the perfect is a single point inside it. The present sits on now. The future lies furthest ahead, and the future perfect lies between now and the future."
					className="w-full min-w-160"
				/>
			</div>
			<Table
				caption="One Latin form, several English ones."
				columns={COLUMNS}
				rows={ROWS}
				className="max-w-wide"
			/>
			<Heading variant="h3" as="h3">
				When the table is not enough
			</Heading>
			<p>
				Context often matters for the correct tense. The notes below cover
				common scenarios.
			</p>
			<Accordion className="text-base text-ink-600 leading-relaxed">
				<AccordionItem title="The imperfect describes, the perfect reports">
					<p>
						Cicero has both in one line about Socrates:{" "}
						<LatinWord>ita cēnsēbat itaque disseruit</LatinWord>,{" "}
						<em>that was what he thought</em>, as a settled view,{" "}
						<em>and that is what he said</em>, on the one occasion. Where the
						context already makes a scene of it, a plain <em>he thought</em> is
						often the better English for an imperfect.
					</p>
				</AccordionItem>
				<AccordionItem title="The two perfects are one form">
					<p>
						Only the context decides. In a story, one event after another, it is
						the simple past: <LatinWord>vēnī, vīdī, vīcī</LatinWord>,{" "}
						<em>I came, I saw, I conquered</em>. When it speaks from the present
						about something now finished, it is the perfect with <em>have</em>:
						Cicero's <LatinWord>vīximus</LatinWord>, <em>we have lived</em> —
						our life is over.
					</p>
				</AccordionItem>
				<AccordionItem title="The present can need an English perfect">
					<p>
						This happens when something began in the past and is still going on:{" "}
						<LatinWord>patimur multōs iam annōs</LatinWord>,{" "}
						<em>we have been suffering for many years now</em>. Latin says the
						suffering continues; a Latin perfect would mean it had stopped.
					</p>
				</AccordionItem>
				<AccordionItem title="The imperfect can need an English pluperfect">
					<p>
						It works the same way, one step further back:{" "}
						<LatinWord>iam dūdum flēbam</LatinWord>,{" "}
						<em>I had been weeping for a long time</em>. The weeping had begun
						earlier and was still going on at the moment the story has reached.
					</p>
				</AccordionItem>
				<AccordionItem title="The pluperfect is the perfect of the imperfect">
					<p>
						It is something already done at a moment in the past, and English{" "}
						<em>had</em> matches it:{" "}
						<LatinWord>puer, quem rēx lēgerat, dīxit “ēheu”</LatinWord>,{" "}
						<em>the boy whom the king had chosen said “alas”</em>. The choosing
						came before the speaking. The name says as much:{" "}
						<LatinWord>plūs quam perfectus</LatinWord>,{" "}
						<em>more than completed</em>, finished even before a moment that is
						itself already past.
					</p>
				</AccordionItem>
				<AccordionItem title="An English pluperfect is often a Latin perfect">
					<p>
						In a <em>when</em> clause with <LatinWord>postquam</LatinWord>,{" "}
						<LatinWord>ubi</LatinWord>, <LatinWord>ut</LatinWord> or{" "}
						<LatinWord>simul ac</LatinWord>, Latin puts the earlier event in the
						perfect:{" "}
						<LatinWord>postquam Caesar pervēnit, obsidēs poposcit</LatinWord>,{" "}
						<em>when Caesar had arrived, he demanded hostages</em>. The step
						back is English's, not Latin's, and <em>arrived</em> would do as
						well.
					</p>
				</AccordionItem>
				<AccordionItem title="Some pluperfects are a plain English past">
					<p>
						A few verbs use the perfect for a present state:{" "}
						<LatinWord>ōdī</LatinWord>, <em>I hate</em>,{" "}
						<LatinWord>meminī</LatinWord>, <em>I remember</em>,{" "}
						<LatinWord>nōvī</LatinWord>, <em>I know</em> (literally{" "}
						<em>I have learned</em>). Their pluperfect is a simple past:{" "}
						<LatinWord>ōderam</LatinWord>, <em>I hated</em>,{" "}
						<LatinWord>nōveram</LatinWord>, <em>I knew</em> — not{" "}
						<em>I had hated</em>, <em>I had known</em>.
					</p>
				</AccordionItem>
				<AccordionItem title="Latin is stricter about the future than English">
					<p>
						When an <em>if</em> or <em>when</em> clause looks ahead, Latin puts
						it in the future as well, where English is content with a present:{" "}
						<LatinWord>sānābimur sī volēmus</LatinWord>,{" "}
						<em>we shall be healed if we wish</em> — literally{" "}
						<em>if we shall wish</em>, since the wishing is still to come. A
						present is found there too, but the future is the rule.
					</p>
				</AccordionItem>
				<AccordionItem title="The future can give an order">
					<p>
						So can English <em>you will</em>:{" "}
						<LatinWord>sī quid acciderit novī, faciēs ut sciam</LatinWord>,{" "}
						<em>you will let me know if anything new happens</em>.
					</p>
				</AccordionItem>
				<AccordionItem title="The future perfect is the perfect of the future">
					<p>
						Just as the pluperfect is the perfect of the past, it is something
						already done by a moment still to come. Its Latin name says as much,{" "}
						<LatinWord>futūrum exāctum</LatinWord>,{" "}
						<em>the future completed</em>. English <em>will have</em> matches it
						when the moment is spelled out:{" "}
						<LatinWord>crās hōc tempore epistulam scrīpserō</LatinWord>,{" "}
						<em>by this time tomorrow I will have written the letter</em>.
					</p>
				</AccordionItem>
				<AccordionItem title="Some future perfects are a plain English future">
					<p>
						The verbs whose perfect is a present state make their future from
						the perfect stem as well: <LatinWord>meminerō</LatinWord>,{" "}
						<em>I will remember</em>, <LatinWord>ōderō</LatinWord>,{" "}
						<em>I will hate</em>, <LatinWord>nōverō</LatinWord>,{" "}
						<em>I will know</em>.
					</p>
				</AccordionItem>
			</Accordion>
			<p className="text-ink-600 text-sm leading-relaxed">
				After Allen and Greenough, <cite>New Latin Grammar</cite>, §§ 160–161,
				205, 449 b, 465–466, 470–473, 477–478 and 543, and Gildersleeve and
				Lodge, <cite>Latin Grammar</cite>, §§ 227, 235–241, 244 and 561.
			</p>
		</GrammarSection>
	);
}
