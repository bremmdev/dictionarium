import { createServerFn } from "@tanstack/react-start";
import { getCookie, setCookie } from "@tanstack/react-start/server";
import { parseUiLanguage, UI_LANGUAGE_COOKIE } from "#/utils/ui-language";

const ONE_YEAR = 60 * 60 * 24 * 365;

export const getUiLanguage = createServerFn({ method: "GET" }).handler(
	async () => parseUiLanguage(getCookie(UI_LANGUAGE_COOKIE)),
);

/** Set by the server: Safari drops a cookie written by a script after a week. */
export const saveUiLanguage = createServerFn({ method: "POST" })
	.validator(parseUiLanguage)
	.handler(async ({ data: language }) => {
		setCookie(UI_LANGUAGE_COOKIE, language, {
			httpOnly: true,
			maxAge: ONE_YEAR,
			path: "/",
			sameSite: "lax",
			secure: process.env.NODE_ENV === "production",
		});
	});
