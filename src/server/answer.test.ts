import assert from "node:assert/strict";
import { test } from "node:test";

import { NO_ANSWER, requireAnswer } from "#/server/answer";

test("a GET that resolved to undefined never got an answer", () => {
	assert.throws(() => requireAnswer("GET", undefined), { message: NO_ANSWER });
});

test("a GET that resolved to a bare Response got someone else's page", () => {
	assert.throws(
		() => requireAnswer("GET", new Response("<h1>Bad gateway</h1>")),
		{ message: NO_ANSWER },
	);
});

test("null is an answer: the word does not exist", () => {
	assert.doesNotThrow(() => requireAnswer("GET", null));
});

test("falsy answers are answers", () => {
	for (const result of [false, 0, "", []]) {
		assert.doesNotThrow(() => requireAnswer("GET", result), String(result));
	}
});

test("a POST may answer with nothing, as keepAsFiled does", () => {
	assert.doesNotThrow(() => requireAnswer("POST", undefined));
});
