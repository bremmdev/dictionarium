import { createFileRoute } from "@tanstack/react-router";
import helmet from "#/assets/helmet-sketch.svg";
import vexillum from "#/assets/vexillum-sketch.svg";
import { Banner } from "#/components/Banner";
import { BannerTitle } from "#/components/BannerTitle";
import { LatinWord } from "#/components/LatinWord";
import {
	Demonstratives,
	IdentityTitle,
	IntensiveAndIdentity,
	PersonalPronouns,
	Possessives,
	Pronominal,
	PronominalAdjectives,
} from "#/components/pronouns/Pronouns";
import { type Section, SectionNav } from "#/components/SectionNav";

const SECTIONS: Section[] = [
	{
		id: "pronominal",
		label: { la: "Dēclīnātiō prōnōminālis", en: "The pronominal declension" },
	},
	{ id: "personal", label: { la: "Persōnālia", en: "Personal pronouns" } },
	{ id: "possessives", label: { la: "Possessīva", en: "Possessives" } },
	{
		id: "demonstratives",
		label: { la: "Dēmōnstrātīva", en: "Demonstratives" },
	},
	{ id: "identity", label: <IdentityTitle />, gloss: "self and same" },
	{
		id: "pronominal-adjectives",
		label: { la: "Adiectīva prōnōminālia", en: "Pronominal adjectives" },
	},
];

export const Route = createFileRoute("/grammar/pronouns")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Pronouns — Dictionarium Latinum",
			},
			{
				name: "description",
				content:
					"The Latin pronouns in full, with macrons: ego, tū and suī with their possessives, the demonstratives hic, iste, ille and is, ipse and īdem, and the nine adjectives that decline like them.",
			},
		],
	}),
});

function PronounsBanner() {
	return (
		<Banner
			illustrations={[{ src: helmet }, { src: vexillum }]}
			content={
				<>
					<BannerTitle
						la={{
							title: "Prōnōmina",
							meaning: "“Pronouns.”",
							info: (
								<>
									From <span lang="la">prō nōmine</span>,{" "}
									<em>in place of a noun</em>: words that stand where a noun
									would.
								</>
							),
						}}
						en={{
							title: "Pronouns",
							tooltip: {
								label: "About the word pronoun",
								info: (
									<>
										From Latin <span lang="la">prō nōmine</span>,{" "}
										<em>in place of a noun</em>: words that stand where a noun
										would.
									</>
								),
							},
						}}
					/>
					<p className="mx-auto mt-6 text-lg leading-relaxed md:mx-0 md:text-xl max-w-[80%]">
						Small words that point, refer back and stand in for nouns, and among
						the commonest in any Latin text. Most of them share one pattern,
						starting with <LatinWord>ille</LatinWord>, <em>that</em>.
					</p>
				</>
			}
		/>
	);
}

function RouteComponent() {
	return (
		<>
			<PronounsBanner />
			<SectionNav sections={SECTIONS} />
			<div className="mx-auto max-w-page-width space-y-8 md:space-y-16 py-16 md:py-24">
				<Pronominal />
				<PersonalPronouns />
				<Possessives />
				<Demonstratives />
				<IntensiveAndIdentity />
				<PronominalAdjectives />
			</div>
		</>
	);
}
