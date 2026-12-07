import { createServerFn } from "@tanstack/react-start";

import { type AnalyticsSummary, summarize } from "#/db/analytics";
import { authMiddleware } from "#/server/auth";
import { currentV1Progress } from "#/server/progress";
import { parsePeriod } from "#/utils/analytics/rules";
import type { V1Progress } from "#/utils/progress/rules";

/**
 * The analytics RPC, and nothing else. Views and searches are recorded by the
 * reads that serve them, getEntry and searchEntries.
 *
 * Kept bare deliberately: the client bundles this module for its stubs, so
 * anything living here that is not a server function would carry its imports
 * into the browser. The queries are in `#/db/analytics` and v1 progress in
 * `progress.ts`, reached only from the handler below and stripped from the
 * client build with it.
 */

/**
 * The dashboard's one round trip, v1 progress included.
 *
 * `authMiddleware` is what actually protects these numbers. The route's
 * `beforeLoad` guard is a redirect for humans — this RPC is reachable directly,
 * whatever page the caller claims to be on. Same reasoning as createEntry.
 */
export const getAnalyticsSummary = createServerFn({ method: "GET" })
	.middleware([authMiddleware])
	.validator(parsePeriod)
	.handler(({ data: days }): AnalyticsSummary & { v1: V1Progress } => ({
		...summarize(days),
		v1: currentV1Progress(),
	}));
