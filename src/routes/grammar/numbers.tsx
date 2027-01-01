import { createFileRoute } from "@tanstack/react-router";
import numeralC from "#/assets/C.svg";
import numeralD from "#/assets/D.svg";
import numeralI from "#/assets/I.svg";
import numeralL from "#/assets/L.svg";
import numeralM from "#/assets/M.svg";
import numeralV from "#/assets/V.svg";
import numeralX from "#/assets/X.svg";
import { Banner } from "#/components/Banner";
import { BannerTitle } from "#/components/BannerTitle";
import { Abacus } from "#/components/numbers/Abacus";
import { Converter } from "#/components/numbers/Converter";
import { Counting } from "#/components/numbers/Counting";
import { NumberTheory } from "#/components/numbers/NumberTheory";
import { Ordinals } from "#/components/numbers/Ordinals";
import { type Section, SectionNav } from "#/components/SectionNav";
import { TERMS } from "#/components/ui-language/terms";

// Three to a row at a third of the column each, so the seven letters keep their
// columns at every width instead of being pinned to a pixel size — M ends up
// centred on its own. The tilt runs on a four-step cycle against the three
// columns, so no two rows lean the same way and the letters read as hand-set
// rather than as a font specimen.
const TILTS = [
	"-rotate-6 -translate-y-1",
	"rotate-4 translate-y-1",
	"-rotate-3 translate-y-1",
	"rotate-6 -translate-y-1",
];

const NUMERALS = [
	numeralI,
	numeralV,
	numeralX,
	numeralL,
	numeralC,
	numeralD,
	numeralM,
].map((src, i) => ({
	src,
	className: `max-h-16 md:max-h-20 basis-1/3 ${TILTS[i % TILTS.length]}`,
}));

const SECTIONS: Section[] = [
	{ id: "numerals", label: { la: "Numerī", en: "Numerals" } },
	{ id: "counting", label: TERMS.counting },
	{ id: "ordinals", label: TERMS.ordinals },
	{
		id: "abacus",
		label: { la: "Abacus", en: "Abacus", gloss: "counting board" },
	},
];

export const Route = createFileRoute("/grammar/numbers")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Numbers — Dictionarium Latinum",
			},
			{
				name: "description",
				content:
					"Roman numerals and the Latin numbers: cardinals, ordinals, and how 1, 2 and 3 decline.",
			},
		],
	}),
});

function NumbersBanner() {
	return (
		<Banner
			illustrations={NUMERALS}
			content={
				<>
					<BannerTitle
						la={{
							title: "Numerī Rōmānī",
							meaning: "“Roman numbers.”",
							info: (
								<>
									The Romans counted with seven letters —{" "}
									<span lang="la" className="text-accent">
										I V X L C D M
									</span>{" "}
									— and had no symbol at all for zero.
								</>
							),
						}}
						en={{
							title: "Roman numerals",
							tooltip: {
								label: "About Roman numerals",
								info: (
									<>
										The Romans counted with seven letters,{" "}
										<span lang="la" className="text-accent">
											I V X L C D M
										</span>
										, and had no symbol at all for zero.
									</>
								),
							},
						}}
					/>
					<p className="mx-auto mt-6 text-lg leading-relaxed md:mx-0 md:text-xl max-w-[80%]">
						Learn about Roman numerals, counting and addition. Convert any
						number to its Roman numeral and back, and read how the Romans said
						it.
					</p>
				</>
			}
		/>
	);
}

function RouteComponent() {
	return (
		<>
			<NumbersBanner />
			<SectionNav sections={SECTIONS} />
			<div className="mx-auto max-w-page-width space-y-8 md:space-y-16 py-16 md:py-24">
				<Converter />
				<NumberTheory />
				<Counting />
				<Ordinals />
				<Abacus />
			</div>
		</>
	);
}
