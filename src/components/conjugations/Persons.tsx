import { GrammarSection } from "#/components/GrammarSection";
import { LatinWord } from "#/components/LatinWord";
import { Table } from "#/components/Table";
import { PERSONAL_ENDINGS, PERSONS } from "./Conjugations.utils";
import { PersonLabel } from "./Labels";
import { UiLabel } from "#/components/ui-language/UiLabel";
import { TERMS } from "#/components/ui-language/terms";

const COLUMNS = [
	{ key: "person", label: TERMS.person },
	{ key: "ending", label: TERMS.active },
	{ key: "passive", label: TERMS.passive },
	{ key: "example", label: TERMS.example },
	{ key: "english", label: TERMS.english },
];

const ROWS = PERSONS.map((person) => {
	const { ending, passive, example, english } = PERSONAL_ENDINGS[person];
	return {
		id: person,
		cells: {
			person: <PersonLabel person={person} />,
			ending: <LatinWord>{ending}</LatinWord>,
			passive: <LatinWord>{passive}</LatinWord>,
			example: <LatinWord>{example}</LatinWord>,
			english,
		},
	};
});

export function Persons() {
	return (
		<GrammarSection
			id="persons"
			title={<UiLabel la="Persōnae" en="Persons" gloss={null} />}
		>
			<p>
				A Latin verb carries its subject in its ending.{" "}
				<LatinWord>salūtō</LatinWord> is a whole sentence, <em>I greet</em>, so
				a pronoun is only added when it is stressed:{" "}
				<LatinWord>ego salūtō</LatinWord>, <em>I</em> am the one greeting. Three
				persons, each singular or plural, make six endings. The perfect has a
				set of its own; every other active tense uses these six.
			</p>
			<Table
				caption={
					<>
						The six persons, their endings, and the present of{" "}
						<span lang="la">salūtō</span>.
					</>
				}
				columns={COLUMNS}
				rows={ROWS}
			/>
			<p>
				The first person singular is the one that varies:{" "}
				<LatinWord>-ō</LatinWord> in the present, <LatinWord>-m</LatinWord> in
				the imperfect, the pluperfect and every tense of the subjunctive:{" "}
				<LatinWord>salūtābam</LatinWord>, <LatinWord>salūtāveram</LatinWord>,{" "}
				<LatinWord>salūtem</LatinWord>, <LatinWord>salūtārem</LatinWord>,{" "}
				<LatinWord>salūtāverim</LatinWord>, <LatinWord>salūtāvissem</LatinWord>.
				The future goes either way: <LatinWord>-ō</LatinWord> where it has a{" "}
				<LatinWord>b</LatinWord>, <LatinWord>salūtābō</LatinWord>, and{" "}
				<LatinWord>-m</LatinWord> where it does not,{" "}
				<LatinWord>dūcam</LatinWord>. The future perfect always has{" "}
				<LatinWord>-ō</LatinWord>: <LatinWord>salūtāverō</LatinWord>.
			</p>
			<p>
				The passive swaps these for its own six and keeps everything in front of
				them: <LatinWord>salūtat</LatinWord>, <em>he greets</em>, becomes{" "}
				<LatinWord>salūtātur</LatinWord>, <em>he is greeted</em>, and{" "}
				<LatinWord>salūtābant</LatinWord> becomes{" "}
				<LatinWord>salūtābantur</LatinWord>. Where the active has{" "}
				<LatinWord>-ō</LatinWord> the passive has <LatinWord>-or</LatinWord>,
				and where it has <LatinWord>-m</LatinWord>, <LatinWord>-r</LatinWord>:{" "}
				<LatinWord>salūtor</LatinWord>, <LatinWord>salūtābar</LatinWord>. The
				perfect passive is two words, the participle and{" "}
				<LatinWord>sum</LatinWord>: <LatinWord>salūtātus est</LatinWord>,{" "}
				<em>he was greeted</em>.
			</p>
		</GrammarSection>
	);
}
