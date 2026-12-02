import assert from "node:assert/strict";
import { test } from "node:test";

import {
	MAX,
	numberToRoman,
	romanToNumber,
	toRoman,
} from "#/utils/numerals/convert";

test("toRoman writes the standard subtractive form", () => {
	assert.equal(toRoman(1), "I");
	assert.equal(toRoman(4), "IV");
	assert.equal(toRoman(9), "IX");
	assert.equal(toRoman(44), "XLIV");
	assert.equal(toRoman(1999), "MCMXCIX");
	assert.equal(toRoman(3999), "MMMCMXCIX");
});

test("every number survives the round trip", () => {
	for (let n = 1; n <= MAX; n++) {
		assert.deepEqual(romanToNumber(toRoman(n)), { ok: true, value: String(n) });
	}
});

test("numberToRoman takes whole numbers from 1 to 3999", () => {
	assert.deepEqual(numberToRoman(" 2727 "), { ok: true, value: "MMDCCXXVII" });
	assert.deepEqual(numberToRoman("007"), { ok: true, value: "VII" });
	for (const input of ["0", "4000", "12345"]) {
		assert.equal(numberToRoman(input).ok, false, input);
	}
	for (const input of ["1.5", "-3", "1,999", "abc"]) {
		assert.equal(numberToRoman(input).ok, false, input);
	}
});

test("romanToNumber reads the older spellings the page teaches", () => {
	const older: [string, string][] = [
		["IIII", "4"],
		["VIIII", "9"],
		["XLIIII", "44"],
		["XIIX", "18"],
		["IIX", "8"],
		["XXC", "80"],
		["MDCCCCLXXXXVIIII", "1999"],
	];
	for (const [numeral, value] of older) {
		assert.deepEqual(romanToNumber(numeral), { ok: true, value }, numeral);
	}
});

test("romanToNumber stops at 3999", () => {
	assert.equal(romanToNumber("MMMMCCCCLV").ok, false);
});

test("an error keeps its numerals apart from the English", () => {
	assert.deepEqual(romanToNumber("iiiii"), {
		ok: false,
		error: [{ numeral: "IIIII" }, " is not a valid Roman numeral."],
	});
	assert.deepEqual(romanToNumber("MMMM"), {
		ok: false,
		error: ["Enter a numeral up to ", { numeral: "MMMCMXCIX" }, " (3999)."],
	});
});

test("romanToNumber ignores case and surrounding space", () => {
	assert.deepEqual(romanToNumber(" mcmxcix "), { ok: true, value: "1999" });
});

test("romanToNumber rejects spellings no one wrote", () => {
	for (const numeral of [
		"IC",
		"IL",
		"VX",
		"VV",
		"IIIII",
		"IIIX",
		"XIXI",
		"MCMC",
	]) {
		assert.equal(romanToNumber(numeral).ok, false, numeral);
	}
	assert.equal(romanToNumber("XIV2").ok, false);
});
