import { createFileRoute, redirect } from "@tanstack/react-router";
import lamp from "#/assets/lamp-sketch.svg";
import tablet from "#/assets/tablet-sketch.svg";
import { Banner } from "#/components/Banner";
import { BannerTitle } from "#/components/BannerTitle";
import { WordListBuilder } from "#/components/wordlist/WordListBuilder";
import { listDifficultEntries, listEntries } from "#/server/wordlist";
import { parseWordListSearch } from "#/utils/wordlist/rules";

export const Route = createFileRoute("/practice/word-list")({
	// The same parser the RPC validates with, so the URL never holds a filter
	// the server would throw away.
	validateSearch: parseWordListSearch,
	loaderDeps: ({ search }) => search,
	loader: async ({ deps, parentMatchPromise }) => {
		// Courtesy only; listDifficultEntries has authMiddleware.
		if (deps.difficult && !(await parentMatchPromise).loaderData?.isAdmin) {
			throw redirect({ to: "/login" });
		}

		return deps.difficult
			? listDifficultEntries({ data: deps })
			: listEntries({ data: deps });
	},
	staleTime: 60_000,
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Word lists — Dictionarium Latinum",
			},
			{
				name: "description",
				content:
					"Build a list of Latin words by part of speech, declension, conjugation, case and starting letter.",
			},
		],
	}),
});

function WordListBanner() {
	return (
		<Banner
			illustrations={[{ src: tablet }, { src: lamp }]}
			content={
				<>
					<BannerTitle
						la={{
							title: "Index verbōrum",
							meaning: "“A list of words.”",
							info: (
								<>
									To a Roman, an <span lang="la">index</span> was anything that
									points the way: the forefinger, an informer, or the tag hung
									from a scroll to name what was inside.
								</>
							),
						}}
						en={{ title: "Word lists" }}
					/>
					<p className="mx-auto mt-6 text-lg leading-relaxed md:mx-0 md:text-xl max-w-[80%]">
						Build your own word list. Pick a part of speech, narrow it to a
						declension, a conjugation or the case a preposition takes, and
						choose the letters the words start with.
					</p>
				</>
			}
		/>
	);
}

function RouteComponent() {
	return (
		<>
			<WordListBanner />
			<section className="mx-auto max-w-5xl px-4 sm:px-8 py-16 md:py-24 space-y-8">
				<WordListBuilder />
			</section>
		</>
	);
}
