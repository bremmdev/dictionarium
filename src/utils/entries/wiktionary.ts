/**
 * English Wiktionary as a research assistant.
 *
 * Give it what you can read off a page — `puella`, `ambulo` — and it works out
 * the rest of the filing described in vault/schema.md: the macronned lemma, the
 * principal parts, gender, declension, conjugation, and every sense Wiktionary
 * lists, in its order — its first sense becomes rank 1.
 *
 * Two callers share it. scripts/enrich-entries.ts prints rows to paste or write
 * straight to the database; the suggestEntry RPC hands the admin form a filled
 * draft. Neither treats what comes back as an oracle: Wiktionary's senses are
 * rarely the ones you would write yourself, and it lists far more of them than a
 * learner's dictionary wants. The script says so in its footer, and the form
 * fills the fields but never submits them — a person still reads every one.
 *
 * A page can hold several Latin words under one spelling (`capio` is both a verb
 * and a noun; `bonus` an adjective and a noun), so a lookup can be pinned to a
 * part of speech. Unpinned, it takes the first and says which others it saw.
 */
import type { DraftFields, EntrySuggestion } from "#/utils/entries/form";
import { type Identity, sameWord } from "#/utils/entries/homographs";
import {
	CONJUGATIONS,
	declensionsFor,
	formatCases,
	GENDERS,
	GOVERNED_CASES,
	hasGoverns,
	hasPassive,
	hasPrincipalParts,
	hasStemClass,
	hasTerminations,
	INFLECTS,
	isConjugation,
	isDeclensionFor,
	isGender,
	isPartOfSpeech,
	isPassive,
	isStemClass,
	isTerminations,
	PASSIVES,
	readCases,
	STEM_CLASSES,
	senseGoverns,
	TERMINATIONS,
	theCases,
} from "#/utils/entries/rules";
import { normalizeLemma } from "#/utils/search/rules";

const API = "https://en.wiktionary.org/w/api.php";
/** Wikimedia asks scripts to identify themselves and link somewhere contactable. */
const USER_AGENT =
	"dictionarium-enrich/0.1 (+https://github.com/bremmdev/dictionarium)";
/** Wikimedia throttles bursts hard — a second between requests keeps us welcome. */
const THROTTLE_MS = 1000;

export type WiktionarySense = {
	meaningEn: string;
	/** 'medical', 'military', 'poetic' — a label on this sense only. */
	usage?: string;
	/** The case this sense takes, canonical: noceō's "dative", in's "accusative". */
	governs?: string;
};

export type WiktionaryRow = {
	lemma: string;
	lemmaPlain: string;
	partOfSpeech: string;
	principalParts?: string;
	gender?: string;
	declension?: string;
	terminations?: string;
	stemClass?: string;
	conjugation?: string;
	/** Regular verbs only: 'personal' | 'impersonal' | 'none'. */
	passive?: string;
	/** Prepositions only: the cases the headword line lists, canonical. */
	governs?: string;
	notes?: string;
	/** Position is the rank, so Wiktionary's own order is the dictionary order. */
	senses: Array<WiktionarySense>;
};

export type LookupSpec = {
	lemma: string;
	/** `capio#verb` on the command line, the part-of-speech chips in the form. */
	partOfSpeech?: string;
	/**
	 * Whether that is a pin or a preference. On the command line it is a pin:
	 * asking for a section that is not there is a mistake worth stopping for.
	 * The form only prefers, because its chips hold whatever the last fill wrote
	 * into them and a radio cannot be unpicked — a pin there would mean looking
	 * up a verb once left you unable to look up a noun.
	 */
	pinned?: boolean;
	/** Words already filed under this spelling: a section matching one is not offered again. */
	taken?: Array<Identity>;
};

/** Every word on this page is already filed, so there is nothing new to suggest. */
export class AlreadyFiled extends Error {
	constructor() {
		super("Every word Wiktionary has under this spelling is already filed.");
	}
}

/**
 * Wiktionary will happily list twenty senses for a common verb. Past the first
 * handful they are dialect, Medieval and New Latin — noise for a reader here,
 * and a wall of text to cut down by hand.
 */
const MAX_SENSES = 8;

/* ------------------------------------------------------------------- text */

const NAMED_ENTITIES: Record<string, string> = {
	amp: "&",
	apos: "'",
	gt: ">",
	lt: "<",
	nbsp: " ",
	quot: '"',
};

function decodeEntities(html: string) {
	return html
		.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
		.replace(/&#x([0-9a-f]+);/gi, (_, n) =>
			String.fromCodePoint(Number.parseInt(n, 16)),
		)
		.replace(/&(amp|apos|gt|lt|nbsp|quot);/g, (_, n) => NAMED_ENTITIES[n]);
}

/** Flattens a fragment of Wiktionary HTML to the text a reader would see. */
function toText(html: string) {
	return decodeEntities(
		html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, ""),
	)
		.replace(/\s+/g, " ")
		.trim()
		.normalize("NFC");
}

/**
 * Wiktionary nests <span> inside <span> and <li> inside <li>, so a lazy regex
 * closes on the wrong tag and swallows half a section. Count depth instead.
 */
function extractTag(html: string, tag: string, from = 0) {
	const opening = new RegExp(`<${tag}(?=[\\s/>])[^>]*>`, "gi");
	opening.lastIndex = from;
	const first = opening.exec(html);
	if (!first) return null;

	const scan = new RegExp(`<${tag}(?=[\\s/>])[^>]*>|</${tag}\\s*>`, "gi");
	scan.lastIndex = first.index;
	let depth = 0;

	for (let m = scan.exec(html); m; m = scan.exec(html)) {
		depth += m[0].startsWith("</") ? -1 : 1;
		if (depth > 0) continue;
		return {
			inner: html.slice(first.index + first[0].length, m.index),
			start: first.index,
			end: scan.lastIndex,
		};
	}
	return null;
}

function removeTag(html: string, tag: string) {
	let out = html;
	for (let cut = extractTag(out, tag); cut; cut = extractTag(out, tag)) {
		out = out.slice(0, cut.start) + out.slice(cut.end);
	}
	return out;
}

/* ------------------------------------------------------------- wiktionary */

/** When the most recently booked request leaves, whether or not it has yet. */
let nextSlot = 0;

