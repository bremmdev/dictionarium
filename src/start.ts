import { createStart } from "@tanstack/react-start";

import { answerMiddleware } from "#/server/answer";

export const startInstance = createStart(() => ({
	functionMiddleware: [answerMiddleware],
}));
