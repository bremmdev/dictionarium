import { Button, useAnnounce } from "@bremmdev/m7kit";
import { useRouter } from "@tanstack/react-router";
import { Plus, X } from "lucide-react";
import { useEffect, useEffectEvent, useId, useReducer, useRef } from "react";
import { flushSync } from "react-dom";
import { Lemma } from "#/components/Lemma";
import type { EntryWithSenses } from "#/db/schema";
import { createEntry, suggestEntry, updateEntry } from "#/server/entries";
import {
	type DraftFields,
	entryFormState,
	formReducer,
	initialFormState,
} from "#/utils/entries/form";
import {
	CONJUGATIONS,
	declensionsFor,
	EntryValidationError,
	type FiledPartOfSpeech,
	formatCases,
	GENDERS,
	GOVERNED_CASES,
	hasGoverns,
	hasPassive,
	hasPrincipalParts,
	hasStemClass,
	hasTerminations,
	INFLECTS,
	isPartOfSpeech,
	offeredCases,
	PARTS_OF_SPEECH,
	PASSIVES,
	parseEntryDraft,
	readCases,
	STEM_CLASSES,
	senseGoverns,
	TERMINATIONS,
} from "#/utils/entries/rules";
import type { FiledWord } from "#/utils/entries/homographs";
import { entryLink, homonymLabel } from "#/utils/entries/links";
import { normalizeLemma } from "#/utils/search/rules";
import {
	CHIP,
	ChipGroup,
	FieldError,
	INPUT,
	LABEL,
} from "#/components/admin/Fields";
import { TextLink } from "#/components/TextLink";
import { UiLabel } from "#/components/ui-language/UiLabel";
import { useUiText } from "#/components/ui-language/UiLanguage";

/** The small per-sense buttons that reveal an optional pair of fields. */
const TOGGLE =
	"focus-ring inline-flex items-center gap-1.5 font-semibold text-ink-600 text-label uppercase tracking-[0.18em] hover:text-accent";

/**
 * What the principal-parts input is called and what goes in it, per part of
 * speech. Keyed by what hasPrincipalParts admits — another would be a type
 * error here rather than a field labelled "Genitive" holding something else.
 */
const FILING: Record<
	FiledPartOfSpeech,
	{ legend: string; hint: React.ReactNode; placeholder: string }
> = {
	verb: {
		legend: "Principal parts",
		hint: "The rest of the filing, separated by commas: present, infinitive, perfect, supine.",
		placeholder: "labōrō, labōrāre, labōrāvī, labōrātum",
	},
	noun: {
		legend: "Genitive",
		hint: "The rest of the filing, as a dictionary prints it after the nominative.",
		placeholder: "puellae",
	},
	adjective: {
		legend: "Terminations",
		hint: "The filing as a dictionary prints it, lemma first, separated by commas.",
		placeholder: "bonus, bona, bonum",
	},
	numeral: {
		legend: "Terminations",
		hint: "The filing as a dictionary prints it, lemma first, separated by commas.",
		placeholder: "ūnus, ūna, ūnum",
	},
	pronoun: {
		legend: "Forms",
		hint: (
			<>
				The filing as a dictionary prints it, lemma first: the three genders, or
				the genitive where there are none (<span lang="la">ego, meī</span>).
			</>
		),
		placeholder: "hic, haec, hoc",
	},
};

/**
 * A 3rd-declension adjective has already said how many forms it files with, so
 * the placeholder can show that shape rather than a generic one — and a
 * one-termination adjective in particular is the case where the second form is
 * a genitive, which is worth showing before it is typed wrong.
 */
const ADJECTIVE_FILING_EXAMPLE: Record<string, string> = {
	"1": "vetus, veteris",
	"2": "fortis, forte",
	"3": "ācer, ācris, ācre",
};

/**
 * Checkboxes wearing the same pill, for the one answer on this form that is a
 * set: in takes the accusative *or* the ablative, and a radio can only say one.
 * The value is the canonical string parseEntryDraft keeps, so the draft never
 * holds a spelling the gate would have to rewrite.
 *
 * `compact` is the per-sense size: a small caps legend in the row's own voice
 * rather than a section heading.
 */
function CaseChips({
	legend,
	hint,
	name,
	options,
	value,
	error,
	compact = false,
	firstRef,
	onChange,
}: {
	legend: React.ReactNode;
	hint?: string;
	name: string;
	options: ReadonlyArray<string>;
	value: string;
	error?: string;
	compact?: boolean;
	/** The first chip, for the button that reveals these to leave focus in. */
	firstRef?: (node: HTMLInputElement | null) => void;
	onChange: (value: string) => void;
}) {
	const errorId = `${name}-error`;
	const checked = new Set<string>(readCases(value).cases);

	const toggle = (option: string) => {
		const next = new Set(checked);
		if (next.has(option)) next.delete(option);
		else next.add(option);
		onChange(formatCases(next));
	};

	return (
		<fieldset aria-describedby={error ? errorId : undefined}>
			<legend
				className={
					compact
						? "font-semibold text-ink-600 text-label uppercase tracking-[0.18em]"
						: LABEL
				}
			>
				{legend}
			</legend>
			{hint && <p className="mt-1 text-ink-600 text-sm">{hint}</p>}

			<div className={`${compact ? "mt-1" : "mt-2"} flex flex-wrap gap-2`}>
				{options.map((option, i) => (
					<label key={option} className={CHIP}>
						<input
							type="checkbox"
							className="sr-only"
							name={name}
							value={option}
							checked={checked.has(option)}
							ref={i === 0 ? firstRef : undefined}
							onChange={() => toggle(option)}
						/>
						{option}
					</label>
				))}
			</div>

			{error && <FieldError id={errorId}>{error}</FieldError>}
		</fieldset>
	);
}

