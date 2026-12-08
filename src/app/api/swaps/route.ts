import type { NextRequest } from "next/server";
import { api, json } from "@/lib/server/http";
import { requireSession } from "@/lib/server/session";
import { listMatches } from "@/lib/server/swaps";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = api(async (request: NextRequest) => {
  const actor = await requireSession(request);
  return json({ data: await listMatches(actor.id) });
});