async function callApi(params: Record<string, string>) {
	// Book the slot before waiting, not after. Stamping the time once the wait
	// is over lets every caller that arrives during one wait read the same stale
	// stamp, sleep the same second, and leave together.
	const slot = Math.max(Date.now(), nextSlot + THROTTLE_MS);
	nextSlot = slot;
	const wait = slot - Date.now();
	if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));

	const query = new URLSearchParams({
		format: "json",
		formatversion: "2",
		redirects: "1",
		...params,
	});
	const response = await fetch(`${API}?${query}`, {
		headers: { "User-Agent": USER_AGENT },
	});
	if (!response.ok) {
		throw new Error(
			`Wiktionary answered ${response.status} ${response.statusText}`,
		);
	}

	const body = await response.json();
	if (body.error) {
		// The code travels as the cause: "missingtitle" is the ordinary answer to
		// a typo, and the caller says that in its own words rather than
		// MediaWiki's.
		throw new Error(body.error.info ?? body.error.code, {
			cause: body.error.code,
		});
	}
	return body.parse;
}

/**
 * Latin pages are filed under the macron-less spelling ("ambulo", never
 * "ambulō"), so we look up the stripped form whatever the caller typed. Titles
 * are case-sensitive, hence the capitalised retry for proper nouns.
 */
async function fetchLatinSection(lemma: string) {
	const plain = normalizeLemma(lemma);
	const titles = [plain, plain.charAt(0).toUpperCase() + plain.slice(1)];
	const errors: Array<unknown> = [];

	for (const title of titles) {
		try {
			const outline = await callApi({
				action: "parse",
				page: title,
				prop: "sections",
			});
			const latin = outline.sections.find(
				(s: { line: string; toclevel: number }) =>
					s.line === "Latin" && s.toclevel === 1,
			);
			if (!latin) {
				// The cause is what the check below reads, the same way MediaWiki's
				// own codes travel.
				throw new Error(`"${title}" has no Latin section on Wiktionary`, {
					cause: "nolatin",
				});
			}

			const section = await callApi({
				action: "parse",
				page: title,
				prop: "text",
				section: String(latin.index),
			});
			return section.text as string;
		} catch (error) {
			errors.push(error);
		}
	}

	// Both spellings missed. A page that is not there and a page with no Latin
	// on it are the same answer to the person who typed the word; anything else
	// — a network failure, a 500 from Wikimedia — is not, and travels as it is,
	// even when the other spelling came back as a plain miss.
	const failure = errors.find(
		(error) =>
			!(
				error instanceof Error &&
				(error.cause === "missingtitle" || error.cause === "nolatin")
			),
	);
	if (failure !== undefined) {
		throw failure;
	}
	throw new Error(`Wiktionary has no Latin entry for “${lemma}”.`);
}

/* ---------------------------------------------------------------- parsing */

const WIKTIONARY_PARTS_OF_SPEECH = new Set([
	"adjective",
	"adverb",
	"article",
	"conjunction",
	"determiner",
	"interjection",
	"noun",
	"numeral",
	"particle",
	"phrase",
	// tenus, and dē placed after its noun. Filed here as a preposition — see
	// suggestFromWiktionary and vault/schema.md.
	"postposition",
	"preposition",
	"pronoun",
	"proper noun",
	"proverb",
	"verb",
]);

/**
 * One statement about case, however Wiktionary phrased it: "(with accusative
 * or ablative)", "[with genitive or dative]", "(+ accusative, ablative)".
 */
type CasePhrase = {
	/** Every case word named, in the order named: may include ones this dictionary does not file. */
	cases: Array<string>;
	/**
	 * Joined by "and" rather than "or". For a preposition that is still a
	 * choice — tenus "with genitive and ablative" takes either — but for a verb
	 * it is two objects at once: doceō "with accusative 'someone' and
	 * accusative 'something'".
	 */
	both: boolean;
	/** The phrase as Wiktionary wrote it, for a warning to quote. */
	source: string;
};

/** A sense as read, before toRow decides what its case phrase files as. */
type ReadSense = WiktionarySense & { phrase: CasePhrase | null };

type Candidate = {
	partOfSpeech: string;
	/** The macronned headword as Wiktionary prints it. */
	headword: string;
	/** "genitive" -> "mātris", "present infinitive" -> "ambulāre", ... */
	forms: Map<string, string>;
	gender?: string;
	/** Every headword line as text: where "third conjugation, deponent" lives. */
	grammar: string;
	/** The line over the declension table: "Third-declension noun (i-stem)." */
	declensionLine?: string;
	/** The case words of every "(+ …)" on the headword lines — a preposition's governs, unfiltered. */
	governs: Array<string>;
	senses: Array<ReadSense>;
	/** How many definitions Wiktionary listed, before MAX_SENSES cut them down. */
	senseCount: number;
	/** True for sections that only point at another lemma ("ablative singular of quisque"). */
	isInflectedForm: boolean;
};

/** Slices the Latin section into one block per heading, keyed by heading text. */
function splitByHeading(html: string) {
	const heading =
		/<div class="mw-heading[^"]*">\s*<h(\d)[^>]*>([\s\S]*?)<\/h\1>/g;
	const found = [...html.matchAll(heading)];

	return found.map((match, i) => ({
		title: toText(match[2]).toLowerCase(),
		level: Number(match[1]),
		html: html.slice(
			match.index + match[0].length,
			found[i + 1]?.index ?? html.length,
		),
	}));
}

/**
 * One slice per headword line, each running to the next. Nearly every section
 * has one. in has two — "in (+ ablative)" over one list of senses and "in (+
 * accusative)" over another — and reading only the first lost every sense of
 * the second without a word, since nothing counted what it never saw.
 */
function splitByHeadwordLine(html: string) {
	const lines: Array<{ start: number; inner: string }> = [];

	for (let p = extractTag(html, "p"); p; p = extractTag(html, "p", p.end)) {
		if (p.inner.includes('<span class="headword-line"')) lines.push(p);
	}

	return lines.map((line, i) => ({
		paragraph: line.inner,
		html: html.slice(line.start, lines[i + 1]?.start ?? html.length),
	}));
}

/**
 * Every case name Wiktionary might print, including the ones this dictionary
 * does not file (GOVERNED_CASES), so that "with locative" is recognised as a
 * statement about case and reported, rather than mistaken for a usage label.
 */
const CASE_NAME =
	"nominative|genitive|dative|accusative|ablative|vocative|locative";

/**
 * "with accusative or ablative", "+ accusative, ablative", "takes the dative".
 * The words after the first case may only be more cases, so "with ablative, of
 * a process" stops at "ablative" and leaves "of a process" to be a label.
 */
const CASE_PHRASE = new RegExp(
	`(?:\\b(?:with|takes)\\s+|\\+\\s*)(?:the\\s+)?(?:${CASE_NAME})\\b(?:\\s*(?:,|\\bor\\b|\\band\\b)\\s*(?:the\\s+)?(?:${CASE_NAME})\\b)*`,
	"i",
);

const CASE_WORD = new RegExp(`\\b(${CASE_NAME})\\b`, "gi");

