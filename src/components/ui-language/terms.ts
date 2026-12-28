import type { UiLabelProps } from "./UiLabel";

// Every label used in more than one place, in both UI languages, so a term is
// never translated two ways. Lower case where it is set that way in English.

export const upperFirst = (text: string) =>
	text[0].toUpperCase() + text.slice(1);

/** The same label with a capital, for where the English has one. */
export const titled = ({ la, en, gloss }: UiLabelProps): UiLabelProps => ({
	la: upperFirst(la),
	en: upperFirst(en),
	gloss,
});

export const TERMS = {
	// Parts of speech
	adjective: { la: "adiectīvum", en: "adjective" },
	adverb: { la: "adverbium", en: "adverb" },
	conjunction: { la: "coniūnctiō", en: "conjunction" },
	interjection: { la: "interiectiō", en: "interjection" },
	noun: { la: "nōmen", en: "noun" },
	numeral: { la: "numerus", en: "numeral" },
	particle: { la: "particula", en: "particle" },
	preposition: { la: "praepositiō", en: "preposition" },
	pronoun: { la: "prōnōmen", en: "pronoun" },
	properNoun: { la: "nōmen proprium", en: "proper noun" },
	verb: { la: "verbum", en: "verb" },

	// Cases
	nominative: { la: "nōminātīvus", en: "nominative" },
	genitive: { la: "genetīvus", en: "genitive" },
	dative: { la: "datīvus", en: "dative" },
	accusative: { la: "accūsātīvus", en: "accusative" },
	ablative: { la: "ablātīvus", en: "ablative" },
	vocative: { la: "vocātīvus", en: "vocative" },

	// Column headings
	active: { la: "Āctīvum", en: "Active" },
	case: { la: "Cāsus", en: "Case" },
	conjugation: { la: "Coniugātiō", en: "Conjugation" },
	declension: { la: "Dēclīnātiō", en: "Declension" },
	english: { la: "Anglicē", en: "English", gloss: "English" },
	example: { la: "Exemplum", en: "Example" },
	feminine: { la: "Fēminīnum", en: "Feminine" },
	form: { la: "Fōrma", en: "Form" },
	latin: { la: "Latīnē", en: "Latin", gloss: "Latin" },
	masculine: { la: "Masculīnum", en: "Masculine" },
	meaning: { la: "Significātiō", en: "Meaning" },
	mood: { la: "Modus", en: "Mood" },
	neuter: { la: "Neutrum", en: "Neuter" },
	number: { la: "Numerus", en: "Number" },
	passive: { la: "Passīvum", en: "Passive" },
	person: { la: "Persōna", en: "Person" },
	plural: { la: "Plūrālis", en: "Plural" },
	singular: { la: "Singulāris", en: "Singular" },
	stem: { la: "Thema", en: "Stem" },
	tense: { la: "Tempus", en: "Tense" },
	// The grammarians' word for voice; it means gender only of a noun.
	voice: { la: "Genus", en: "Voice" },

	// Principal parts
	present: { la: "praesēns", en: "present" },
	infinitive: { la: "īnfīnītīvus", en: "infinitive" },
	perfect: { la: "perfectum", en: "perfect" },
	supine: { la: "supīnum", en: "supine" },
	futureParticiple: { la: "participium futūrum", en: "future participle" },

	// Sections named both in a jump list and in a heading
	conjugations: { la: "Coniugātiōnēs", en: "The conjugations" },
	counting: { la: "Numerāre", en: "Counting" },
	fiveDeclensions: { la: "Quīnque dēclīnātiōnēs", en: "The five declensions" },
	ordinals: { la: "Ōrdinālia", en: "Ordinals" },

	partOfSpeech: { la: "Pars ōrātiōnis", en: "Part of speech" },
	notes: { la: "Adnotātiōnēs", en: "Notes" },
} as const satisfies Record<string, UiLabelProps>;

/** A part of speech as entries file it; one we don't know is shown as filed. */
export const partOfSpeechLabel = (filed: string): string | UiLabelProps => {
	const key = filed === "proper noun" ? "properNoun" : filed;
	return PARTS_OF_SPEECH.has(key) ? TERMS[key as keyof typeof TERMS] : filed;
};

const PARTS_OF_SPEECH = new Set([
	"adjective",
	"adverb",
	"conjunction",
	"interjection",
	"noun",
	"numeral",
	"particle",
	"preposition",
	"pronoun",
	"properNoun",
	"verb",
]);

/** "1st" and "I": a declension or a conjugation by its number. */
export const ORDINAL_LABELS: Record<string, UiLabelProps> = {
	"1st": { la: "I", en: "1st" },
	"2nd": { la: "II", en: "2nd" },
	"3rd": { la: "III", en: "3rd" },
	"4th": { la: "IV", en: "4th" },
	"5th": { la: "V", en: "5th" },
	"1st & 2nd": { la: "I & II", en: "1st & 2nd" },
	"3rd -iō": { la: "III -iō", en: "3rd -iō" },
	Mixed: { la: "Mixta", en: "Mixed" },
	irregular: { la: "anōmala", en: "irregular" },
};
