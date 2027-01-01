import { createFileRoute } from "@tanstack/react-router";
import scroll from "#/assets/scroll-sketch.svg";
import templum from "#/assets/temple-sketch.svg";
import { Banner } from "#/components/Banner";
import { BannerTitle } from "#/components/BannerTitle";
import { Heading } from "#/components/Heading";
import { SEARCH_TITLE_ID, Search } from "#/components/search/Search";
import { searchEntries } from "#/server/search";
import { UiLabel } from "#/components/ui-language/UiLabel";

export const Route = createFileRoute("/")({
	// q is optional so that a bare "/" stays a bare "/". If this always returned
	// a q, the router would 307 every visitor to "/?q=" to normalise the URL.
	validateSearch: (search: Record<string, unknown>): { q?: string } => {
		const q = typeof search.q === "string" ? search.q.trim() : "";
		return q === "" ? {} : { q };
	},
	loaderDeps: ({ search: { q } }) => {
		return {
			q: q ?? "",
		};
	},
	loader: async ({ deps: { q }, preload }) => {
		// Not `cause === "enter"`: a new q on this page arrives as "stay".
		const outcome = await searchEntries({ data: { q, record: !preload } });
		return { outcome };
	},
	// Covers back/forward, refreshes, and the idle word count on bare "/".
	staleTime: 60_000,
	// A bare "/" keeps the root's title; a search names what was searched for.
	head: ({ match }) =>
		match.search.q
			? {
					meta: [
						{ title: `Results for “${match.search.q}” — Dictionarium Latinum` },
					],
				}
			: {},
	component: Home,
});

function HomeBanner() {
	return (
		<Banner
			illustrations={[{ src: scroll }, { src: templum }]}
			compactOnPhone
			content={
				<>
					<p className="text-gold-600 text-sm font-medium uppercase tracking-[0.32em] md:text-base">
						A dictionary for the Latin student
					</p>
					<BannerTitle
						la={{
							title: "Verba sub manū",
							meaning: "“Words at hand” or “words within reach.”",
							info: (
								<>
									The macron on <span className="text-accent">ū</span> marks a
									long vowel — length alone can tell two words apart.
								</>
							),
						}}
						en={{ title: "Latin, word by word" }}
						className="mt-4 md:mt-6"
					/>
					<p className="mx-auto mt-6 text-lg leading-relaxed md:mx-0 md:text-xl max-w-[80%]">
						Look up any Latin word and read its principal parts, its part of
						speech, and its senses in order of use. Explore meaning, usage and
						more.
					</p>
				</>
			}
		/>
	);
}

function Home() {
	return (
		<>
			<HomeBanner />

			<section className="mx-auto max-w-5xl px-4 sm:px-8 py-10 md:py-24 space-y-8">
				<Heading
					variant="h2"
					id={SEARCH_TITLE_ID}
					className="mx-auto scroll-mt-4 text-center uppercase tracking-wide"
				>
					<UiLabel
						la="Quaere verba latīna"
						en="Search Latin words"
						gloss={null}
					/>
				</Heading>
				<Search />
			</section>
		</>
	);
}