/**
 * Reads one case phrase out of a fragment of a label or a bracket. What the
 * phrase says about *who* — similis "(mostly Republican) genitive", doceō
 * "accusative ‘someone’" — is set aside first: it qualifies a case, it is not
 * one.
 */
function readCasePhrase(fragment: string): CasePhrase | null {
	const cleaned = fragment
		.replace(/‘[^’]*’/g, " ")
		.replace(/\([^()]*\)/g, " ")
		.replace(/\s+/g, " ");
	const match = cleaned.match(CASE_PHRASE);
	if (!match) return null;

	return {
		cases: [
			...new Set(
				[...match[0].matchAll(CASE_WORD)].map((m) => m[1].toLowerCase()),
			),
		],
		both: /\band\b/i.test(match[0]),
		source: fragment.trim(),
	};
}

/**
 * The case a definition says it takes, in either of the two places Wiktionary
 * puts it: a leading label, "(with dative) to obey", or a bracket after the
 * gloss, "in, at, on [with ablative]". A bracket without a case in it, super's
 * "[of place]", is not one.
 */
function readOwnPhrase(text: string) {
	const label = text.match(/^\(([^()]*)\)/)?.[1];
	const fromLabel = label === undefined ? null : readCasePhrase(label);
	if (fromLabel) return fromLabel;

	for (const bracket of text.matchAll(/\[([^\]]*)\]/g)) {
		const phrase = readCasePhrase(bracket[1]);
		if (phrase) return phrase;
	}
	return null;
}

/**
 * The case a headword line hands down to every sense under it: in's "(+
 * ablative)" when it names exactly one, or a bracket on the line itself —
 * meminī files "[with genitive or accusative]" there, once, for all its senses.
 * sub's "(+ accusative, ablative)" names two, so it hands nothing down: its
 * senses say which one each.
 */
function readLinePhrase(paragraph: string) {
	const text = toText(paragraph);
	const plus = text.match(/\(\+\s*([^)]*)\)/);
	const listed = plus ? readCasePhrase(`+ ${plus[1]}`) : null;
	if (listed?.cases.length === 1) return listed;

	for (const bracket of text.matchAll(/\[([^\]]*)\]/g)) {
		const phrase = readCasePhrase(bracket[1]);
		if (phrase) return phrase;
	}
	return null;
}

/**
 * The cases a preposition's headword lines list: "(+ accusative, ablative)".
 * Every line, because in prints one per case.
 */
function readGoverns(grammar: string) {
	const cases = new Set<string>();

	for (const match of grammar.matchAll(/\(\+\s*([^)]*)\)/g)) {
		for (const c of readCasePhrase(`+ ${match[1]}`)?.cases ?? []) {
			cases.add(c);
		}
	}
	return [...cases];
}

/**
 * Reads the labelled forms off a headword line. The line is a stream of
 * <i>label</i> <b>form</b> pairs — "present infinitive ambulāre, perfect active
 * cucurrī or currī" — where "or" introduces an alternative rather than a new
 * label, so we keep the first form under each label and drop the variants.
 */
function readForms(headwordLine: string) {
	const forms = new Map<string, string>();
	let label = "";

	for (const token of headwordLine.matchAll(
		/<i\b[^>]*>([\s\S]*?)<\/i>|<b\b[^>]*>([\s\S]*?)<\/b>/g,
	)) {
		if (token[1] !== undefined) {
			const read = toText(token[1]).toLowerCase();
			if (read && read !== "or" && read !== "and") label = read;
			continue;
		}
		const form = toText(token[2]);
		if (label && form && !forms.has(label)) forms.set(label, form);
	}
	return forms;
}

function findForm(forms: Map<string, string>, label: RegExp) {
	for (const [key, value] of forms) {
		if (label.test(key)) return value;
	}
	return undefined;
}

type Definition = {
	/** The definition's own markup, with its quotations and sub-senses cut away. */
	html: string;
	/** Usage labels of the headings it is filed under: "(figurative):" gives "figurative". */
	labels: Array<string>;
	/** Its case: its own, else its heading's, else its headword line's. */
	phrase: CasePhrase | null;
};

/**
 * Most entries list their senses flat, but some file them under headings that
 * are not senses themselves: magnus puts "great, large, big" under
 * "(literally):" and "noble, lofty" under "(figurative):", and sub puts each
 * meaning under the case it takes. A heading is an item with a list under it
 * and nothing of its own to say: a bare label, or a lead-in that ends in a
 * colon ("especially:", "absolute uses:"). Its senses are read in its place and
 * carry its label down with them — and its case, which is how sub's "(with
 * ablative)" reaches "under, beneath". Any other list under an item is
 * sub-senses, and stays out — including under a gloss that goes on to narrow
 * itself: diēs is "A day, particularly:", and "a day" is the sense.
 */
function readDefinitions(
	list: string,
	partOfSpeech: string,
	labels: Array<string> = [],
	inherited: CasePhrase | null = null,
): Array<Definition> {
	const definitions: Array<Definition> = [];

	for (
		let cut = extractTag(list, "li");
		cut;
		cut = extractTag(list, "li", cut.end)
	) {
		// Quotations, synonyms and sub-senses hang off the definition in nested lists.
		const html = ["dl", "ul", "ol"].reduce(removeTag, cut.inner);
		const text = toText(html);
		const isBareLabel = tidyGloss(text, partOfSpeech) === "";
		const isLeadIn = text.endsWith(":") && !COMMENTARY.test(text);
		// Quotations are lists too, and may hold one of their own.
		const nested = extractTag(["dl", "ul"].reduce(removeTag, cut.inner), "ol");
		const phrase = readOwnPhrase(text) ?? inherited;

		if (nested && (isBareLabel || isLeadIn)) {
			// A lead-in says what follows, not where it is used.
			const heading = isBareLabel ? readUsage(text) : [];
			definitions.push(
				...readDefinitions(
					nested.inner,
					partOfSpeech,
					[...labels, ...heading],
					phrase,
				),
			);
		} else if (text) {
			definitions.push({ html, labels, phrase });
		}
	}
	return definitions;
}

/**
 * The definitions are an <ol>, one <li> per sense, printed in the order a
 * dictionary would give them — which is what senses.rank means, so the list
 * order carries straight across. Headings are read through (readDefinitions),
 * so a grouped entry comes out in the same order, just flat. So are headword
 * lines: in's ablative senses come first, as Wiktionary prints them, then its
 * accusative ones, each carrying the case of the line it sat under.
 */
