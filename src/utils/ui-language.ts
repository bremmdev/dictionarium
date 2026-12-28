/** The language of the site's own labels. See vault/ui-language.md. */
export type UiLanguage = "en" | "la";

export const UI_LANGUAGE_COOKIE = "dictionarium-ui-language";

/** Anything but a stored choice for Latin is English, the default. */
export function parseUiLanguage(value: unknown): UiLanguage {
	return value === "la" ? "la" : "en";
}
