import { Tooltip, TooltipContent, TooltipTrigger } from "@bremmdev/m7kit";
import { createFileRoute } from "@tanstack/react-router";
import { Info } from "lucide-react";
import scroll from "#/assets/scroll-sketch.svg";
import templum from "#/assets/temple-sketch.svg";
import { Banner } from "#/components/Banner";
import { Heading } from "#/components/Heading";
import { SEARCH_TITLE_ID, Search } from "#/components/search/Search";
import { searchEntries } from "#/server/search";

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

		// searchEntries always returns a state — as long as it actually ran. A
		// server function whose response carries no result resolves to undefined
		// instead of throwing, so a server that dies mid-response lands here as
		// undefined and takes the render down.
		if (typeof outcome?.state !== "string") {
			throw new Error(
				`The server did not answer the search for "${q}". It may be restarting — try again in a moment.`,
			);
		}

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
					<div className="mt-4 flex items-center justify-center gap-4 md:mt-6 md:justify-start">
						<Heading variant="h1" lang="la">
							Verba sub manū.
						</Heading>
						<Tooltip hoverDelay={200} touchBehavior="tap">
							<TooltipTrigger className="my-0 rounded-full bg-parchment-50 p-2 text-gold-600 transition-colors hover:border-accent hover:bg-parchment-100 hover:text-accent">
								<Info size={20} aria-hidden="true" />
								<span className="sr-only">
									What does <span lang="la">Verba sub manū</span> mean?
								</span>
							</TooltipTrigger>
							<TooltipContent
								placement="bottom right"
								className="z-10 w-72 p-3 text-left text-base shadow-md shadow-ink-900/10"
							>
								<p className="text-ink-700 leading-relaxed">
									<span className="font-semibold text-ink-900">
										&ldquo;Words at hand&rdquo; or &ldquo;words within
										reach.&rdquo;
									</span>{" "}
									The macron on <span className="text-accent">ū</span> marks a
									long vowel — length alone can tell two words apart.
								</p>
							</TooltipContent>
						</Tooltip>
					</div>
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
					lang="la"
				>
					Quaere verba latīna
				</Heading>
				<Search />
			</section>
		</>
	);
}