function readSenses(
	segments: Array<{ html: string; phrase: CasePhrase | null }>,
	partOfSpeech: string,
) {
	const definitions = segments.flatMap(({ html, phrase }) => {
		const list = extractTag(html, "ol");
		return list ? readDefinitions(list.inner, partOfSpeech, [], phrase) : [];
	});

	// Only the first definition says whether this is a headword section at all:
	// "ablative singular of quisque" is a signpost, and has no second sense.
	const isInflectedForm =
		definitions.length > 0 &&
		/class="[^"]*form-of-definition/.test(definitions[0].html);

	const senses: Array<ReadSense> = [];
	const seen = new Set<string>();

	for (const { html, labels, phrase } of definitions) {
		let definition = html;

		// "(female parent)" style clarifiers are marked up, so they come off
		// cleanly — but held on to, because two senses of one word can tidy down
		// to the same gloss (māter is "mother (female parent)" and "mother
		// (source, origin)"), and then the clarifier is all that separates them.
		const clarifier = toText(
			definition.match(/<span class="mention-gloss">([\s\S]*?)<\/span>/)?.[1] ??
				"",
		);
		definition = definition.replace(
			/<span class="mention-gloss[^"]*"[^>]*>[\s\S]*?<\/span>/g,
			"",
		);

		const text = toText(definition);
		const meaningEn = tidyGloss(text, partOfSpeech);
		// A sense that tidies away to nothing was a bare label or an empty <li>.
		if (!meaningEn) continue;

		const distinct =
			seen.has(meaningEn.toLowerCase()) && clarifier
				? `${meaningEn} (${clarifier})`
				: meaningEn;

		// Nothing tells this one apart from a sense already taken, so it is a
		// repeat rather than a meaning: printing it twice only makes work.
		if (seen.has(distinct.toLowerCase())) continue;

		seen.add(meaningEn.toLowerCase());
		seen.add(distinct.toLowerCase());

		const usage = [...new Set([...labels, ...readUsage(text)])];
		senses.push({
			meaningEn: distinct,
			usage: usage.length > 0 ? usage.join(", ") : undefined,
			phrase,
		});
		if (senses.length === MAX_SENSES) break;
	}

	return { senses, isInflectedForm, senseCount: definitions.length };
}

function parseCandidates(sectionHtml: string) {
	const candidates: Array<Candidate> = [];
	// The section a Declension heading sits under, past any Usage notes.
	let owner: { candidate: Candidate; level: number } | undefined;

	for (const block of splitByHeading(sectionHtml)) {
		if (owner && block.level <= owner.level) owner = undefined;
		if (/^declension\b/.test(block.title)) {
			const line = extractTag(block.html, "p");
			if (owner && line && owner.candidate.declensionLine === undefined) {
				owner.candidate.declensionLine = toText(line.inner);
			}
			continue;
		}

		// "Adverb 2", under a second etymology, is still an adverb.
		const partOfSpeech = block.title.replace(/\s+\d+$/, "");
		if (!WIKTIONARY_PARTS_OF_SPEECH.has(partOfSpeech)) continue;

		const segments = splitByHeadwordLine(block.html);
		const [first] = segments;
		if (!first) continue;

		// The headword, its forms and its gender come off the first line; a
		// second line is the same word again, filed under another case.
		const line = extractTag(
			first.paragraph,
			"span",
			first.paragraph.indexOf('<span class="headword-line"'),
		);
		if (!line) continue;

		const headword = line.inner.match(
			/<strong[^>]*class="[^"]*headword[^"]*"[^>]*>([\s\S]*?)<\/strong>/,
		);
		if (!headword) continue;

		const gender = line.inner.match(
			/<span class="gender"[^>]*>([\s\S]*?)<\/span>/,
		);

		const grammar = segments.map((s) => toText(s.paragraph)).join(" ");

		const candidate: Candidate = {
			partOfSpeech,
			headword: toText(headword[1]),
			forms: readForms(line.inner),
			gender: gender ? toText(gender[1]) : undefined,
			grammar,
			governs: readGoverns(grammar),
			...readSenses(
				segments.map((s) => ({
					html: s.html,
					phrase: readLinePhrase(s.paragraph),
				})),
				partOfSpeech,
			),
		};
		candidates.push(candidate);
		owner = { candidate, level: block.level };
	}
	return candidates;
}

/* -------------------------------------------------------- grammar mapping */

const ORDINALS = ["first", "second", "third", "fourth", "fifth"];

function ordinalToDigit(word: string) {
	return String(ORDINALS.indexOf(word) + 1);
}

/** īdem is "a pronoun with an indeclinable portion": its -dem, not the word. */
const INDECLINABLE = /\bindeclinable\b(?! portion)/;

function readDeclension(grammar: string) {
	// Adjectives take two: "first/second-declension adjective". This dictionary
	// spells that pair "1-2" (vault/schema.md).
	const both = grammar.match(
		/(first|second|third|fourth|fifth)\/(first|second|third|fourth|fifth)[- ]declension/,
	);
	if (both) return `${ordinalToDigit(both[1])}-${ordinalToDigit(both[2])}`;

	const one = grammar.match(/(first|second|third|fourth|fifth)[- ]declension/);
	if (one) return ordinalToDigit(one[1]);

	// Not an absence: a word that never changes shape has answered the question.
	return INDECLINABLE.test(grammar) ? "indeclinable" : undefined;
}

/**
 * Wiktionary names the class in the headword line — "third-declension
 * three-termination adjective" — which is the one place this fact is written
 * down in words rather than left to be read off the forms. Lewis & Short and the
 * OLD print acer, cris, cre and say nothing; the count is the reader's to make.
 */
function readTerminations(grammar: string) {
	const counted = grammar.match(/\b(one|two|three)[- ]termination\b/);
	return counted
		? String(["one", "two", "three"].indexOf(counted[1]) + 1)
		: undefined;
}

/**
 * Wiktionary marks the exception: a noun's table says "(i-stem)" when it is
 * one, an adjective's headword "(non-i-stem)" when it is not.
 */
function readStemClass(candidate: Candidate) {
	const line = candidate.declensionLine ?? "";
	const said = `${candidate.grammar} ${line}`;
	if (/\bnon-i-stem\b/.test(said)) return "consonant";
	if (/\bi-stem\b/.test(said)) return "i-stem";
	if (candidate.partOfSpeech === "adjective") {
		return /\bthird[- ]declension\b/i.test(said) ? "i-stem" : undefined;
	}
	// Anything else in brackets ("(Greek-type)") is for a person to read.
	return /^third-declension noun\.?$/i.test(line) ? "consonant" : undefined;
}

function readConjugation(grammar: string) {
	if (/irregular conjugation/.test(grammar)) return "irregular";
	if (/third \(-i[ōo] variant\) conjugation/.test(grammar)) return "3io";

	const plain = grammar.match(/(first|second|third|fourth)[- ]conjugation/);
	return plain ? ordinalToDigit(plain[1]) : undefined;
}

