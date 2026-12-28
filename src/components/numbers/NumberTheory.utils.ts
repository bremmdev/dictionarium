// Data only — no JSX, so this stays a .ts module. NumberTheory wraps the Latin
// in <LatinWord> when it builds the table rows.
import { TERMS, titled } from "#/components/ui-language/terms";

export const NUMERAL_COLUMNS = [
	{ key: "symbol", label: { la: "Signum", en: "Symbol" } },
	{ key: "value", label: { la: "Valet", en: "Value" } },
	{
		key: "word",
		label: { la: "Verbum Latīnum", en: "Latin word", gloss: "Latin word" },
	},
];

export const NUMERALS = [
	{ symbol: "I", value: "1", word: "ūnus" },
	{ symbol: "V", value: "5", word: "quīnque" },
	{ symbol: "X", value: "10", word: "decem" },
	{ symbol: "L", value: "50", word: "quīnquāgintā" },
	{ symbol: "C", value: "100", word: "centum" },
	{ symbol: "D", value: "500", word: "quīngentī" },
	{ symbol: "M", value: "1000", word: "mīlle" },
];

export const SUBTRACTIVE_COLUMNS = [
	{ key: "form", label: TERMS.form },
	{ key: "reads", label: "Reads as" },
	{ key: "value", label: { la: "Valet", en: "Value" } },
	{ key: "instead", label: "Instead of" },
];

export const SUBTRACTIVE_FORMS = [
	{ form: "IV", reads: "1 before 5", value: "4", instead: "IIII" },
	{ form: "IX", reads: "1 before 10", value: "9", instead: "VIIII" },
	{ form: "XL", reads: "10 before 50", value: "40", instead: "XXXX" },
	{ form: "XC", reads: "10 before 100", value: "90", instead: "LXXXX" },
	{ form: "CD", reads: "100 before 500", value: "400", instead: "CCCC" },
	{ form: "CM", reads: "100 before 1000", value: "900", instead: "DCCCC" },
];

export const SUBTRACTIVE_WORD_COLUMNS = [
	{ key: "number", label: TERMS.number },
	{ key: "word", label: TERMS.latin },
	{ key: "literally", label: { la: "Ad verbum", en: "Literally" } },
];

export const SUBTRACTIVE_WORDS = [
	{ number: "18", word: "duodēvīgintī", literally: "two from twenty" },
	{ number: "19", word: "ūndēvīgintī", literally: "one from twenty" },
	{ number: "28", word: "duodētrīgintā", literally: "two from thirty" },
	{ number: "99", word: "ūndēcentum", literally: "one from a hundred" },
];

export const CARDINAL_COLUMNS = [
	{ key: "number", label: TERMS.number },
	{ key: "numeral", label: { la: "Nota", en: "Numeral" } },
	{ key: "word", label: TERMS.latin },
];

// Below a hundred only the first three have gender, so they list their
// nominative forms; the rest are one fixed word.
export const CARDINALS_1_10 = [
	{ number: "1", numeral: "I", word: "ūnus, ūna, ūnum" },
	{ number: "2", numeral: "II", word: "duo, duae, duo" },
	{ number: "3", numeral: "III", word: "trēs, tria" },
	{ number: "4", numeral: "IV", word: "quattuor" },
	{ number: "5", numeral: "V", word: "quīnque" },
	{ number: "6", numeral: "VI", word: "sex" },
	{ number: "7", numeral: "VII", word: "septem" },
	{ number: "8", numeral: "VIII", word: "octō" },
	{ number: "9", numeral: "IX", word: "novem" },
	{ number: "10", numeral: "X", word: "decem" },
];

export const CARDINALS_11_20 = [
	{ number: "11", numeral: "XI", word: "ūndecim" },
	{ number: "12", numeral: "XII", word: "duodecim" },
	{ number: "13", numeral: "XIII", word: "trēdecim" },
	{ number: "14", numeral: "XIV", word: "quattuordecim" },
	{ number: "15", numeral: "XV", word: "quīndecim" },
	{ number: "16", numeral: "XVI", word: "sēdecim" },
	{ number: "17", numeral: "XVII", word: "septendecim" },
	{ number: "18", numeral: "XVIII", word: "duodēvīgintī" },
	{ number: "19", numeral: "XIX", word: "ūndēvīgintī" },
	{ number: "20", numeral: "XX", word: "vīgintī" },
];

