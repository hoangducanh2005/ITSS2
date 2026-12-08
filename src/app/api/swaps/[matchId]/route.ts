import type { NextRequest } from "next/server";
import { api, json } from "@/lib/server/http";
import { requireSession } from "@/lib/server/session";
import type { MatchRouteContext } from "@/lib/server/swap-routes";
import { getMatch } from "@/lib/server/swaps";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = api(async (request: NextRequest, context: MatchRouteContext) => {
  const actor = await requireSession(request);
  const { matchId } = await context.params;
  return json({ data: await getMatch(actor.id, matchId) });
});