/**
 * How a regular verb is used in the passive. Wiktionary marks only the
 * exceptions, so silence reads as personal, even for currō; the LASLA second
 * opinion on /admin/health catches those.
 */
function readPassive(grammar: string, conjugation: string | undefined) {
	if (!hasPassive("verb", conjugation ?? "")) return undefined;
	// semi-deponent and "optionally semi-deponent" (audeō) included.
	if (/\b(?:deponent|no passive)\b/.test(grammar)) return "none";
	if (
		/\b(?:impersonal|third[- ]person[- ]only) in the passive\b/.test(grammar)
	) {
		return "impersonal";
	}
	// licet, pluit: impersonal throughout, with no passive at all.
	if (/\bimpersonal\b/.test(grammar)) return "none";
	return "personal";
}

/** What the passive column says, which a note must not say again. */
const PASSIVE_NOTES = new Set(["impersonal in the passive", "no passive"]);

/**
 * Everything Wiktionary says about the word that the columns have nowhere to
 * put — deponency, indeclinability, that tenus follows its noun.
 *
 * The case a preposition governs used to be written here, as "takes the
 * ablative". It has a column now, and a note saying the same thing would be a
 * second copy free to disagree with it. So has a regular verb's passive.
 */
function readNotes(candidate: Candidate, passive: string | undefined) {
	const flags = new Set<string>();

	// Longest alternative first: "semi-deponent" must not be read as "deponent".
	const phrases =
		/\b(semi-deponent|deponent|indeclinable|impersonal(?: in the passive)?|defective|suppletive|no passive|no supine|not comparable)\b/g;
	for (const match of candidate.grammar.matchAll(phrases)) {
		if (match[1] === "indeclinable" && !INDECLINABLE.test(candidate.grammar)) {
			continue;
		}
		if (passive !== undefined && PASSIVE_NOTES.has(match[1])) continue;
		flags.add(match[1]);
	}

	// Filed as a preposition, so where it stands has to be said in words:
	// pectore tenus, "as far as the chest".
	if (candidate.partOfSpeech === "postposition") flags.add("follows its noun");

	// The gender column holds one letter; "m or f" has to be said in words.
	if (candidate.gender?.includes("or"))
		flags.add(`gender: ${candidate.gender}`);

	return flags.size > 0 ? [...flags].join("; ") : undefined;
}

function readGender(candidate: Candidate) {
	return candidate.gender?.match(/\b([mfn])\b/)?.[1];
}

/**
 * The dictionary filing for the word: all four principal parts for a verb, the
 * genitive for a noun, the genders for an adjective or a pronoun, nothing for
 * the rest — their lemma is already the whole filing (see vault/schema.md).
 */
function readPrincipalParts(candidate: Candidate) {
	const { forms, headword, partOfSpeech } = candidate;

	if (partOfSpeech === "verb") {
		// Each form fills one slot: coepī's "perfect infinitive" is not also its perfect.
		const unused = new Map(forms);
		const take = (label: RegExp) => {
			for (const [key, value] of unused) {
				if (!label.test(key)) continue;
				unused.delete(key);
				return value;
			}
			return undefined;
		};
		// ōdī is the perfect already; its "perfect active ōsus sum" is no second one.
		const perfectOnly = /\bno present stem\b/.test(candidate.grammar);

		const parts = [
			headword,
			take(/infinitive/),
			perfectOnly ? undefined : take(/perfect/),
			// sum has no supine; its fourth part is the future active participle.
			take(/supine/) ?? take(/future active participle/),
		];
		return parts.filter(Boolean).join(", ");
	}

	if (partOfSpeech === "noun" || partOfSpeech === "proper noun") {
		return findForm(forms, /genitive/);
	}

	// ūnus, ūna, ūnum and trēs, tria are printed the way an adjective's are.
	if (partOfSpeech === "adjective" || partOfSpeech === "numeral") {
		// One line per termination the adjective actually has: bonus, bona, bonum
		// and ācer, ācris, ācre give three; fortis, forte gives two.
		const filed = [
			headword,
			findForm(forms, /feminine/),
			findForm(forms, /neuter/),
		].filter(Boolean);

		if (filed.length > 1) return filed.join(", ");

		// Nothing but the headword, so this is a one-termination adjective: it has
		// no separate genders to print, and what a dictionary prints beside it is
		// the genitive — vetus, veteris — because the nominative hides the stem.
		const genitive = findForm(forms, /genitive/);
		return genitive ? `${headword}, ${genitive}` : undefined;
	}

	if (partOfSpeech === "pronoun") {
		// hic, haec, hoc; quis, quid. Then nēmō, nēminis. ego and suī print
		// neither on the headword line, so they are the editor's to fill.
		const filed = [
			headword,
			findForm(forms, /feminine/),
			findForm(forms, /neuter/),
		].filter(Boolean);
		if (filed.length > 1) return filed.join(", ");
		const genitive = findForm(forms, /genitive/);
		return genitive ? `${headword}, ${genitive}` : undefined;
	}

	return undefined;
}

/**
 * A pronoun is `irregular` unless Wiktionary calls it first/second-declension
 * (meus) or indeclinable (nihil).
 */
function readPronounDeclension(grammar: string) {
	const declension = readDeclension(grammar);
	return declension === "1-2" || declension === "indeclinable"
		? declension
		: "irregular";
}

/**
 * Where a definition stops being a gloss and starts being commentary on one:
 * "tower, especially a military tower for siege, advanced to the walls..."
 */
const COMMENTARY =
	/[,;]\s*(?:especially|particularly|specifically|namely|loosely|chiefly|originally|properly|by extension|figuratively)\b.*$/i;

/** Wiktionary writes definitions as prose; the column wants a bare gloss. */
function tidyGloss(gloss: string, partOfSpeech: string) {
	let tidied = gloss;

	// Labels and clarifications wrap each other — "(space) [with ablative]" —
	// so peel until nothing more comes off.
	for (let previous = ""; tidied !== previous; ) {
		previous = tidied;
		tidied = tidied
			// A leading "(intransitive)" or "(poetic)" is a label, not the meaning.
			.replace(/^\((?:[^()]|\([^()]*\))*\)\s*/, "")
			// Nor is a leading "[of place]": super is "(with accusative) [of
			// place] above; beyond", and the gloss is "above; beyond".
			.replace(/^\[[^\]]*\]\s*/, "")
			// A trailing parenthesis is a clarification the gloss can live without.
			.replace(/\s*\((?:[^()]|\([^()]*\))*\)$/, "")
			.replace(/\s*\[[^\]]*\]$/, "")
			.trim();
	}

	tidied = tidied
		.replace(COMMENTARY, "")
		.replace(/[,;:]+$/, "")
		.trim();

	// "A day" -> "a day", but Rōma stays Rōma and SPQR stays SPQR.
	if (partOfSpeech !== "proper noun" && /^[A-Z][a-z]*\b/.test(tidied)) {
		tidied = tidied.charAt(0).toLowerCase() + tidied.slice(1);
	}
	return tidied;
}

