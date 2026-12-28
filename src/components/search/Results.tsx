import { useAnnounce } from "@bremmdev/m7kit";
import { Fragment, useEffect, useId, useRef } from "react";
import { Heading } from "#/components/Heading";
import { LatinWord } from "#/components/LatinWord";
import { TextLink } from "#/components/TextLink";
import type { SearchOutcome, SearchResult } from "#/server/search";
import type { Suggestion } from "#/utils/search/suggestions";
import { MIN_QUERY_LENGTH } from "#/utils/search/rules";
import { EntryCard } from "./EntryCard";
import { UiLabel } from "#/components/ui-language/UiLabel";

type ResultsProps = {
	outcome: SearchOutcome;
	/** Following a suggestion unmounts its link, so the caller gets focus back. */
	onSuggestion: () => void;
	isFetching: boolean;
	query: string;
};

const orList = new Intl.ListFormat("en", { type: "disjunction" });

/** What a screen reader hears once a search lands. */
function announcementFor(outcome: SearchOutcome, query: string) {
	switch (outcome.state) {
		case "idle":
			return "";
		case "tooShort":
			return `Type at least ${MIN_QUERY_LENGTH} letters to search.`;
		case "miss": {
			const said = `0 results for ${query}.`;
			if (outcome.suggestions.length === 0) return said;
			const spoken = outcome.suggestions.map(({ text, of }) =>
				of ? `${text}, a form of ${of}` : text,
			);
			return `${said} Did you mean ${orList.format(spoken)}?`;
		}
		case "found": {
			const shown = outcome.results.length + outcome.others.length;
			let said = outcome.cut
				? `${shown} of ${outcome.matchCount.toLocaleString()} results for ${query}. Keep typing to narrow the list.`
				: `${shown} ${shown === 1 ? "result" : "results"} for ${query}.`;
			const formCount = outcome.results.filter(
				(r) => r.match === "form",
			).length;
			if (formCount > 0) {
				said += ` ${formCount} ${formCount === 1 ? "matches" : "match"} it as a form.`;
			}
			return said;
		}
	}
}

export function Results({
	outcome,
	onSuggestion,
	isFetching,
	query,
}: ResultsProps) {
	const trimmed = query.trim();
	const othersId = useId();

	// Announce the outcome, never the in-between. Firing on every keystroke of a
	// pending search would just talk over the user.
	const announcement = isFetching ? "" : announcementFor(outcome, trimmed);

	// Through M7KIT's shared announcer, so it cannot talk over another message
	// on the page. Only a change is news: the outcome the page loaded with is
	// already on screen. The id drops a count still waiting when the next search
	// lands, so quick searches announce only the last.
	const announce = useAnnounce();
	const announcementId = useId();
	const announced = useRef(announcement);
	useEffect(() => {
		if (announcement === announced.current) return;
		announced.current = announcement;
		if (announcement !== "") announce(announcement, { id: announcementId });
	}, [announcement, announce, announcementId]);

	return (
		<div className={`${isFetching ? "animate-pulse" : ""}`}>
			{outcome.state === "idle" && (
				<p className="text-center text-ink-600 text-lg">
					Search{" "}
					<span className="font-semibold text-ink-900">
						{outcome.words.toLocaleString()}{" "}
						{outcome.words === 1 ? "word" : "words"}
					</span>
					. Macrons are optional — <span lang="la">villa</span> finds{" "}
					<span lang="la">vīlla</span>.
				</p>
			)}

			{outcome.state === "tooShort" && (
				<p className="text-center text-ink-600 text-lg">
					Keep going — at least {MIN_QUERY_LENGTH} letters are needed to search.
				</p>
			)}

			{outcome.state === "miss" && !isFetching && (
				<>
					<p className="text-center text-lg">
						<span className="font-bold text-accent">
							<UiLabel la="Nihil inventum." en="Nothing found." gloss={null} />
						</span>{" "}
						<span className="text-ink-600">
							No entries match &ldquo;{trimmed}&rdquo;.
						</span>
					</p>
					{outcome.suggestions.length > 0 && (
						<Suggestions
							suggestions={outcome.suggestions}
							onSuggestion={onSuggestion}
						/>
					)}
				</>
			)}

			{outcome.state === "found" && (
				<>
					{outcome.cut && (
						<p className="mb-3 text-center text-ink-600 text-lg">
							Showing{" "}
							<span className="font-semibold text-ink-900">
								{outcome.results.length + outcome.others.length} of{" "}
								{outcome.matchCount.toLocaleString()}
							</span>{" "}
							results. Keep typing to narrow the list.
						</p>
					)}

					<ResultList results={outcome.results} query={trimmed} />

					{outcome.others.length > 0 && (
						<>
							<Heading
								variant="h4"
								as="h3"
								weight="normal"
								id={othersId}
								className="mt-6 mb-3 text-ink-700"
							>
								Other words containing <LatinWord>{trimmed}</LatinWord>
							</Heading>
							<ResultList
								results={outcome.others}
								query={trimmed}
								labelledBy={othersId}
							/>
						</>
					)}
				</>
			)}
		</div>
	);
}

function Suggestions({
	suggestions,
	onSuggestion,
}: {
	suggestions: Array<Suggestion>;
	onSuggestion: () => void;
}) {
	return (
		<p className="mt-3 text-center text-ink-600 text-lg">
			Did you mean{" "}
			{suggestions.map(({ text, of }, i) => (
				<Fragment key={`${text}|${of ?? ""}`}>
					{i > 0 && (i === suggestions.length - 1 ? " or " : ", ")}
					<TextLink
						to="/"
						search={{ q: text }}
						resetScroll={false}
						onClick={onSuggestion}
						lang="la"
					>
						{text}
					</TextLink>
					{of && (
						<>
							{" "}
							(<span className="sr-only">a form of </span>
							<span lang="la">{of}</span>)
						</>
					)}
				</Fragment>
			))}
			?
		</p>
	);
}

function ResultList({
	results,
	query,
	labelledBy,
}: {
	results: Array<SearchResult>;
	query: string;
	labelledBy?: string;
}) {
	return (
		<ul
			aria-labelledby={labelledBy}
			className="divide-y divide-parchment-200 rounded-sm border border-parchment-200 bg-surface-subtle/50"
		>
			{results.map((entry) => (
				<li key={entry.id}>
					<EntryCard entry={entry} query={query} />
				</li>
			))}
		</ul>
	);
}
