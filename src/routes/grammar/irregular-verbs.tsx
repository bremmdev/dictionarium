import { createFileRoute } from "@tanstack/react-router";
import aquila from "#/assets/aquila-sketch.svg";
import mosaic from "#/assets/mosaic-sketch.svg";
import { Banner } from "#/components/Banner";
import { BannerTitle } from "#/components/BannerTitle";
import { IrregularVerbs } from "#/components/irregular-verbs/IrregularVerbs";
import { IRREGULAR_VERBS } from "#/components/irregular-verbs/IrregularVerbs.utils";
import { LatinWord } from "#/components/LatinWord";
import { type Section, SectionNav } from "#/components/SectionNav";

const SECTIONS: Section[] = IRREGULAR_VERBS.map((verb) => ({
	id: verb.id,
	label: verb.principalParts[0],
	gloss: `to ${verb.english}`,
}));

export const Route = createFileRoute("/grammar/irregular-verbs")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Irregular verbs — Dictionarium Latinum",
			},
			{
				name: "description",
				content:
					"The Latin irregular verbs in full, with macrons: sum, possum, eō and ferō, with their compounds.",
			},
		],
	}),
});

function IrregularVerbsBanner() {
	return (
		<Banner
			illustrations={[{ src: aquila }, { src: mosaic }]}
			content={
				<>
					<BannerTitle
						la={{
							title: "Verba anōmala",
							meaning: "“Irregular verbs.”",
							info: (
								<>
									<span lang="la">Anōmalus</span> is borrowed from Greek and
									means <em>uneven</em>: verbs that do not keep to the pattern.
								</>
							),
						}}
						en={{
							title: "Irregular verbs",
							tooltip: {
								label: "About the word irregular",
								info: (
									<>
										From Latin <span lang="la">rēgula</span>, <em>a rule</em>:
										verbs that do not keep to the pattern.
									</>
								),
							},
						}}
					/>
					<p className="mx-auto mt-6 text-lg leading-relaxed md:mx-0 md:text-xl max-w-[80%]">
						A few verbs follow none of the five conjugations, and they are the
						ones you meet most often. Each one is set out here in full, starting
						with <LatinWord>sum</LatinWord>, <em>I am</em>.
					</p>
				</>
			}
		/>
	);
}

function RouteComponent() {
	return (
		<>
			<IrregularVerbsBanner />
			<SectionNav sections={SECTIONS} />
			<div className="mx-auto max-w-page-width space-y-8 md:space-y-16 py-16 md:py-24">
				<IrregularVerbs />
			</div>
		</>
	);
}
