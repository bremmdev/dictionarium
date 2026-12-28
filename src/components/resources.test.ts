import assert from "node:assert/strict";
import { test } from "node:test";

import { MENU_BUDGET, RESOURCE_GROUPS } from "#/components/resources";

const featured = RESOURCE_GROUPS.flatMap((group) =>
	group.resources.filter((resource) => resource.featured),
);

test("the menu stays within its budget", () => {
	assert.ok(
		featured.length <= MENU_BUDGET,
		`${featured.length} featured, budget ${MENU_BUDGET}: unfeature one or give its group a hub`,
	);
});

test("a group without a hub features every resource", () => {
	for (const group of RESOURCE_GROUPS) {
		if (group.hub) continue;
		const hidden = group.resources.filter((resource) => !resource.featured);
		assert.deepEqual(
			hidden.map((resource) => resource.label.en),
			[],
			`${group.label.en} hides resources but has no hub to reach them`,
		);
	}
});

test("a group with a hub hides at least one resource", () => {
	// The hub row promises "including ones not shown here".
	for (const group of RESOURCE_GROUPS) {
		if (!group.hub) continue;
		assert.ok(
			group.resources.some((resource) => !resource.featured),
			`${group.label.en} features everything, so its hub row would mislead`,
		);
	}
});

test("no two menu links share a name in either language", () => {
	const labels = [
		...featured.map((resource) => resource.label),
		...RESOURCE_GROUPS.flatMap((group) => (group.hub ? [group.hub.label] : [])),
	];
	for (const language of ["en", "la"] as const) {
		const names = labels.map((label) => label[language]);
		assert.deepEqual(names, [...new Set(names)]);
	}
});

test("every resource's URL sits under its group", () => {
	for (const group of RESOURCE_GROUPS) {
		const prefix = `/${group.label.en.toLowerCase()}/`;
		for (const resource of group.resources) {
			assert.ok(
				resource.to.startsWith(prefix),
				`${resource.to} not under ${prefix}`,
			);
		}
	}
});