// Only 1, 2 and 3 decline. Each cell lists the forms in the usual gender
// order — masculine, feminine, neuter — collapsed where the genders share
// a form. NumberTheory sets the Latin; the case is the row header.
export const DECLENSION_COLUMNS = [
	{ key: "grammaticalCase", label: TERMS.case },
	{ key: "one", label: { la: "Ūnus", en: "One" } },
	{ key: "two", label: { la: "Duo", en: "Two" } },
	{ key: "three", label: { la: "Trēs", en: "Three" } },
];

/** Anchor for the ūnus, duo, trēs table; /verbum links land on it. */
export const DECLENSION_ID = "declining-one-two-three";

export const DECLENSIONS = [
	{
		grammaticalCase: titled(TERMS.nominative),
		one: "ūnus, ūna, ūnum",
		two: "duo, duae, duo",
		three: "trēs, tria",
	},
	{
		grammaticalCase: titled(TERMS.genitive),
		one: "ūnīus",
		two: "duōrum, duārum, duōrum",
		three: "trium",
	},
	{
		grammaticalCase: titled(TERMS.dative),
		one: "ūnī",
		two: "duōbus, duābus, duōbus",
		three: "tribus",
	},
	{
		grammaticalCase: titled(TERMS.accusative),
		one: "ūnum, ūnam, ūnum",
		two: "duōs, duās, duo",
		three: "trēs, tria",
	},
	{
		grammaticalCase: titled(TERMS.ablative),
		one: "ūnō, ūnā, ūnō",
		two: "duōbus, duābus, duōbus",
		three: "tribus",
	},
];

export const MILLE_COLUMNS = [
	{ key: "grammaticalCase", label: TERMS.case },
	{ key: "singular", label: TERMS.singular },
	{ key: "plural", label: TERMS.plural },
];

/** Anchor for the mīlle table; /verbum links land on it. */
export const MILLE_ID = "declining-mille";

// One thousand never changes; the thousands are a third-declension neuter noun.
export const MILLE = [
	{
		grammaticalCase: titled(TERMS.nominative),
		singular: "mīlle",
		plural: "mīlia",
	},
	{
		grammaticalCase: titled(TERMS.genitive),
		singular: "mīlle",
		plural: "mīlium",
	},
	{
		grammaticalCase: titled(TERMS.dative),
		singular: "mīlle",
		plural: "mīlibus",
	},
	{
		grammaticalCase: titled(TERMS.accusative),
		singular: "mīlle",
		plural: "mīlia",
	},
	{
		grammaticalCase: titled(TERMS.ablative),
		singular: "mīlle",
		plural: "mīlibus",
	},
];

export const TENS = [
	{ number: "10", numeral: "X", word: "decem" },
	{ number: "20", numeral: "XX", word: "vīgintī" },
	{ number: "30", numeral: "XXX", word: "trīgintā" },
	{ number: "40", numeral: "XL", word: "quadrāgintā" },
	{ number: "50", numeral: "L", word: "quīnquāgintā" },
	{ number: "60", numeral: "LX", word: "sexāgintā" },
	{ number: "70", numeral: "LXX", word: "septuāgintā" },
	{ number: "80", numeral: "LXXX", word: "octōgintā" },
	{ number: "90", numeral: "XC", word: "nōnāgintā" },
	{ number: "100", numeral: "C", word: "centum" },
];