/**
 * Labels that say how a word is construed rather than where it is used. The
 * columns and the notes already carry these, and senses.usage is for the other
 * kind of label — the register or field one meaning belongs to.
 */
const GRAMMAR_LABELS = new Set([
	"absolute",
	"absolute use",
	"absolutely",
	"active",
	"ambitransitive",
	"auxiliary",
	"comparable",
	"copulative",
	"countable",
	"defective",
	"deponent",
	"ditransitive",
	"impersonal",
	"in absolute use",
	"in the plural",
	"in the singular",
	"indeclinable",
	"intransitive",
	"not comparable",
	"passive",
	"personal",
	"plural",
	"reflexive",
	"semi-deponent",
	"singular",
	"transitive",
	"uncountable",
]);

/**
 * Qualifiers that say how far a sense reaches, not where it is used: magnus is
 * "(in general) great, noble" and then "(in particular) advanced in years".
 */
const SCOPE_LABELS = new Set([
	"especially",
	"generally",
	"in general",
	"in particular",
	"particularly",
	"specifically",
]);

/**
 * A definition can open with a label: "(transitive, poetic) to love". What is
 * left once the grammar is dropped is this sense's usage — and for most senses
 * that is nothing at all, which is the normal answer.
 */
function readUsage(gloss: string) {
	const label = gloss.match(/^\(([^()]*)\)/);
	if (!label) return [];

	return (
		label[1]
			// "with accusative or ablative" is one statement about case, and case
			// has its own column. Split on "or" as it stands, it would leave
			// "ablative" behind looking like a usage label.
			.replace(new RegExp(CASE_PHRASE.source, "gi"), "")
			.split(/\s*(?:,|;|\bor\b|\band\b)\s*/)
			.map((part) => part.trim().toLowerCase())
			// "with the accusative" is the same grammar note in a longer coat.
			.filter(
				(part) =>
					part &&
					!GRAMMAR_LABELS.has(part) &&
					!SCOPE_LABELS.has(part) &&
					!/^(?:with|takes|\+)\b/.test(part) &&
					// A case on its own, however it got here, is still not a usage.
					!new RegExp(`^(?:${CASE_NAME})$`).test(part),
			)
	);
}

/**
 * What the case phrases come to, under the rules in rules.ts: the preposition's
 * own list on the entry, and on each sense whatever senseGoverns says that
 * sense is asked — which is where a verb and a preposition part ways.
 */
function readGovernance(
	candidate: Candidate,
	warn: (message: string) => void,
): { governs?: string; senses: Array<WiktionarySense> } {
	// Wiktionary's postposition is filed here as a preposition, so it is asked
	// what a preposition is asked.
	const isAdposition =
		candidate.partOfSpeech === "preposition" ||
		candidate.partOfSpeech === "postposition";

	const listed = readCases(candidate.governs.join(","));
	if (isAdposition && listed.unknown.length > 0) {
		warn(
			`Wiktionary lists ${theCases(listed.unknown)}, which is not one of ${GOVERNED_CASES.join(" | ")}, so it is left out`,
		);
	}

	const governs = isAdposition ? formatCases(listed.cases) : "";
	const asked = senseGoverns(
		isAdposition ? "preposition" : candidate.partOfSpeech,
		governs,
	);

	let unanswered = 0;

	const senses = candidate.senses.map(({ phrase, ...sense }, i) => {
		if (asked === "inapplicable") return sense;
		if (!phrase) {
			if (asked === "required") unanswered++;
			return sense;
		}

		const { cases, unknown } = readCases(phrase.cases.join(","));
		if (unknown.length > 0) {
			warn(
				`Sense ${i + 1} is marked with ${theCases(unknown)}, which is not one of ${GOVERNED_CASES.join(" | ")}`,
			);
		}

		if (asked === "required") {
			// Only the cases the headword lists: the entry's list is the one
			// the senses are held to.
			const kept = cases.filter((c) => listed.cases.includes(c));
			const stray = cases.filter((c) => !listed.cases.includes(c));

			if (stray.length > 0) {
				warn(
					`Sense ${i + 1} is marked with ${theCases(stray)}, which the headword does not list, so that is left off it`,
				);
			}
			if (kept.length === 0) {
				unanswered++;
				return sense;
			}
			return { ...sense, governs: formatCases(kept) };
		}

		// Optional, so a verb's or an adjective's. Two objects at once is a
		// construction, not a choice of case.
		if (phrase.both) {
			warn(
				`Sense ${i + 1} takes two objects at once (“${phrase.source}”) — that is an example or a note, not a case`,
			);
			return sense;
		}

		// An accusative object on its own is what a transitive verb takes
		// anyway: doceō's "to produce [with accusative 'a play']". Marking it
		// would put "+ acc." on half the verbs in the dictionary and say
		// nothing. Only a case worth learning is filled.
		if (
			cases.length === 0 ||
			(cases.length === 1 && cases[0] === "accusative")
		) {
			return sense;
		}
		return { ...sense, governs: formatCases(cases) };
	});

	if (unanswered > 0) {
		warn(
			unanswered === senses.length
				? "Wiktionary does not say which case each sense takes, so that is for you to answer"
				: `Wiktionary does not say which case ${unanswered} of these senses ${unanswered === 1 ? "takes" : "take"}, so that is for you to answer`,
		);
	}

	// Every case on the headword needs a sense to show for it. Checked only
	// when every sense has one, or this repeats the warning above.
	if (asked === "required" && unanswered === 0) {
		const shown = new Set(
			senses.flatMap((s) => readCases(s.governs ?? "").cases),
		);
		const unshown = listed.cases.filter((c) => !shown.has(c));

		if (unshown.length > 0) {
			warn(
				`No sense kept here takes ${theCases(unshown)}${
					candidate.senseCount > senses.length
						? ` — Wiktionary lists ${candidate.senseCount} definitions and ${senses.length} were kept`
						: ""
				}, so add one or drop it`,
			);
		}
	}

	return { governs: governs || undefined, senses };
}

