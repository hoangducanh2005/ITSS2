import { api, json, requireSameOrigin } from "@/lib/server/http";
import { requireSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/server/session";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = api(async (request: NextRequest) => json({ user: await requireSession(request) }));

export const DELETE = api((request: NextRequest) => {
  requireSameOrigin(request);
  const response = json({ data: null });
  response.cookies.set(SESSION_COOKIE, "", sessionCookieOptions(request, true));
  return response;
});
