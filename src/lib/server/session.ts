import { createHmac, timingSafeEqual } from "node:crypto";
import { and, eq } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { getSessionSecret } from "../config/env";
import { demoUserIdSchema, type DemoUserId, type SessionView } from "../contracts/session";
import { getDb } from "./db/client";
import { users } from "./db/schema";
import { ApiError, isHttps } from "./http";

export const SESSION_COOKIE = "phase2_demo_session";
const SESSION_TTL = 8 * 60 * 60;
const roles = { "demo-a": "A", "demo-b": "B", "demo-outsider": "OUTSIDER" } as const;

export function demoEnabled() {
  return process.env.DEMO_MODE === "true";
}

function sign(payload: string) {
  return createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
}

export function issueSession(userId: DemoUserId) {
  const expires = Math.floor(Date.now() / 1000) + SESSION_TTL;
  const payload = `v1.${userId}.${expires}`;
  return `${payload}.${sign(payload)}`;
}

function verifySession(cookie: string | undefined) {
  const match = /^v1\.([a-z-]{1,20})\.([0-9]{1,12})\.([A-Za-z0-9_-]{43})$/.exec(cookie ?? "");
  if (!match || Number(match[2]) <= Math.floor(Date.now() / 1000)) return null;

  const actor = demoUserIdSchema.safeParse(match[1]);
  if (!actor.success) return null;

  const expected = sign(`v1.${match[1]}.${match[2]}`);
  return timingSafeEqual(Buffer.from(match[3]), Buffer.from(expected)) ? actor.data : null;
}

export function sessionCookieOptions(request: NextRequest, clear = false) {
  return { httpOnly: true, sameSite: "lax" as const, secure: isHttps(request), path: "/", maxAge: clear ? 0 : SESSION_TTL };
}

export async function getDemoUser(id: DemoUserId): Promise<SessionView["user"] | null> {
  const [user] = await getDb().select({ id: users.id, displayName: users.displayName })
    .from(users).where(and(eq(users.id, id), eq(users.isDemo, true)));
  return user ? { ...user, role: roles[id] } : null;
}

export async function requireSession(request: NextRequest) {
  const id = demoEnabled() ? verifySession(request.cookies.get(SESSION_COOKIE)?.value) : null;
  const user = id ? await getDemoUser(id) : null;
  if (!user) throw new ApiError("UNAUTHENTICATED");
  return user;
}
