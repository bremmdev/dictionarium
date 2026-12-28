import abacus7 from "#/assets/abacus-showing-seven.svg";
import abacus79 from "#/assets/abacus-showing-seventynine.svg";
import abacusSketch from "#/assets/abacus-sketch.svg";
import { GrammarSection } from "#/components/GrammarSection";
import { LatinWord } from "#/components/LatinWord";
import { UiLabel } from "#/components/ui-language/UiLabel";

export function Abacus() {
	return (
		<GrammarSection
			id="abacus"
			title={<UiLabel la="Abacus" en="Abacus" gloss={null} />}
		>
			<p>
				The Roman hand <LatinWord>abacus</LatinWord> was one of the earliest
				portable calculating devices, used in ancient Rome. It was a simple
				device with grooves for pebbles ordered into columns with 2 grooves per
				column. Each column represented a power of ten, and the pebbles were
				moved to represent the numbers. Each column had a lower groove holding
				four pebbles worth one each, and a shorter upper groove holding a single
				pebble worth five. Actual arithmetic happened on the device. Roman
				numerals were never meant to be calculated with, they were meant to
				record what the pebbles showed. The pebbles were{" "}
				<LatinWord>calculī</LatinWord>, "little stones", and that is where
				calculate comes from.
				<img
					src={abacusSketch}
					alt="Abacus, hand-drawn"
					className="mx-auto h-48"
				/>
			</p>
			<p>
				As an example, the following 2 illustrations show the numbers 7 and 79
				on the abacus.
			</p>
			<div className="grid max-w-wide grid-cols-1 gap-4 md:grid-cols-2">
				<img
					src={abacus7}
					alt="Units column of a Roman abacus set to seven: the five-pebble pushed down to the bar and two one-pebbles pushed up to it."
					className="flex-1"
				/>
				<img
					src={abacus79}
					alt="Tens and units columns of a Roman abacus set to seventy-nine: seventy in the tens column, nine in the units column."
					className="flex-1"
				/>
			</div>
		</GrammarSection>
	);
}
