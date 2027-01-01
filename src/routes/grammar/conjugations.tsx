import { createFileRoute } from "@tanstack/react-router";
import toga from "#/assets/toga-sketch.svg";
import wreath from "#/assets/wreath-sketch.svg";
import { Banner } from "#/components/Banner";
import { BannerTitle } from "#/components/BannerTitle";
import { Filing } from "#/components/conjugations/Filing";
import { Paradigms } from "#/components/conjugations/Paradigms";
import { Persons } from "#/components/conjugations/Persons";
import { Subjunctive } from "#/components/conjugations/Subjunctive";
import { Translating } from "#/components/conjugations/Translating";
import { type Section, SectionNav } from "#/components/SectionNav";
import { TextLink } from "#/components/TextLink";
import { TERMS } from "#/components/ui-language/terms";

const SECTIONS: Section[] = [
	{ id: "persons", label: { la: "Persōnae", en: "Persons" } },
	{ id: "filing", label: "Filing a verb" },
	{ id: "translating", label: "Translating" },
	{ id: "subjunctive", label: { la: "Coniūnctīvus", en: "The subjunctive" } },
	{ id: "conjugations", label: TERMS.conjugations },
];

export const Route = createFileRoute("/grammar/conjugations")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Conjugations — Dictionarium Latinum",
			},
			{
				name: "description",
				content:
					"The Latin verb conjugations: every person, singular and plural, with macrons.",
			},
		],
	}),
});

function ConjugationsBanner() {
	return (
		<Banner
			illustrations={[{ src: wreath }, { src: toga }]}
			content={
				<>
					<BannerTitle
						la={{
							title: "Coniugātiōnēs",
							meaning: "“Conjugations.”",
							info: (
								<>
									It literally means <em>yoking together</em>: person, number
									and tense all tied to one stem.
								</>
							),
						}}
						en={{
							title: "Conjugations",
							tooltip: {
								label: "About the word conjugation",
								info: (
									<>
										From the Latin for <em>yoking together</em>: person, number
										and tense all tied to one stem.
									</>
								),
							},
						}}
					/>
					<p className="mx-auto mt-6 text-lg leading-relaxed md:mx-0 md:text-xl max-w-[80%]">
						A Latin verb changes its ending for who is acting and when. Learn
						the five patterns those endings fall into, and read any regular verb
						in the dictionary.
					</p>
					<p className="mt-4 text-lg">
						<TextLink to="/practice/conjugations">
							Test yourself in the conjugation practice
						</TextLink>
					</p>
				</>
			}
		/>
	);
}

function RouteComponent() {
	return (
		<>
			<ConjugationsBanner />
			<SectionNav sections={SECTIONS} />
			<div className="mx-auto max-w-page-width space-y-8 md:space-y-16 py-16 md:py-24">
				<Persons />
				<Filing />
				<Translating />
				<Subjunctive />
				<Paradigms />
			</div>
		</>
	);
}