function toRow(
	candidate: Candidate,
	warn: (message: string) => void,
): WiktionaryRow {
	const isNoun =
		candidate.partOfSpeech === "noun" ||
		candidate.partOfSpeech === "proper noun";
	// The four this dictionary asks a declension of (INFLECTS), plus Wiktionary's
	// separate filing for proper nouns.
	const isNominal =
		isNoun ||
		["adjective", "numeral", "pronoun"].includes(candidate.partOfSpeech);

	const { governs, senses } = readGovernance(candidate, warn);
	const conjugation =
		candidate.partOfSpeech === "verb"
			? readConjugation(candidate.grammar)
			: undefined;
	const passive = readPassive(candidate.grammar, conjugation);

	return {
		lemma: candidate.headword.normalize("NFC"),
		lemmaPlain: normalizeLemma(candidate.headword),
		partOfSpeech: candidate.partOfSpeech,
		principalParts: readPrincipalParts(candidate) || undefined,
		gender: isNoun ? readGender(candidate) : undefined,
		declension:
			candidate.partOfSpeech === "pronoun"
				? readPronounDeclension(candidate.grammar)
				: isNominal
					? readDeclension(candidate.grammar)
					: undefined,
		terminations:
			candidate.partOfSpeech === "adjective"
				? readTerminations(candidate.grammar)
				: undefined,
		stemClass:
			isNoun || candidate.partOfSpeech === "adjective"
				? readStemClass(candidate)
				: undefined,
		conjugation,
		passive,
		governs,
		notes: readNotes(candidate, passive),
		senses,
	};
}

/* --------------------------------------------------------------- choosing */

/**
 * ūnus has an Adjective and a Numeral section on Wiktionary, but it is one word:
 * filed as the numeral, with the adjective's senses after its own.
 */
function foldNumeral(
	candidates: Array<Candidate>,
	spec: LookupSpec,
	warn: (message: string) => void,
) {
	if (spec.partOfSpeech === "adjective") return candidates;
	const numeral = candidates.find(
		(c) => c.partOfSpeech === "numeral" && !c.isInflectedForm,
	);
	const adjective = candidates.find(
		(c) =>
			c.partOfSpeech === "adjective" &&
			!c.isInflectedForm &&
			c.headword === numeral?.headword,
	);
	if (!numeral || !adjective) return candidates;

	const seen = new Set(numeral.senses.map((s) => s.meaningEn.toLowerCase()));
	const extra = adjective.senses.filter(
		(s) => !seen.has(s.meaningEn.toLowerCase()),
	);
	const folded: Candidate = {
		...numeral,
		declensionLine: numeral.declensionLine ?? adjective.declensionLine,
		senses: [...numeral.senses, ...extra].slice(0, MAX_SENSES),
		senseCount: numeral.senseCount + extra.length,
	};
	warn(
		"Wiktionary also files this as an adjective; filed here as the numeral, with those senses after its own",
	);
	return candidates
		.filter((c) => c !== adjective)
		.map((c) => (c === numeral ? folded : c));
}

/** A numeral and an adjective spelled alike are one word filed twice (ūnus). */
function asAdjective(identity: Identity): Identity {
	return identity.partOfSpeech === "numeral"
		? { ...identity, partOfSpeech: "adjective" }
		: identity;
}

function chooseCandidate(
	candidates: Array<Candidate>,
	spec: LookupSpec,
	warn: (message: string) => void,
) {
	if (candidates.length === 0) {
		throw new Error("no part-of-speech section found in the Latin entry");
	}

	let pool = foldNumeral(candidates, spec, warn);

	// A word already on file is not suggested again, so Quaere on cum finds the
	// conjunction once the preposition is in. An inflected form left over is not
	// a word of its own, so it does not count as something still to file.
	const taken = spec.taken ?? [];
	const free = pool.filter(
		(c) =>
			!taken.some((t) => sameWord(asAdjective(identityOf(c)), asAdjective(t))),
	);
	if (free.length < pool.length) {
		if (!free.some((c) => !c.isInflectedForm)) {
			throw new AlreadyFiled();
		}
		pool = free;
	}

	if (spec.partOfSpeech) {
		// This dictionary has no separate filing for proper nouns, so asking for
		// a noun has to keep Rōma in the running — nor for postpositions, so
		// asking for a preposition keeps tenus.
		const wanted =
			spec.partOfSpeech === "noun"
				? ["noun", "proper noun"]
				: spec.partOfSpeech === "preposition"
					? ["preposition", "postposition"]
					: [spec.partOfSpeech];
		const asked = pool.filter((c) => wanted.includes(c.partOfSpeech));

		if (asked.length > 0) {
			pool = asked;
		} else if (candidates.some((c) => wanted.includes(c.partOfSpeech))) {
			warn(
				`The ${spec.partOfSpeech} spelled this way is already filed, so the part of speech below is the other word's`,
			);
		} else if (spec.pinned) {
			const available = [
				...new Set(candidates.map((c) => c.partOfSpeech)),
			].join(", ");
			throw new Error(
				`no ${spec.partOfSpeech} section; Wiktionary has: ${available}`,
			);
		} else {
			warn(
				`Wiktionary has no ${spec.partOfSpeech} under this spelling, so the part of speech below is the one it does have`,
			);
		}
	}

	// If the caller typed the macrons, they are a disambiguator: liber vs līber.
	if (spec.lemma !== normalizeLemma(spec.lemma)) {
		const exact = pool.filter(
			(c) => c.headword.normalize("NFC") === spec.lemma.normalize("NFC"),
		);
		if (exact.length > 0) pool = exact;
	}

	// A section that only says "ablative singular of quisque" is not a headword.
	const headwords = pool.filter((c) => !c.isInflectedForm);
	if (headwords.length > 0) pool = headwords;

	// dē is filed twice under one etymology, as a preposition and again as a
	// postposition for when it follows its noun (quā dē rē). That is one word
	// with a habit, not two words, so the second is a note and not a choice.
	if (
		pool.some((c) => c.partOfSpeech === "preposition") &&
		pool.some((c) => c.partOfSpeech === "postposition")
	) {
		pool = pool.filter((c) => c.partOfSpeech !== "postposition");
		warn(
			"Wiktionary also files this as a postposition — it can follow its noun; that is a note, not a second entry",
		);
	}

	if (pool.length > 1) {
		const others = [...new Set(pool.slice(1).map((c) => c.partOfSpeech))].join(
			", ",
		);
		warn(
			`${pool.length} Latin entries under this spelling, took the ${pool[0].partOfSpeech}. Others: ${others}`,
		);
	}
	return pool[0];
}

/* ---------------------------------------------------------------- lookups */

export type Lookup = { row: WiktionaryRow; warnings: Array<string> };

/**
 * One word, looked up and filed. The warnings are the things a person has to
 * know about what came back — that a choice was made between several entries,
 * that senses were cut, that the page is filed under a different spelling — and
 * every caller is expected to put them in front of one.
 */
export async function lookupEntry(spec: LookupSpec): Promise<Lookup> {
	return fileSection(await fetchLatinSection(spec.lemma), spec);
}

