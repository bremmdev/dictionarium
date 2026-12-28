import {
	Hash,
	ListFilter,
	Pointer,
	Quote,
	Shuffle,
	Table2,
	TableProperties,
	Target,
} from "lucide-react";

// Read by the resources menu and the hubs; the rules are in vault/navigation.md.
export const RESOURCE_GROUPS = [
	{
		label: { la: "Grammatica", en: "Grammar" },
		hub: {
			to: "/grammar",
			label: { la: "Tōta grammatica", en: "All grammar topics" },
			noun: "topics",
		},
		resources: [
			{
				to: "/grammar/conjugations",
				label: { la: "Coniugātiōnēs", en: "Conjugations" },
				description: "Verbs by person and tense",
				Icon: TableProperties,
				featured: true,
			},
			{
				to: "/grammar/declensions",
				label: { la: "Dēclīnātiōnēs", en: "Declensions" },
				description: "Nouns and adjectives by case",
				Icon: Table2,
				featured: true,
			},
			{
				to: "/grammar/irregular-verbs",
				label: { la: "Verba anōmala", en: "Irregular verbs" },
				description: "Verbs that break the pattern",
				Icon: Shuffle,
				featured: true,
			},
			{
				to: "/grammar/pronouns",
				label: { la: "Prōnōmina", en: "Pronouns" },
				description: "Words that point and stand in",
				Icon: Pointer,
				featured: true,
			},
			{
				to: "/grammar/numbers",
				label: { la: "Numerī", en: "Numbers" },
				description: "Numerals and counting",
				Icon: Hash,
				featured: false,
			},
		],
	},
	{
		label: { la: "Exercitātiō", en: "Practice" },
		hub: null,
		resources: [
			{
				to: "/practice/conjugations",
				label: { la: "Exercitātiō coniugātiōnum", en: "Conjugation practice" },
				description: "Name the mood, tense and voice",
				Icon: Target,
				featured: true,
			},
			{
				to: "/practice/word-list",
				label: { la: "Index verbōrum", en: "Word lists" },
				description: "Build your own list of words",
				Icon: ListFilter,
				featured: true,
			},
		],
	},
	{
		label: { la: "Lēctiō", en: "Reading" },
		hub: null,
		resources: [
			{
				to: "/reading/proverbs",
				label: { la: "Prōverbia", en: "Proverbs" },
				description: "Sayings and their sources, by author",
				Icon: Quote,
				featured: true,
			},
		],
	},
] as const;

/** At most this many resource links in the menu, hub rows not counted. */
export const MENU_BUDGET = 8;

export type ResourceGroup = (typeof RESOURCE_GROUPS)[number];
export type Resource = ResourceGroup["resources"][number];

export const GRAMMAR = RESOURCE_GROUPS[0];
