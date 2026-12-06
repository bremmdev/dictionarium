import {
	Pointer,
	Shuffle,
	Table2,
	TableProperties,
	Target,
} from "lucide-react";

// Shared by the resources menu and the /grammar index.
export const GRAMMAR_TOPICS = [
	{
		to: "/grammar/conjugations",
		label: "Conjugations",
		description: "Verbs by person and tense",
		Icon: TableProperties,
	},
	{
		to: "/grammar/conjugations/practice",
		label: "Conjugation practice",
		description: "Name the mood, tense and person",
		Icon: Target,
	},
	{
		to: "/grammar/declensions",
		label: "Declensions",
		description: "Nouns and adjectives by case",
		Icon: Table2,
	},
	{
		to: "/grammar/irregular-verbs",
		label: "Irregular verbs",
		description: "Verbs that break the pattern",
		Icon: Shuffle,
	},
	{
		to: "/grammar/pronouns",
		label: "Pronouns",
		description: "Words that point and stand in",
		Icon: Pointer,
	},
] as const;
