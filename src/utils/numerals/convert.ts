export const MIN = 1;
export const MAX = 3999;

/** Runs of English and Roman numerals, so the page can mark the numerals Latin. */
export type Message = (string | { numeral: string })[];

export type Conversion =
	| { ok: true; value: string }
	| { ok: false; error: Message };

const STANDARD: [number, string][] = [
	[1000, "M"],
	[900, "CM"],
	[500, "D"],
	[400, "CD"],
	[100, "C"],
	[90, "XC"],
	[50, "L"],
	[40, "XL"],
	[10, "X"],
	[9, "IX"],
	[5, "V"],
	[4, "IV"],
	[1, "I"],
];

/** The standard subtractive spelling of a whole number from 1 to 3999. */
export function toRoman(n: number): string {
	let rest = n;
	let numeral = "";
	for (const [value, symbols] of STANDARD) {
		while (rest >= value) {
			numeral += symbols;
			rest -= value;
		}
	}
	return numeral;
}

export function numberToRoman(input: string): Conversion {
	const trimmed = input.trim();
	if (!/^\d+$/.test(trimmed)) {
		return { ok: false, error: ["Enter a whole number, using only digits."] };
	}
	const n = Number(trimmed);
	if (n < MIN || n > MAX) {
		return { ok: false, error: [`Enter a number from ${MIN} to ${MAX}.`] };
	}
	return { ok: true, value: toRoman(n) };
}

// Every spelling a digit takes in one place, older ones included: IIII and
// VIIII beside IV and IX, and IIX for 8 as on the calendars.
function placeForms(one: string, five: string, ten: string) {
	const forms: [string, number][] = [
		[one, 1],
		[one.repeat(2), 2],
		[one.repeat(3), 3],
		[one + five, 4],
		[one.repeat(4), 4],
		[five, 5],
		[five + one, 6],
		[five + one.repeat(2), 7],
		[five + one.repeat(3), 8],
		[one.repeat(2) + ten, 8],
		[one + ten, 9],
		[five + one.repeat(4), 9],
	];
	return new Map(forms);
}

const PLACES = [
	{ value: 100, forms: placeForms("C", "D", "M") },
	{ value: 10, forms: placeForms("X", "L", "C") },
	{ value: 1, forms: placeForms("I", "V", "X") },
];

// Longest first, so XIIX reads as X + IIX rather than failing on XII + X.
const alternatives = (forms: Map<string, number>) =>
	[...forms.keys()].sort((a, b) => b.length - a.length).join("|");

const NUMERAL = new RegExp(
	`^(M*)${PLACES.map(({ forms }) => `(${alternatives(forms)}|)`).join("")}$`,
);

export function romanToNumber(input: string): Conversion {
	const numeral = input.trim().toUpperCase();
	if (!/^[IVXLCDM]+$/.test(numeral)) {
		return {
			ok: false,
			error: [
				"Use only the letters ",
				{ numeral: "I" },
				", ",
				{ numeral: "V" },
				", ",
				{ numeral: "X" },
				", ",
				{ numeral: "L" },
				", ",
				{ numeral: "C" },
				", ",
				{ numeral: "D" },
				" and ",
				{ numeral: "M" },
				".",
			],
		};
	}
	const match = NUMERAL.exec(numeral);
	if (!match) {
		return {
			ok: false,
			error: [{ numeral }, " is not a valid Roman numeral."],
		};
	}
	const [, thousands, ...places] = match;
	const n = PLACES.reduce(
		(sum, { value, forms }, i) => sum + value * (forms.get(places[i]) ?? 0),
		thousands.length * 1000,
	);
	if (n > MAX) {
		return {
			ok: false,
			error: [
				"Enter a numeral up to ",
				{ numeral: toRoman(MAX) },
				` (${MAX}).`,
			],
		};
	}
	return { ok: true, value: String(n) };
}
