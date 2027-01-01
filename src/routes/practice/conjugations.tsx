import { createFileRoute } from "@tanstack/react-router";
import grapes from "#/assets/grapes-sketch.svg";
import lamp from "#/assets/lamp-sketch.svg";
import { Banner } from "#/components/Banner";
import { BannerTitle } from "#/components/BannerTitle";
import { Practice } from "#/components/conjugations/Practice";
import { TextLink } from "#/components/TextLink";
import { getPracticeVerbs } from "#/server/practice";

export const Route = createFileRoute("/practice/conjugations")({
	loader: async () => ({ verbs: await getPracticeVerbs() }),
	staleTime: 60_000,
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Conjugation practice — Dictionarium Latinum",
			},
			{
				name: "description",
				content:
					"Test yourself on the Latin conjugations: name the mood, tense and voice of a verb form, with feedback on every answer.",
			},
		],
	}),
});

function PracticeBanner() {
	return (
		<Banner
			illustrations={[{ src: lamp }, { src: grapes }]}
			content={
				<>
					<BannerTitle
						la={{
							title: "Exercitātiō",
							meaning: "“Practice.”",
							info: (
								<>
									From <span lang="la">exercēre</span>, <em>to keep busy</em>:
									the drill that keeps a soldier, or a reader, in shape.
								</>
							),
						}}
						en={{ title: "Conjugation practice" }}
					/>
					<p className="mx-auto mt-6 text-lg leading-relaxed md:mx-0 md:text-xl max-w-[80%]">
						Read a verb form and say what it is: its mood, its tense and its
						voice. Each form is an active or passive form of one of the regular
						Core verbs in the dictionary, the commonest thousand words of Latin.
						The{" "}
						<TextLink to="/grammar/conjugations">conjugation tables</TextLink>{" "}
						show how they are built.
					</p>
				</>
			}
		/>
	);
}

function RouteComponent() {
	const { verbs } = Route.useLoaderData();
	return (
		<>
			<PracticeBanner />
			<div className="py-10 md:py-24">
				<Practice verbs={verbs} />
			</div>
		</>
	);
}