/** "cum²": the number the next word filed under these siblings' lemma takes. */
function nextLabel(siblings: Array<FiledWord>) {
	const homonym = Math.max(0, ...siblings.map((s) => s.homonym)) + 1;
	return homonymLabel({
		lemma: siblings[0]?.lemma ?? "",
		homonym,
		homographs: homonym,
	});
}

/** "cum¹ (preposition), cum² (conjunction)", for an announcement. */
function spokenList(words: Array<FiledWord>) {
	return words.map((w) => `${homonymLabel(w)} (${w.partOfSpeech})`).join(", ");
}

/** A filed word, linked to its page and to its own desk. */
function FiledWordItem({ word }: { word: FiledWord }) {
	return (
		<>
			<TextLink {...entryLink(word)} lang="la">
				<Lemma entry={word} />
			</TextLink>{" "}
			<span className="text-ink-600">({word.partOfSpeech})</span>{" "}
			<TextLink to="/admin" search={{ id: word.id }}>
				Edit
				<span className="sr-only"> {homonymLabel(word)}</span>
			</TextLink>
		</>
	);
}

/**
 * The editor's desk: one word at a time.
 *
 * Nothing here decides what is valid. parseEntryDraft does, and this form calls
 * it on submit for the messages only — the same function runs again as
 * createEntry's and updateEntry's validator, where it is the actual gate.
 * Nothing here decides how the draft moves either: formReducer does, so one
 * user action is one named transition rather than a handful of setters that
 * have to agree.
 *
 * What is left is this component's own job: show the fields the chosen part of
 * speech has to answer and hide the ones it must leave NULL, so the shape of
 * the entry is visible before it is submitted rather than explained afterwards
 * by an error.
 *
 * One form, two flows. `entry` is the whole difference: absent, this files a
 * new word; present, it files that one again. A draft is a draft whether it
 * came from Wiktionary, from nothing, or from a row — so the fields, the
 * validation, the focus handling and Quaere are shared rather than reproduced,
 * and what differs is confined to `state.mode`. Which is also why the form is
 * not keyed by the entry and remounted: it has to survive the moment a saved
 * edit turns it back into a new word's desk, banner and all.
 */
