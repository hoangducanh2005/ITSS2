import type { NextRequest } from "next/server";
import { demoSessionRequestSchema } from "@/lib/contracts/session";
import { api, ApiError, json, readJson, requireSameOrigin } from "@/lib/server/http";
import { demoEnabled, getDemoUser, issueSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/server/session";

export const runtime = "nodejs";

export const POST = api(async (request: NextRequest) => {
  requireSameOrigin(request);
  if (!demoEnabled()) throw new ApiError("DEMO_DISABLED");
  const { demoUserId } = await readJson(request, demoSessionRequestSchema);
  const user = await getDemoUser(demoUserId);
  if (!user) throw new ApiError("INVALID_INPUT", "Tài khoản demo chưa được cấu hình.");
  const response = json({ user });
  response.cookies.set(SESSION_COOKIE, issueSession(demoUserId), sessionCookieOptions(request));
  return response;
});