// The hundreds are plural adjectives, so they take gender endings the way
// the first three cardinals do — hence the -ae, -a trailing each one.
export const HUNDREDS = [
	{ number: "100", numeral: "C", word: "centum" },
	{ number: "200", numeral: "CC", word: "ducentī, -ae, -a" },
	{ number: "300", numeral: "CCC", word: "trecentī, -ae, -a" },
	{ number: "400", numeral: "CD", word: "quadringentī, -ae, -a" },
	{ number: "500", numeral: "D", word: "quīngentī, -ae, -a" },
	{ number: "600", numeral: "DC", word: "sescentī, -ae, -a" },
	{ number: "700", numeral: "DCC", word: "septingentī, -ae, -a" },
	{ number: "800", numeral: "DCCC", word: "octingentī, -ae, -a" },
	{ number: "900", numeral: "CM", word: "nōngentī, -ae, -a" },
	{ number: "1000", numeral: "M", word: "mīlle" },
];

export const ORDINAL_COLUMNS = [
	{ key: "number", label: TERMS.number },
	{ key: "word", label: TERMS.latin },
	{ key: "english", label: { ...TERMS.english, en: "In English" } },
];

// Every ordinal is a plain -us, -a, -um adjective, so only the masculine is
// listed — the prose beside the table carries the other two endings.
export const ORDINALS_1_10 = [
	{ number: "1st", word: "prīmus", english: "first" },
	{ number: "2nd", word: "secundus", english: "second" },
	{ number: "3rd", word: "tertius", english: "third" },
	{ number: "4th", word: "quārtus", english: "fourth" },
	{ number: "5th", word: "quīntus", english: "fifth" },
	{ number: "6th", word: "sextus", english: "sixth" },
	{ number: "7th", word: "septimus", english: "seventh" },
	{ number: "8th", word: "octāvus", english: "eighth" },
	{ number: "9th", word: "nōnus", english: "ninth" },
	{ number: "10th", word: "decimus", english: "tenth" },
];

export const ORDINALS_11_20 = [
	{ number: "11th", word: "ūndecimus", english: "eleventh" },
	{ number: "12th", word: "duodecimus", english: "twelfth" },
	{ number: "13th", word: "tertius decimus", english: "thirteenth" },
	{ number: "14th", word: "quārtus decimus", english: "fourteenth" },
	{ number: "15th", word: "quīntus decimus", english: "fifteenth" },
	{ number: "16th", word: "sextus decimus", english: "sixteenth" },
	{ number: "17th", word: "septimus decimus", english: "seventeenth" },
	{ number: "18th", word: "duodēvīcēsimus", english: "eighteenth" },
	{ number: "19th", word: "ūndēvīcēsimus", english: "nineteenth" },
	{ number: "20th", word: "vīcēsimus", english: "twentieth" },
];

export const ORDINAL_TENS = [
	{ number: "10th", word: "decimus", english: "tenth" },
	{ number: "20th", word: "vīcēsimus", english: "twentieth" },
	{ number: "30th", word: "trīcēsimus", english: "thirtieth" },
	{ number: "40th", word: "quadrāgēsimus", english: "fortieth" },
	{ number: "50th", word: "quīnquāgēsimus", english: "fiftieth" },
	{ number: "60th", word: "sexāgēsimus", english: "sixtieth" },
	{ number: "70th", word: "septuāgēsimus", english: "seventieth" },
	{ number: "80th", word: "octōgēsimus", english: "eightieth" },
	{ number: "90th", word: "nōnāgēsimus", english: "ninetieth" },
	{ number: "100th", word: "centēsimus", english: "hundredth" },
];

export const ORDINAL_HUNDREDS = [
	{ number: "100th", word: "centēsimus", english: "hundredth" },
	{ number: "200th", word: "ducentēsimus", english: "two hundredth" },
	{ number: "300th", word: "trecentēsimus", english: "three hundredth" },
	{ number: "400th", word: "quadringentēsimus", english: "four hundredth" },
	{ number: "500th", word: "quīngentēsimus", english: "five hundredth" },
	{ number: "600th", word: "sescentēsimus", english: "six hundredth" },
	{ number: "700th", word: "septingentēsimus", english: "seven hundredth" },
	{ number: "800th", word: "octingentēsimus", english: "eight hundredth" },
	{ number: "900th", word: "nōngentēsimus", english: "nine hundredth" },
	{ number: "1000th", word: "mīllēsimus", english: "thousandth" },
];
