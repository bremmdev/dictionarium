import { Heading } from "../Heading";
import { LatinWord } from "../LatinWord";
import { Table } from "../Table";
import {
	CARDINAL_COLUMNS,
	CARDINALS_1_10,
	CARDINALS_11_20,
	DECLENSION_COLUMNS,
	DECLENSION_ID,
	DECLENSIONS,
	HUNDREDS,
	MILLE,
	MILLE_COLUMNS,
	MILLE_ID,
	TENS,
} from "./NumberTheory.utils";

// The numeral is Latin too, but the word keeps the gold.
const toCardinalRows = (cardinals: typeof CARDINALS_1_10) =>
	cardinals.map(({ number, numeral, word }) => ({
		id: number,
		cells: {
			number,
			numeral: <span lang="la">{numeral}</span>,
			word: <LatinWord>{word}</LatinWord>,
		},
	}));

const CARDINAL_ROWS_1_10 = toCardinalRows(CARDINALS_1_10);
const CARDINAL_ROWS_11_20 = toCardinalRows(CARDINALS_11_20);
const TENS_ROWS = toCardinalRows(TENS);
const HUNDREDS_ROWS = toCardinalRows(HUNDREDS);

const DECLENSION_ROWS = DECLENSIONS.map(
	({ grammaticalCase, one, two, three }) => ({
		id: grammaticalCase,
		cells: {
			grammaticalCase,
			one: <LatinWord>{one}</LatinWord>,
			two: <LatinWord>{two}</LatinWord>,
			three: <LatinWord>{three}</LatinWord>,
		},
	}),
);

const MILLE_ROWS = MILLE.map(({ grammaticalCase, singular, plural }) => ({
	id: grammaticalCase,
	cells: {
		grammaticalCase,
		singular: <LatinWord>{singular}</LatinWord>,
		plural: <LatinWord>{plural}</LatinWord>,
	},
}));

export function Counting() {
	return (
		<section
			id="counting"
			aria-labelledby="counting-heading"
			className="scroll-mt-8 mx-auto max-w-page-width space-y-8 px-4 sm:px-8"
		>
			<Heading
				id="counting-heading"
				variant="h2"
				className="mx-auto text-center uppercase tracking-wide"
			>
				Counting
			</Heading>
			<p>
				You do not learn a thousand numbers. Instead, you learn a few dozen, and
				then you build up from there.
			</p>
			<p>
				Those basic counting words are the <em>cardinal</em> numbers. The name
				comes from Latin <LatinWord>cardō</LatinWord>, genitive{" "}
				<LatinWord>cardinis</LatinWord>, “hinge”. Something{" "}
				<LatinWord>cardinālis</LatinWord> is something everything else turns on,
				so the cardinals are the principal numbers. The ordinals and the rest of
				the number words hinge on them.
			</p>
			<p>First we start with the numbers 1 through 20:</p>
			{/* Two tens side by side on a wide screen, stacked on a phone — each
			    stays its own table so a screen reader still reads a row as one
			    number rather than two. */}
			<div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-2">
				<Table
					caption="The numbers 1 to 10, and the numeral each is written as."
					columns={CARDINAL_COLUMNS}
					rows={CARDINAL_ROWS_1_10}
				/>
				<Table
					caption="The numbers 11 to 20 — ten and the unit, 18 and 19 count down from twenty."
					columns={CARDINAL_COLUMNS}
					rows={CARDINAL_ROWS_11_20}
				/>
			</div>
			<p>
				The first three are the only cardinals below a hundred that carry
				gender: <LatinWord>ūnus</LatinWord> has a separate masculine, feminine
				and neuter form, <LatinWord>duo</LatinWord> shares one form between
				masculine and neuter, and <LatinWord>trēs</LatinWord> shares one between
				masculine and feminine. From <LatinWord>quattuor</LatinWord> up to a
				hundred the words never change shape, no matter how the noun beside them
				is used. Those first three also decline for case:
			</p>
			<div id={DECLENSION_ID} className="scroll-mt-8">
				<Table
					caption="How one, two and three decline. Below a hundred, every other number is fixed."
					columns={DECLENSION_COLUMNS}
					rows={DECLENSION_ROWS}
					className="mx-auto max-w-3xl"
				/>
			</div>
			<p>
				The tens are fixed words, but the hundreds are plural adjectives that
				agree with what they count — that is what the{" "}
				<LatinWord>-ae, -a</LatinWord> endings below stand for.
			</p>
			<div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-2">
				<Table
					caption="The tens, 10 to 100."
					columns={CARDINAL_COLUMNS}
					rows={TENS_ROWS}
				/>
				<Table
					caption="The hundreds, 100 to 1000."
					columns={CARDINAL_COLUMNS}
					rows={HUNDREDS_ROWS}
				/>
			</div>

			<p>
				We can then combine these numbers to make{" "}
				<LatinWord>vīgintī ūnus</LatinWord> or{" "}
				<LatinWord>ūnus et vīgintī</LatinWord> for 21,{" "}
				<LatinWord>centum ūnus</LatinWord> or{" "}
				<LatinWord>centum et ūnus</LatinWord> for 101,{" "}
				<LatinWord>ducentī quadrāgintā septem</LatinWord> for 247, and so on.
			</p>
			<p>
				<LatinWord>Mīlle</LatinWord> is only half declinable. A single thousand
				is a fixed adjective, <LatinWord>mīlle mīlitēs</LatinWord>, a thousand
				soldiers, but the thousands are a neuter noun that declines and takes
				what it counts in the genitive: <LatinWord>duo mīlia mīlitum</LatinWord>
				, two thousand soldiers.
			</p>
			<div id={MILLE_ID} className="scroll-mt-8">
				<Table
					caption={
						<>
							How <span lang="la">mīlle</span> declines: fixed in the singular,
							a noun in the plural.
						</>
					}
					columns={MILLE_COLUMNS}
					rows={MILLE_ROWS}
					className="mx-auto max-w-2xl"
				/>
			</div>
			<p>
				The cardinals live on in the calendar: September to December are named
				for <LatinWord>septem</LatinWord>, <LatinWord>octō</LatinWord>,{" "}
				<LatinWord>novem</LatinWord> and <LatinWord>decem</LatinWord>, because
				the oldest Roman year began in March. Moving the start to January pushed
				them two places along.
			</p>
		</section>
	);
}
