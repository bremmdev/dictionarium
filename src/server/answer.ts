import { createMiddleware } from "@tanstack/react-start";

export const NO_ANSWER =
	"The server did not answer. It may be restarting — try again in a moment.";

/**
 * A GET always answers, with null for nothing. One the server function didn't
 * produce resolves to undefined or a bare Response; see vault/server-functions.md.
 */
export function requireAnswer(method: string, result: unknown) {
	if (method !== "GET") return;
	if (result === undefined || result instanceof Response) {
		throw new Error(NO_ANSWER);
	}
}

/** Global in src/start.ts, so no loader has to guard its own call. */
export const answerMiddleware = createMiddleware({ type: "function" }).client(
	async ({ method, next }) => {
		const answer = await next();
		// The result is there at runtime; next()'s type leaves it out.
		requireAnswer(method, (answer as { result?: unknown }).result);
		return answer;
	},
);
