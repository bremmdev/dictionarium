import { createFileRoute, Link } from "@tanstack/react-router";
import acanthus from "#/assets/acanthus-sketch.svg";
import arch from "#/assets/arch-sketch.svg";
import { Banner } from "#/components/Banner";
import { BannerTitle } from "#/components/BannerTitle";
import { GRAMMAR } from "#/components/resources";
import { UiLabel } from "#/components/ui-language/UiLabel";

export const Route = createFileRoute("/grammar/")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Grammar — Dictionarium Latinum",
			},
			{
				name: "description",
				content:
					"Latin grammar with macrons: the declensions, the conjugations, the irregular verbs, the pronouns and the numbers.",
			},
		],
	}),
});

function GrammarBanner() {
	return (
		<Banner
			illustrations={[{ src: acanthus }, { src: arch }]}
			content={
				<>
					<BannerTitle
						la={{
							title: "Grammatica",
							meaning: "“Grammar.”",
							info: (
								<>
									From the Greek for <em>the art of letters</em>: knowing how
									written words are put together.
								</>
							),
						}}
						en={{
							title: "Grammar",
							tooltip: {
								label: "About the word grammar",
								info: (
									<>
										From the Greek for <em>the art of letters</em>: knowing how
										written words are put together.
									</>
								),
							},
						}}
					/>
					<p className="mx-auto mt-6 text-lg leading-relaxed md:mx-0 md:text-xl max-w-[80%]">
						How Latin words change their endings, and what those endings tell
						you. Start with the nouns or the verbs.
					</p>
				</>
			}
		/>
	);
}

function RouteComponent() {
	return (
		<>
			<GrammarBanner />
			<div className="mx-auto max-w-page-width px-4 sm:px-8 py-16 md:py-24">
				<ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{GRAMMAR.resources.map(({ to, label, description, Icon }) => (
						<li key={to}>
							<Link
								to={to}
								className="focus-ring flex h-full items-center gap-4 rounded-2xl border border-parchment-200 bg-parchment-50 p-5 hover:bg-parchment-100"
							>
								<span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-parchment-300 bg-parchment-50 text-accent">
									<Icon aria-hidden="true" className="h-6 w-6" />
								</span>
								<span>
									<span className="block font-semibold text-accent text-lg leading-snug">
										<UiLabel {...label} />
									</span>
									<span className="block text-ink-700 italic leading-snug">
										{description}
									</span>
								</span>
							</Link>
						</li>
					))}
				</ul>
			</div>
		</>
	);
}