export function EntryForm({ entry }: { entry?: EntryWithSenses | null }) {
	const router = useRouter();
	const fieldId = useId();

	const [state, dispatch] = useReducer(formReducer, entry, (from) =>
		from ? entryFormState(from) : initialFormState,
	);
	const { draft, senses, errors, status, lookup, mode, homograph } = state;

	const editing = mode.kind === "edit";

	const meaningRefs = useRef(new Map<number, HTMLInputElement>());
	const exampleRefs = useRef(new Map<number, HTMLInputElement>());
	const caseRefs = useRef(new Map<number, HTMLInputElement>());
	const addSenseRef = useRef<HTMLButtonElement>(null);
	const lemmaRef = useRef<HTMLInputElement>(null);
	const summaryRef = useRef<HTMLDivElement>(null);
	/** Numbers each Quaere press, so the reducer can tell a late answer from the awaited one. */
	const lookupRequest = useRef(0);

	/**
	 * Which word the form is currently showing, as opposed to which one the
	 * route is currently holding. They are the same except for one moment, and
	 * that moment is the reason this is a ref rather than a `key` on the
	 * component: a saved edit empties the desk itself and then sends the route
	 * to /admin, so the entry disappearing from the route is news the form has
	 * already acted on. Re-acting on it would wipe the banner that says so.
	 */
	const shown = useRef(entry?.id ?? null);

	useEffect(() => {
		const id = entry?.id ?? null;
		if (shown.current === id) return;

		// A different word arrived — from an edit link, or from leaving one.
		shown.current = id;
		dispatch({ type: "entry-loaded", entry: entry ?? null });
	}, [entry]);

	useEffect(() => {
		if (state.focusSense === null) return;
		meaningRefs.current.get(state.focusSense)?.focus();
		dispatch({ type: "focus-handled" });
	}, [state.focusSense]);

	useEffect(() => {
		if (state.focusExample === null) return;
		exampleRefs.current.get(state.focusExample)?.focus();
		dispatch({ type: "example-focus-handled" });
	}, [state.focusExample]);

	useEffect(() => {
		if (state.focusCase === null) return;
		caseRefs.current.get(state.focusCase)?.focus();
		dispatch({ type: "case-focus-handled" });
	}, [state.focusCase]);

	// The banners above the form are read out from here rather than being live
	// regions themselves: each is rendered together with its message, and a
	// region that arrives with its text is routinely missed. A new status or
	// lookup is a new object, so each outcome is announced once.
	const announce = useAnnounce();

	const uiText = useUiText();
	// Effect events, so switching the UI language does not announce again.
	const announceSaved = useEffectEvent(() => {
		if (status.kind !== "saved") return;
		announce(
			status.created
				? `${uiText("Additum.", "Added.")} ${homonymLabel(status.entry)} is in the dictionary.`
				: `${uiText("Ēmendātum.", "Updated.")} ${homonymLabel(status.entry)} is filed as it now reads.`,
		);
	});
	useEffect(() => {
		if (status.kind === "saved") announceSaved();
	}, [status]);

	const announceLookup = useEffectEvent(() => {
		if (lookup.kind === "filled") {
			// The filled fields are the confirmation, and they are right there —
			// but only to someone looking at them.
			const homographs =
				lookup.homographOf.length > 0
					? [
							`Also filed under this spelling: ${spokenList(lookup.homographOf)}.`,
						]
					: [];
			announce(
				["Wiktionary filled the form.", ...homographs, ...lookup.warnings].join(
					" ",
				),
			);
		} else if (lookup.kind === "exists") {
			announce(
				`${uiText("Iam inest.", "Already filed.")} Already in the dictionary: ${spokenList(lookup.entries)}.`,
			);
		} else if (lookup.kind === "failed") {
			announce(
				`${uiText("Nihil inventum.", "Nothing found.")} ${lookup.message}`,
			);
		}
	});
	useEffect(() => {
		if (lookup.kind !== "idle") announceLookup();
	}, [lookup]);

	const asks = isPartOfSpeech(draft.partOfSpeech)
		? INFLECTS[draft.partOfSpeech]
		: undefined;

	// What each sense is asked about its case, and which chips it may pick from.
	// The same for every row, because it turns on the entry, not the sense.
	const caseAsked = senseGoverns(draft.partOfSpeech, draft.governs);
	const caseOptions = offeredCases(draft.partOfSpeech, draft.governs);

	const setField = (name: keyof DraftFields) => (value: string) =>
		dispatch({ type: "field", name, value });

	const removeSense = (id: number) => {
		dispatch({ type: "sense-removed", id });
		// This row is about to unmount with focus inside it, so hand focus on
		// rather than letting it fall to <body>.
		addSenseRef.current?.focus();
	};

	/**
	 * Fills the form from Wiktionary and stops there. Everything it writes is a
	 * suggestion to be read: it replaces the draft rather than merging into it,
	 * so what is on screen afterwards is one word's filing and not two halves of
	 * different ones.
	 */
	const handleLookup = async () => {
		if (lookup.kind === "pending" || draft.lemma.trim() === "") return;

		const request = ++lookupRequest.current;
		dispatch({ type: "lookup-started", request });

		try {
			const result = await suggestEntry({
				data: {
					lemma: draft.lemma,
					partOfSpeech: draft.partOfSpeech,
					editing: mode.kind === "edit" ? mode.id : undefined,
				},
			});
			dispatch(
				result.kind === "exists"
					? { type: "lookup-exists", request, entries: result.entries }
					: {
							type: "lookup-filled",
							request,
							suggestion: result.suggestion,
							homographOf: result.homographOf,
						},
			);
		} catch (err) {
			dispatch({
				type: "lookup-failed",
				request,
				message:
					err instanceof Error ? err.message : "Wiktionary could not be read.",
			});
		}
		// Focus stays in the lemma field either way: a lookup that found nothing
		// is usually a spelling to fix, and one that worked has filled the fields
		// the editor is about to read. Both outcomes are announced.
	};

	/**
	 * Files the draft. `asHomograph` is the editor's say-so that a lemma already
	 * on file is a new word here. Resolves true once the word is filed.
	 */
	const file = async (asHomograph: boolean) => {
		if (status.kind === "pending") return false;

		const filing = {
			...draft,
			homograph: asHomograph,
			// Named rather than spread: `id` and `showExamples` are this form's own
			// bookkeeping and have no business crossing to the server. Anything a
			// sense actually carries has to be listed here — a column added to the
			// row and forgotten in this line is a column that silently saves empty.
			senses: senses.map(
				({ meaningEn, usage, governs, exampleLa, exampleEn }) => ({
					meaningEn,
					usage,
					governs,
					exampleLa,
					exampleEn,
				}),
			),
		};

		try {
			parseEntryDraft(filing);
		} catch (err) {
			if (!(err instanceof EntryValidationError)) throw err;

			// Every message at once, at the top, with focus moved to it: a form
			// this long can put its first problem above the fold and its second
			// below it. Focus is what reads the messages out, so they have to be
			// rendered before it lands — a plain dispatch would only render them
			// after this handler, into a summary already focused and read empty.
			flushSync(() => dispatch({ type: "submit-invalid", fields: err.fields }));
			summaryRef.current?.focus();
			return false;
		}

		dispatch({ type: "submit-started" });

		try {
			const result =
				mode.kind === "edit"
					? await updateEntry({ data: { ...filing, id: mode.id } })
					: await createEntry({ data: filing });

			// Nothing was written: the lemma is other words' too, and only the
			// editor can say this is a new one. The question is read out by focus.
			if (result.kind === "unconfirmed") {
				flushSync(() =>
					dispatch({ type: "submit-unconfirmed", siblings: result.siblings }),
				);
				summaryRef.current?.focus();
				return false;
			}

			// Ahead of the dispatch, because the dispatch is what empties the desk
			// and drops it back to `create`: from here on the form is showing no
			// word, and the navigation below must not be read as news.
			shown.current = null;
			dispatch({ type: "submit-succeeded", entry: result.entry });

			// The desk is a new word's again, so the URL has to stop naming the old
			// one — the heading above the form reads from it. Replace rather than
			// push: an emptied form is not a place to go Back to.
			if (mode.kind === "edit") {
				await router.navigate({ to: "/admin", search: {}, replace: true });
			}

			// The word count on the home page comes from a loader, and it is cached
			// until something says otherwise. So is the entry the detail page just
			// showed, and this save is what makes it wrong. This is that something.
			await router.invalidate();
			return true;
		} catch (err) {
			flushSync(() =>
				dispatch({
					type: "submit-failed",
					message:
						err instanceof Error
							? err.message
							: "That entry could not be saved.",
				}),
			);
			summaryRef.current?.focus();
			return false;
		}
	};

	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		file(homograph);
	};

	/** "File as cum²": the say-so, and the save it was asked for. */
	const confirmHomograph = async () => {
		dispatch({ type: "homograph-confirmed" });
		// The button goes with the question, so focus waits in the emptied lemma.
		if (await file(true)) {
			lemmaRef.current?.focus();
		}
	};

	// An edit keeping its lemma keeps its number; anything else files as the next one.
	const keepsNumber = editing && entry?.lemma === draft.lemma;

	const problems = Object.values(errors);
	const searchKey = normalizeLemma(draft.lemma);

	return (
		<form className="space-y-10" onSubmit={handleSubmit} noValidate>
			{/* One place for every outcome. None of it is a live region: the saved
			    banner and both lookup outcomes are announced (see the effects
			    above), and the problems are read out by focus moving here. */}
			<div ref={summaryRef} tabIndex={-1} className="focus-ring space-y-4">
				{status.kind === "saved" && (
					<div className="rounded-lg border border-parchment-300 bg-parchment-100 px-4 py-3">
						<span className="font-bold text-accent">
							{status.created ? (
								<UiLabel la="Additum." en="Added." gloss={null} />
							) : (
								<UiLabel la="Ēmendātum." en="Updated." gloss={null} />
							)}
						</span>{" "}
						<TextLink {...entryLink(status.entry)} lang="la">
							<Lemma entry={status.entry} />
						</TextLink>{" "}
						<span className="text-ink-600">
							{status.created
								? "is in the dictionary."
								: "is filed as it now reads."}
						</span>
					</div>
				)}

				{status.kind === "unconfirmed" && (
					<div className="rounded-lg border border-accent bg-parchment-100 px-4 py-3">
						<p className="font-bold text-accent">
							<UiLabel la="Iam inest." en="Already filed." gloss={null} />
						</p>
						<p className="mt-2 text-ink-700 text-sm">
							<span lang="la">{status.siblings[0]?.lemma}</span> is already
							filed as:
						</p>
						<ul className="mt-1 list-disc space-y-1 pl-5 text-ink-700 text-sm">
							{status.siblings.map((word) => (
								<li key={word.id}>
									<FiledWordItem word={word} />
								</li>
							))}
						</ul>
						<p className="mt-3 text-ink-700 text-sm">
							If this is a different word spelled the same way, file it under
							the next number. Words spelled alike are told apart by part of
							speech, conjugation, declension or gender.
						</p>
						<Button
							type="button"
							variant="secondary"
							className="mt-3"
							onClick={confirmHomograph}
						>
							File as{" "}
							<span lang="la" className="ml-1">
								{nextLabel(status.siblings)}
							</span>
						</Button>
					</div>
				)}

				{(problems.length > 0 || status.kind === "failed") && (
					<div className="rounded-lg border border-accent bg-parchment-100 px-4 py-3">
						<p className="font-bold text-accent">
							<UiLabel la="Nōn licet." en="Not saved." gloss={null} />
						</p>
						<ul className="mt-2 list-disc space-y-1 pl-5 text-ink-700 text-sm">
							{status.kind === "failed" && <li>{status.message}</li>}
							{problems.map((problem) => (
								<li key={problem}>{problem}</li>
							))}
						</ul>
					</div>
				)}

				{/* With nothing to warn about there is nothing to show, and nothing
				    is rendered: an empty summary self-collapses, and one holding an
				    invisible block does not, which is a 40px hole under the heading
				    that nobody can see the reason for. */}
				{lookup.kind === "filled" && lookup.warnings.length > 0 && (
					<ul className="list-disc space-y-1 rounded-lg border border-parchment-300 bg-parchment-100 py-3 pr-4 pl-9 text-ink-700 text-sm">
						{lookup.warnings.map((warning) => (
							<li key={warning}>{warning}</li>
						))}
					</ul>
				)}

				{/* The fill is a word still to file, and these are the ones it skipped. */}
				{lookup.kind === "filled" && lookup.homographOf.length > 0 && (
					<div className="rounded-lg border border-parchment-300 bg-parchment-100 px-4 py-3 text-ink-700 text-sm">
						<p>Also filed under this spelling:</p>
						<ul className="mt-1 list-disc space-y-1 pl-5">
							{lookup.homographOf.map((word) => (
								<li key={word.id}>
									<FiledWordItem word={word} />
								</li>
							))}
						</ul>
						{!keepsNumber && (
							<p className="mt-2">
								<strong className="font-semibold">
									{editing ? (
										<UiLabel la="Ēmenda" en="Save" gloss={null} />
									) : (
										<UiLabel la="Adde" en="Add" gloss={null} />
									)}
								</strong>{" "}
								files this one as{" "}
								<span lang="la" className="font-bold">
									{nextLabel(lookup.homographOf)}
								</span>
								.
							</p>
						)}
					</div>
				)}

				{lookup.kind === "exists" && (
					<div className="rounded-lg border border-accent bg-parchment-100 px-4 py-3">
						<p className="font-bold text-accent">
							<UiLabel la="Iam inest." en="Already filed." gloss={null} />
						</p>
						<p className="mt-2 text-ink-700 text-sm">
							Already in the dictionary under this spelling:
						</p>
						<ul className="mt-1 list-disc space-y-1 pl-5 text-ink-700 text-sm">
							{lookup.entries.map((word) => (
								<li key={word.id}>
									<FiledWordItem word={word} />
								</li>
							))}
						</ul>
					</div>
				)}

				{lookup.kind === "failed" && (
					<div className="rounded-lg border border-accent bg-parchment-100 px-4 py-3">
						<p className="font-bold text-accent">
							<UiLabel la="Nihil inventum." en="Nothing found." gloss={null} />
						</p>
						<p className="mt-2 text-ink-700 text-sm">{lookup.message}</p>
					</div>
				)}
			</div>

			<div className="space-y-2">
				<label htmlFor={`${fieldId}-lemma`} className={LABEL}>
					Lemma
				</label>
				<p className="text-ink-600 text-sm">
					The headword with its macrons: the first principal part of a verb, the
					nominative of a noun, the word itself otherwise.{" "}
					<strong className="font-semibold">
						<UiLabel la="Quaere" en="Search" gloss={null} />
					</strong>{" "}
					fills the rest of the form from Wiktionary, replacing whatever is in
					it.
				</p>
				<div className="flex flex-wrap items-start gap-3">
					<input
						id={`${fieldId}-lemma`}
						ref={lemmaRef}
						type="text"
						lang="la"
						autoComplete="off"
						spellCheck={false}
						placeholder="labōrō"
						className={`${INPUT} min-w-48 flex-1 font-bold text-xl tracking-wide`}
						aria-invalid={errors.lemma !== undefined}
						aria-describedby={
							errors.lemma === undefined
								? `${fieldId}-lemma-key`
								: `${fieldId}-lemma-error`
						}
						value={draft.lemma}
						onChange={(e) => setField("lemma")(e.target.value)}
					/>

					{/* Three corrections to the secondary button, all of them about
					    what disabled looks like. Its hover tint applies to a disabled
					    button too, which offers a press that cannot happen; its spinner
					    is painted in the inverse foreground, which on this surface is
					    parchment on parchment; and a button disabled because it is
					    working would otherwise wear the fade that says unavailable over
					    the spinner that says wait. */}
					<Button
						type="button"
						variant="secondary"
						className={`uppercase disabled:hover:bg-accent/5 [&_svg]:text-accent ${
							lookup.kind === "pending" ? "disabled:opacity-100" : ""
						}`}
						isLoading={lookup.kind === "pending"}
						disabled={draft.lemma.trim() === "" || lookup.kind === "pending"}
						onClick={handleLookup}
					>
						<UiLabel
							la="Quaere"
							en="Search"
							gloss="look this word up on Wiktionary and fill the form"
						/>
					</Button>
				</div>
				{/* lemma_plain is derived, never typed — showing it is the cheapest way
				    to say so, and it is the key every search actually matches on. */}
				{searchKey !== "" && errors.lemma === undefined && (
					<p id={`${fieldId}-lemma-key`} className="text-ink-600 text-sm">
						Searchable as <span className="font-bold">{searchKey}</span>
					</p>
				)}
				{errors.lemma && (
					<FieldError id={`${fieldId}-lemma-error`}>{errors.lemma}</FieldError>
				)}
			</div>

			<ChipGroup
				legend="Part of speech"
				name={`${fieldId}-part-of-speech`}
				options={PARTS_OF_SPEECH}
				value={draft.partOfSpeech}
				error={errors.partOfSpeech}
				onChange={setField("partOfSpeech")}
			/>

			{draft.partOfSpeech === "" ? (
				<p className="text-ink-600">
					Pick a part of speech and the fields it has to answer appear here.
				</p>
			) : (
				<div className="space-y-8 border-parchment-300 border-l-2 pl-6">
					{asks === "declension" && (
						<ChipGroup
							legend="Declension"
							hint="How the word inflects. indeclinable is an answer, not an absence."
							name={`${fieldId}-declension`}
							// Only the declensions this part of speech files under: a noun
							// is never offered `1-2`, an adjective never `4`.
							options={declensionsFor(draft.partOfSpeech)}
							value={draft.declension}
							error={errors.declension}
							onChange={setField("declension")}
						/>
					)}

					{/* The follow-up to declension, and it appears the moment `3` is
					    picked: acer, fortis and vetus are all third-declension
					    adjectives and file with three, two and one form. Nothing else
					    is asked, so nothing else shows this. */}
					{hasTerminations(draft.partOfSpeech, draft.declension) && (
						<ChipGroup
							legend="Terminations"
							hint="How many forms it files with: 3 is acer, acris, acre; 2 is fortis, forte; 1 is vetus, veteris."
							name={`${fieldId}-terminations`}
							options={TERMINATIONS}
							value={draft.terminations}
							error={errors.terminations}
							onChange={setField("terminations")}
						/>
					)}

					{hasStemClass(draft.partOfSpeech, draft.declension) && (
						<ChipGroup
							legend="Stem"
							hint={
								<>
									An i-stem takes <span lang="la">-ium</span> in the genitive
									plural: <span lang="la">urbs, urbium</span>, but{" "}
									<span lang="la">pater, patrum</span>. Most 3rd-declension
									adjectives are i-stems; <span lang="la">vetus</span> is not.
								</>
							}
							name={`${fieldId}-stem-class`}
							options={STEM_CLASSES}
							value={draft.stemClass}
							error={errors.stemClass}
							onChange={setField("stemClass")}
						/>
					)}

					{asks === "conjugation" && (
						<ChipGroup
							legend="Conjugation"
							hint="How the word inflects. irregular is an answer, not an absence."
							name={`${fieldId}-conjugation`}
							options={CONJUGATIONS}
							value={draft.conjugation}
							error={errors.conjugation}
							onChange={setField("conjugation")}
						/>
					)}

					{hasPassive(draft.partOfSpeech, draft.conjugation) && (
						<ChipGroup
							legend="Passive"
							hint={
								<>
									personal if it takes an object: <span lang="la">dūcor</span>,
									"I am led". impersonal if not, 3rd singular only:{" "}
									<span lang="la">venītur, ventum est</span>. none for a
									deponent or <span lang="la">salveō</span>.
								</>
							}
							name={`${fieldId}-passive`}
							options={PASSIVES}
							value={draft.passive}
							error={errors.passive}
							onChange={setField("passive")}
						/>
					)}

					{draft.partOfSpeech === "noun" && (
						<ChipGroup
							legend="Gender"
							hint="m masculine, f feminine, n neuter."
							name={`${fieldId}-gender`}
							options={GENDERS}
							value={draft.gender}
							error={errors.gender}
							onChange={setField("gender")}
						/>
					)}

					{hasPrincipalParts(draft.partOfSpeech, draft.declension) && (
						<div className="space-y-2">
							<label htmlFor={`${fieldId}-principal-parts`} className={LABEL}>
								{FILING[draft.partOfSpeech].legend}
							</label>
							<p className="text-ink-600 text-sm">
								{FILING[draft.partOfSpeech].hint}
							</p>
							<input
								id={`${fieldId}-principal-parts`}
								type="text"
								lang="la"
								autoComplete="off"
								spellCheck={false}
								placeholder={
									draft.partOfSpeech === "adjective"
										? (ADJECTIVE_FILING_EXAMPLE[draft.terminations] ??
											FILING.adjective.placeholder)
										: FILING[draft.partOfSpeech].placeholder
								}
								className={`${INPUT} italic`}
								aria-invalid={errors.principalParts !== undefined}
								aria-describedby={
									errors.principalParts === undefined
										? undefined
										: `${fieldId}-principal-parts-error`
								}
								value={draft.principalParts}
								onChange={(e) => setField("principalParts")(e.target.value)}
							/>
							{errors.principalParts && (
								<FieldError id={`${fieldId}-principal-parts-error`}>
									{errors.principalParts}
								</FieldError>
							)}
						</div>
					)}
					{/* A preposition's filing is its case, the way a noun's includes
					    its gender. Ticking a second one is what makes each sense
					    below say which of the two it takes. */}
					{hasGoverns(draft.partOfSpeech) && (
						<CaseChips
							legend="Governs"
							hint="The case or cases it takes: ad the accusative; in the accusative (motion into) or the ablative (place in)."
							name={`${fieldId}-governs`}
							options={GOVERNED_CASES}
							value={draft.governs}
							error={errors.governs}
							onChange={setField("governs")}
						/>
					)}
				</div>
			)}

			<fieldset className="space-y-4">
				<legend className={LABEL}>Senses</legend>
				<p className="text-ink-600 text-sm">
					One row per genuinely distinct meaning, the first being the core one.
					Commas within a sense, rows between senses.
					{caseAsked === "required" &&
						" This preposition takes more than one case, so each sense says which."}
					{editing &&
						" Saving replaces every sense this word has with the rows below, so position here is the rank it is filed under."}
				</p>

				<ol className="space-y-3">
					{senses.map((sense, i) => {
						const meaningError = errors[`senses.${i}.meaningEn`];
						const exampleLaError = errors[`senses.${i}.exampleLa`];
						const exampleEnError = errors[`senses.${i}.exampleEn`];
						const governsError = errors[`senses.${i}.governs`];

						// Required chips are always on screen; optional ones only once
						// revealed, the way the examples are.
						const showCase =
							caseAsked === "required" ||
							(caseAsked === "optional" && sense.showCase);

						return (
							<li
								key={sense.id}
								className="flex gap-4 rounded-lg border border-parchment-200 bg-parchment-100 p-4"
							>
								{/* The rank, shown the way the detail page shows it — it is
								    position in this list, so it is not editable. */}
								<span className="mt-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-300 font-bold text-ink-900 text-sm tabular-nums">
									{i + 1}
								</span>

								<div className="flex-1 space-y-3">
									<div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
										<div>
											<label
												htmlFor={`${fieldId}-meaning-${sense.id}`}
												className="sr-only"
											>
												Meaning of sense {i + 1}
											</label>
											<input
												id={`${fieldId}-meaning-${sense.id}`}
												ref={(node) => {
													if (node) meaningRefs.current.set(sense.id, node);
													else meaningRefs.current.delete(sense.id);
												}}
												type="text"
												autoComplete="off"
												placeholder="to work, labour"
												className={INPUT}
												aria-invalid={meaningError !== undefined}
												aria-describedby={
													meaningError === undefined
														? undefined
														: `${fieldId}-meaning-${sense.id}-error`
												}
												value={sense.meaningEn}
												onChange={(e) =>
													dispatch({
														type: "sense-changed",
														id: sense.id,
														patch: { meaningEn: e.target.value },
													})
												}
											/>
											{meaningError && (
												<FieldError id={`${fieldId}-meaning-${sense.id}-error`}>
													{meaningError}
												</FieldError>
											)}
										</div>

										<div>
											<label
												htmlFor={`${fieldId}-usage-${sense.id}`}
												className="sr-only"
											>
												Usage label for sense {i + 1} (optional)
											</label>
											<input
												id={`${fieldId}-usage-${sense.id}`}
												type="text"
												autoComplete="off"
												placeholder="usage (optional)"
												className={INPUT}
												value={sense.usage}
												onChange={(e) =>
													dispatch({
														type: "sense-changed",
														id: sense.id,
														patch: { usage: e.target.value },
													})
												}
											/>
										</div>
									</div>

									{/* Offers only what this sense may pick: the entry's own
									    cases for a preposition, all four for a verb. Unticking
									    a case on the entry takes it off here in the same pass. */}
									{showCase && (
										<CaseChips
											compact
											legend={
												<>
													Takes
													<span className="sr-only">
														{" "}
														(the case sense {i + 1} takes)
													</span>
												</>
											}
											name={`${fieldId}-governs-${sense.id}`}
											options={caseOptions}
											value={sense.governs}
											error={governsError}
											firstRef={(node) => {
												if (node) caseRefs.current.set(sense.id, node);
												else caseRefs.current.delete(sense.id);
											}}
											onChange={(governs) =>
												dispatch({
													type: "sense-changed",
													id: sense.id,
													patch: { governs },
												})
											}
										/>
									)}

									{sense.showExamples && (
										<div className="grid gap-3 sm:grid-cols-2">
											<div>
												<label
													htmlFor={`${fieldId}-example-la-${sense.id}`}
													className="sr-only"
												>
													Latin example for sense {i + 1}
												</label>
												<input
													id={`${fieldId}-example-la-${sense.id}`}
													ref={(node) => {
														if (node) exampleRefs.current.set(sense.id, node);
														else exampleRefs.current.delete(sense.id);
													}}
													type="text"
													lang="la"
													autoComplete="off"
													spellCheck={false}
													placeholder="magnā cum laude"
													className={`${INPUT} italic`}
													aria-invalid={exampleLaError !== undefined}
													aria-describedby={
														exampleLaError === undefined
															? undefined
															: `${fieldId}-example-la-${sense.id}-error`
													}
													value={sense.exampleLa}
													onChange={(e) =>
														dispatch({
															type: "sense-changed",
															id: sense.id,
															patch: { exampleLa: e.target.value },
														})
													}
												/>
												{exampleLaError && (
													<FieldError
														id={`${fieldId}-example-la-${sense.id}-error`}
													>
														{exampleLaError}
													</FieldError>
												)}
											</div>

											<div>
												<label
													htmlFor={`${fieldId}-example-en-${sense.id}`}
													className="sr-only"
												>
													English translation of the example for sense {i + 1}
												</label>
												<input
													id={`${fieldId}-example-en-${sense.id}`}
													type="text"
													autoComplete="off"
													placeholder="with great praise"
													className={INPUT}
													aria-invalid={exampleEnError !== undefined}
													aria-describedby={
														exampleEnError === undefined
															? undefined
															: `${fieldId}-example-en-${sense.id}-error`
													}
													value={sense.exampleEn}
													onChange={(e) =>
														dispatch({
															type: "sense-changed",
															id: sense.id,
															patch: { exampleEn: e.target.value },
														})
													}
												/>
												{exampleEnError && (
													<FieldError
														id={`${fieldId}-example-en-${sense.id}-error`}
													>
														{exampleEnError}
													</FieldError>
												)}
											</div>
										</div>
									)}

									<div className="flex flex-wrap gap-x-6 gap-y-2">
										{/* Off by default and revealed per sense: most senses carry
										    no example, and two empty inputs on every row is a wall.
										    Hiding clears, so what is off screen is never also
										    on its way to the database. */}
										<button
											type="button"
											onClick={() =>
												dispatch({
													type: sense.showExamples
														? "sense-examples-hidden"
														: "sense-examples-shown",
													id: sense.id,
												})
											}
											className={TOGGLE}
										>
											{sense.showExamples ? (
												<X className="h-3 w-3" aria-hidden="true" />
											) : (
												<Plus className="h-3 w-3" aria-hidden="true" />
											)}
											{sense.showExamples ? "Remove example" : "Add example"}
											<span className="sr-only"> for sense {i + 1}</span>
										</button>

										{/* The same bargain for a verb's case: most senses take
										    none worth marking, so the chips wait to be asked for,
										    and closing them clears the answer. A preposition that
										    asks every sense has no toggle — its chips never hide. */}
										{caseAsked === "optional" && (
											<button
												type="button"
												onClick={() =>
													dispatch({
														type: sense.showCase
															? "sense-case-hidden"
															: "sense-case-shown",
														id: sense.id,
													})
												}
												className={TOGGLE}
											>
												{sense.showCase ? (
													<X className="h-3 w-3" aria-hidden="true" />
												) : (
													<Plus className="h-3 w-3" aria-hidden="true" />
												)}
												{sense.showCase ? "Remove case" : "Add case"}
												<span className="sr-only"> for sense {i + 1}</span>
											</button>
										)}
									</div>
								</div>

								{/* An entry needs at least one sense, so the last row has
								    nothing to remove. */}
								{senses.length > 1 && (
									<button
										type="button"
										onClick={() => removeSense(sense.id)}
										className="focus-ring mt-1 h-8 w-8 shrink-0 rounded-full text-ink-600 hover:bg-parchment-200 hover:text-accent"
									>
										<X className="mx-auto h-4 w-4" aria-hidden="true" />
										<span className="sr-only">Remove sense {i + 1}</span>
									</button>
								)}
							</li>
						);
					})}
				</ol>

				<button
					type="button"
					ref={addSenseRef}
					onClick={() => dispatch({ type: "sense-added" })}
					className="focus-ring inline-flex items-center gap-2 rounded-full border border-parchment-300 px-4 py-2 font-semibold text-accent text-sm uppercase tracking-[0.18em] hover:border-accent"
				>
					<Plus className="h-4 w-4" aria-hidden="true" />
					Add sense
				</button>
			</fieldset>

			<div className="space-y-2">
				<label htmlFor={`${fieldId}-notes`} className={LABEL}>
					Notes <span className="text-ink-600 lowercase">(optional)</span>
				</label>
				<p className="text-ink-600 text-sm">
					Anything the columns cannot hold as an enum — “suppletive”, or the
					grammar behind a filing decision.
				</p>
				<textarea
					id={`${fieldId}-notes`}
					rows={3}
					className={INPUT}
					value={draft.notes}
					onChange={(e) => setField("notes")(e.target.value)}
				/>
			</div>

			<div className="flex flex-wrap items-center gap-6">
				<Button
					type="submit"
					variant="primary"
					className="uppercase"
					isLoading={status.kind === "pending"}
				>
					{editing ? (
						<UiLabel la="Ēmenda" en="Save" gloss="save changes" />
					) : (
						<UiLabel la="Adde" en="Add" gloss="add entry" />
					)}
				</Button>

				{/* The way back out of an edit without making one. A create has no
				    equivalent: there is no word it came from. */}
				{editing && entry && <TextLink {...entryLink(entry)}>Cancel</TextLink>}
			</div>
		</form>
	);
}
