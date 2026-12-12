import { Tooltip, TooltipContent, TooltipTrigger } from "@bremmdev/m7kit";
import { createFileRoute } from "@tanstack/react-router";
import { Info } from "lucide-react";
import grapes from "#/assets/grapes-sketch.svg";
import lamp from "#/assets/lamp-sketch.svg";
import { Banner } from "#/components/Banner";
import { Practice } from "#/components/conjugations/Practice";
import { Heading } from "#/components/Heading";
import { TextLink } from "#/components/TextLink";
import { getPracticeVerbs } from "#/server/practice";

// conjugations_ keeps the URL under /grammar/conjugations without nesting the
// page inside the tables page's layout.
export const Route = createFileRoute("/grammar/conjugations_/practice")({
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
					<div className="flex items-center justify-center gap-4 md:justify-start">
						<Heading variant="h1" lang="la">
							Exercitātiō.
						</Heading>
						<Tooltip hoverDelay={200} touchBehavior="tap">
							<TooltipTrigger className="my-0 rounded-full bg-parchment-50 p-2 text-gold-600 transition-colors hover:border-accent hover:bg-parchment-100 hover:text-accent">
								<Info size={20} aria-hidden="true" />
								<span className="sr-only">
									What does <span lang="la">Exercitātiō</span> mean?
								</span>
							</TooltipTrigger>
							<TooltipContent
								placement="bottom right"
								className="w-72 p-3 text-left text-base shadow-md shadow-ink-900/10"
							>
								<p className="text-ink-700 leading-relaxed">
									<span className="font-semibold text-ink-900">
										&ldquo;Practice.&rdquo;
									</span>{" "}
									From <span lang="la">exercēre</span>, <em>to keep busy</em>:
									the drill that keeps a soldier, or a reader, in shape.
								</p>
							</TooltipContent>
						</Tooltip>
					</div>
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
