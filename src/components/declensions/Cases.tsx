import { GrammarSection } from "#/components/GrammarSection";
import { LatinWord } from "#/components/LatinWord";
import { Table } from "#/components/Table";
import { CASE_COLUMNS, CASE_ROLES } from "./Declensions.utils";
import { UiLabel } from "#/components/ui-language/UiLabel";
import { TERMS } from "#/components/ui-language/terms";

const CASE_ROWS = CASE_ROLES.map(({ grammaticalCase, role, example }) => ({
	id: grammaticalCase,
	cells: { grammaticalCase: TERMS[grammaticalCase], role, example },
}));

export function Cases() {
	return (
		<GrammarSection
			id="cases"
			title={<UiLabel la="Cāsūs" en="Cases" gloss={null} />}
		>
			<p>
				English tells you what a word is doing by where it stands:{" "}
				<em>the daughter sees the master</em> and{" "}
				<em>the master sees the daughter</em> are built from the same four
				words. Latin marks the job on the ending instead, so the words can stand
				almost anywhere — <LatinWord>fīlia dominum videt</LatinWord> and{" "}
				<LatinWord>dominum fīlia videt</LatinWord> both say that the daughter is
				the one doing the seeing.
			</p>
			<p>There are six of these jobs, and they are called cases.</p>
			<Table
				caption="The six cases, and what each one is for."
				columns={CASE_COLUMNS}
				rows={CASE_ROWS}
			/>
			<p>
				Word order does still do some work, because not every ending is unique.{" "}
				<LatinWord>gladiātōrēs leōnēs necant</LatinWord> is a good example: both
				nouns are third declension, and their nominative and accusative plural
				are the same word. Nothing in the endings says who is killing whom, so
				the ordinary order decides it — subject, object, verb, and the
				gladiators kill the lions.
			</p>
		</GrammarSection>
	);
}
