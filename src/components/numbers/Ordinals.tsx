import { GrammarSection } from "#/components/GrammarSection";
import { LatinWord } from "#/components/LatinWord";
import { Table } from "#/components/Table";
import {
	ORDINAL_COLUMNS,
	ORDINAL_HUNDREDS,
	ORDINAL_TENS,
	ORDINALS_1_10,
	ORDINALS_11_20,
} from "./NumberTheory.utils";
import { TERMS } from "#/components/ui-language/terms";
import { UiLabel } from "#/components/ui-language/UiLabel";

const toOrdinalRows = (ordinals: typeof ORDINALS_1_10) =>
	ordinals.map(({ number, word, english }) => ({
		id: number,
		cells: { number, word: <LatinWord>{word}</LatinWord>, english },
	}));

const ROWS_1_10 = toOrdinalRows(ORDINALS_1_10);
const ROWS_11_20 = toOrdinalRows(ORDINALS_11_20);
const TENS_ROWS = toOrdinalRows(ORDINAL_TENS);
const HUNDREDS_ROWS = toOrdinalRows(ORDINAL_HUNDREDS);

export function Ordinals() {
	return (
		<GrammarSection
			id="ordinals"
			title={<UiLabel {...TERMS.ordinals} gloss={null} />}
		>
			<p>
				The cardinals count; the ordinals rank: <em>first</em>, <em>second</em>,{" "}
				<em>third</em>. Unlike most of the cardinals, every ordinal is a
				perfectly ordinary adjective of the <LatinWord>bonus</LatinWord> type:
				three endings, agreeing with its noun in gender, number and case. Only
				the masculine is listed below.
			</p>
			<p>
				The first two are words in their own right.{" "}
				<LatinWord>Secundus</LatinWord> comes from <LatinWord>sequī</LatinWord>,
				“to follow”: the second is the one that follows. The rest are built
				straight off the cardinal they rank, and 18th and 19th count down from
				twentieth, just as the cardinals count down from twenty.
			</p>
			<div className="grid max-w-wide gap-8 md:grid-cols-2">
				<Table
					caption="The ordinals, first to tenth."
					columns={ORDINAL_COLUMNS}
					rows={ROWS_1_10}
				/>
				<Table
					caption="The ordinals, eleventh to twentieth."
					columns={ORDINAL_COLUMNS}
					rows={ROWS_11_20}
				/>
			</div>
			<p>
				From twentieth on, the tens and hundreds share one ending,{" "}
				<LatinWord>-ēsimus</LatinWord>:
			</p>
			<div className="grid max-w-wide gap-8 md:grid-cols-2">
				<Table
					caption="The tens, tenth to hundredth."
					columns={ORDINAL_COLUMNS}
					rows={TENS_ROWS}
				/>
				<Table
					caption="The hundreds, hundredth to thousandth."
					columns={ORDINAL_COLUMNS}
					rows={HUNDREDS_ROWS}
				/>
			</div>
			<p>
				In a compound ordinal both parts are ordinals, and both decline: 21st is{" "}
				<LatinWord>vīcēsimus prīmus</LatinWord>, and{" "}
				<em>on the thirteenth day</em> is{" "}
				<LatinWord>tertiō decimō diē</LatinWord>.
			</p>
		</GrammarSection>
	);
}
