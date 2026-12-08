import type { NextRequest } from "next/server";
import { emptyMutationSchema, scheduleRequestSchema } from "../contracts/match";
import { api, json, readJson, requireSameOrigin } from "./http";
import { requireSession } from "./session";
import { mutateMatch } from "./swaps";

export type MatchRouteContext = { params: Promise<{ matchId: string }> };

export function swapMutation(action: "accept" | "reject" | "schedule") {
  return api(async (request: NextRequest, context: MatchRouteContext) => {
    requireSameOrigin(request);
    const actor = await requireSession(request);
    const { matchId } = await context.params;
    if (action === "schedule") {
      const { scheduledAt } = await readJson(request, scheduleRequestSchema);
      return json({ data: await mutateMatch(actor.id, matchId, { action, scheduledAt: new Date(scheduledAt) }) });
    }
    await readJson(request, emptyMutationSchema, true);
    return json({ data: await mutateMatch(actor.id, matchId, { action }) });
  });
}