/** lookupEntry once the page is in hand: Wiktionary's Latin section, filed. */
export function fileSection(sectionHtml: string, spec: LookupSpec): Lookup {
	const warnings: Array<string> = [];
	const candidates = parseCandidates(sectionHtml);
	const candidate = chooseCandidate(candidates, spec, (message) =>
		warnings.push(message),
	);
	const row = toRow(candidate, (message) => warnings.push(message));

	if (row.senses.length === 0) {
		warnings.push("no definitions found, its senses need writing by hand");
	}
	if (candidate.senseCount > row.senses.length) {
		warnings.push(
			`Wiktionary lists ${candidate.senseCount} definitions, kept ${row.senses.length}`,
		);
	}
	if (normalizeLemma(row.lemma) !== normalizeLemma(spec.lemma)) {
		warnings.push(`Wiktionary files this under "${row.lemma}"`);
	}

	return { row, warnings };
}

/**
 * A row in the form's vocabulary. Anything Wiktionary says that this dictionary
 * has no word for is blanked and said out loud rather than passed through.
 */
function toDraft(row: WiktionaryRow, warn: (message: string) => void) {
	let partOfSpeech = row.partOfSpeech;

	if (partOfSpeech === "proper noun") {
		// This dictionary has one filing for both; the reader sees "noun".
		partOfSpeech = "noun";
		warn("Wiktionary calls this a proper noun; filed here as a noun");
	} else if (partOfSpeech === "postposition") {
		// The grammars list tenus with the prepositions; where it stands is a
		// note, which readNotes has already written (vault/schema.md).
		partOfSpeech = "preposition";
		warn(
			"Wiktionary calls this a postposition; filed here as a preposition, with “follows its noun” in the notes",
		);
	} else if (!isPartOfSpeech(partOfSpeech)) {
		warn(
			`Wiktionary calls this ${partOfSpeech ? `a ${partOfSpeech}` : "nothing this dictionary files"}, so the part of speech is for you to pick`,
		);
		partOfSpeech = "";
	}

	const read = {
		gender: row.gender ?? "",
		declension: row.declension ?? "",
		terminations: row.terminations ?? "",
		stemClass: row.stemClass ?? "",
		conjugation: row.conjugation ?? "",
		passive: row.passive ?? "",
	};

	const draft: DraftFields = {
		lemma: row.lemma,
		partOfSpeech,
		principalParts: row.principalParts ?? "",
		gender: isGender(read.gender) ? read.gender : "",
		// Checked against the part of speech, not just the column: Wiktionary
		// can call a noun "first/second-declension", and `1-2` is not a noun's.
		declension: isDeclensionFor(partOfSpeech, read.declension)
			? read.declension
			: "",
		terminations: isTerminations(read.terminations) ? read.terminations : "",
		stemClass: isStemClass(read.stemClass) ? read.stemClass : "",
		conjugation: isConjugation(read.conjugation) ? read.conjugation : "",
		passive: isPassive(read.passive) ? read.passive : "",
		// Already filtered to the vocabulary, and warned about, in lookupEntry.
		governs: row.governs ?? "",
		notes: row.notes ?? "",
	};

	// A value this dictionary has no vocabulary for is dropped rather than
	// passed through, because parseEntryDraft would only reject it later with
	// the editor wondering where it came from.
	for (const [field, vocabulary] of [
		["gender", GENDERS],
		["declension", declensionsFor(partOfSpeech)],
		["terminations", TERMINATIONS],
		["stemClass", STEM_CLASSES],
		["conjugation", CONJUGATIONS],
		["passive", PASSIVES],
	] as const) {
		if (read[field] !== "" && draft[field] === "") {
			warn(
				`“${read[field]}” is not one of ${vocabulary.join(" | ")}, so the ${field} is unanswered`,
			);
		}
	}

	return draft;
}

/** What a section would be filed as, to compare with the words already on file. */
function identityOf(candidate: Candidate): Identity {
	const ignore = () => {};
	const draft = toDraft(toRow(candidate, ignore), ignore);
	return {
		lemma: draft.lemma,
		partOfSpeech: draft.partOfSpeech,
		conjugation: draft.conjugation,
		declension: draft.declension,
		gender: draft.gender,
	};
}

/**
 * The same lookup, in the shape the admin form holds a half-filled entry in.
 *
 * Anything Wiktionary says that this dictionary has no vocabulary for is left
 * blank and said out loud rather than passed through: an unrecognised value
 * would only be rejected by parseEntryDraft later, with the editor wondering
 * where it came from.
 */
export async function suggestFromWiktionary(
	spec: LookupSpec,
): Promise<EntrySuggestion> {
	const { row, warnings } = await lookupEntry(spec);
	const draft = toDraft(row, (message) => warnings.push(message));
	const { partOfSpeech } = draft;

	// The question that applies has to be answered, and Wiktionary's headword
	// line does not always say: nothing on quisque's says how it declines.
	const asks = isPartOfSpeech(partOfSpeech)
		? INFLECTS[partOfSpeech]
		: undefined;
	if (asks !== undefined && asks !== "neither" && draft[asks] === "") {
		warnings.push(
			`Wiktionary does not say how this ${partOfSpeech} inflects, so the ${asks} is for you to answer`,
		);
	}

	// And the follow-up question, which only a 3rd-declension adjective is asked.
	// Wiktionary usually names the class outright, but an adjective whose entry
	// predates that template says only "third-declension adjective" — and then
	// the count has to be read off the forms by someone who can tell a neuter
	// from a genitive.
	if (
		hasTerminations(partOfSpeech, draft.declension) &&
		draft.terminations === ""
	) {
		warnings.push(
			"Wiktionary does not say how many terminations this adjective has, so that is for you to answer",
		);
	}

	if (hasStemClass(partOfSpeech, draft.declension) && draft.stemClass === "") {
		warnings.push(
			"Wiktionary does not say whether this is an i-stem, so that is for you to answer",
		);
	}

	// ego's headword line prints its plural, not its genitive.
	if (
		partOfSpeech === "pronoun" &&
		hasPrincipalParts(partOfSpeech, draft.declension) &&
		draft.principalParts === ""
	) {
		warnings.push(
			"Wiktionary prints no other forms for this pronoun, so the filing is for you to give (ego, meī)",
		);
	}

	// A preposition has to say which case it takes, and a headword line
	// without "(+ …)" leaves that unsaid.
	if (hasGoverns(partOfSpeech) && draft.governs === "") {
		warnings.push(
			"Wiktionary does not say which case this preposition takes, so that is for you to answer",
		);
	}

	return {
		draft,
		senses: row.senses.map((sense) => ({
			meaningEn: sense.meaningEn,
			usage: sense.usage ?? "",
			governs: sense.governs ?? "",
		})),
		warnings,
	};
}
