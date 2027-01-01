import { createFileRoute } from "@tanstack/react-router";
import column from "#/assets/column-sketch.svg";
import tablet from "#/assets/tablet-sketch.svg";
import { Banner } from "#/components/Banner";
import { BannerTitle } from "#/components/BannerTitle";
import { Adjectives } from "#/components/declensions/Adjectives";
import { Cases } from "#/components/declensions/Cases";
import { Paradigms } from "#/components/declensions/Paradigms";
import { Stems } from "#/components/declensions/Stems";
import { type Section, SectionNav } from "#/components/SectionNav";
import { TERMS } from "#/components/ui-language/terms";

const SECTIONS: Section[] = [
	{ id: "cases", label: { la: "Cāsūs", en: "Cases" } },
	{ id: "filing", label: "Filing a noun" },
	{ id: "declensions", label: TERMS.fiveDeclensions },
	{ id: "adjectives", label: { la: "Adiectīva", en: "Adjectives" } },
];

export const Route = createFileRoute("/grammar/declensions")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Declensions — Dictionarium Latinum",
			},
			{
				name: "description",
				content:
					"The five Latin noun declensions in full: every case, singular and plural, with macrons.",
			},
		],
	}),
});

function DeclensionsBanner() {
	return (
		<Banner
			illustrations={[{ src: column }, { src: tablet }]}
			content={
				<>
					<BannerTitle
						la={{
							title: "Dēclīnātiōnēs",
							meaning: "“Declensions.”",
							info: (
								<>
									Literally a <em>bending away</em> — the endings lean the word
									into whatever job the sentence gives it.
								</>
							),
						}}
						en={{
							title: "Declensions",
							tooltip: {
								label: "About the word declension",
								info: (
									<>
										From the Latin for <em>bending away</em>: the endings lean
										the word into whatever job the sentence gives it.
									</>
								),
							},
						}}
					/>
					<p className="mx-auto mt-6 text-lg leading-relaxed md:mx-0 md:text-xl max-w-[80%]">
						A Latin noun changes its ending for every job it does in a sentence.
						Learn the five patterns those endings fall into, and read any noun
						in the dictionary.
					</p>
				</>
			}
		/>
	);
}

function RouteComponent() {
	return (
		<>
			<DeclensionsBanner />
			<SectionNav sections={SECTIONS} />
			<div className="mx-auto max-w-page-width space-y-8 md:space-y-16 py-16 md:py-24">
				<Cases />
				<Stems />
				<Paradigms />
				<Adjectives />
			</div>
		</>
	);
}
