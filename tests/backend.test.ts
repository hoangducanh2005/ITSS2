import { randomBytes, randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { POST as login } from "@/app/api/demo/session/route";
import { DELETE as logout, GET as session } from "@/app/api/session/route";
import { GET as list } from "@/app/api/swaps/route";
import { GET as detail } from "@/app/api/swaps/[matchId]/route";
import { POST as accept } from "@/app/api/swaps/[matchId]/accept/route";
import { POST as reject } from "@/app/api/swaps/[matchId]/reject/route";
import { POST as schedule } from "@/app/api/swaps/[matchId]/schedule/route";
import { matchResponseSchema } from "@/lib/contracts/match";
import type { DemoUserId } from "@/lib/contracts/session";
import { createPool } from "@/lib/server/db/client";

const origin = "https://phase2.test";
const testUrl = process.env.PHASE2_TEST_DATABASE_URL;

function request(path: string, method = "GET", cookie = "", body?: unknown, source = origin) {
  return new NextRequest(`${origin}${path}`, {
    method,
    headers: { origin: source, cookie, "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function signIn(demoUserId: DemoUserId) {
  const response = await login(request("/api/demo/session", "POST", "", { demoUserId }));
  expect(response.status).toBe(200);
  const header = response.headers.get("set-cookie")!;
  expect(header).toMatch(/HttpOnly/i);
  expect(header).toMatch(/Secure/i);
  expect(header).toMatch(/SameSite=Lax/i);
  expect(await response.json()).toMatchObject({ user: { id: demoUserId } });
  return header.split(";")[0];
}

async function view(response: Response) {
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toContain("no-store");
  return matchResponseSchema.parse(await response.json()).data;
}

async function expectError(response: Response, status: number, code: string) {
  expect(response.status).toBe(status);
  expect(await response.json()).toEqual({ error: { code, message: expect.any(String) } });
  expect(response.headers.get("cache-control")).toContain("no-store");
}

describe.skipIf(!testUrl)("Phase 2 backend with PostgreSQL", () => {
  let pool: ReturnType<typeof createPool>;
  const created: string[] = [];

  beforeAll(() => {
    if (!testUrl || !["localhost", "127.0.0.1", "[::1]"].includes(new URL(testUrl).hostname)) {
      throw new Error("Use a dedicated local PostgreSQL database for integration tests.");
    }
    vi.stubEnv("DATABASE_URL", testUrl);
    vi.stubEnv("DEMO_MODE", "true");
    vi.stubEnv("SESSION_SECRET", randomBytes(32).toString("hex"));
    pool = createPool(testUrl);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    vi.stubEnv("DEMO_MODE", "true");
    if (created.length) await pool.query("DELETE FROM swap_matches WHERE id = ANY($1)", [created.splice(0)]);
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    await pool?.end();
  });

  async function freshMatch(ready = false) {
    const matchId = `test-match-${randomUUID()}`;
    await pool.query(`INSERT INTO swap_matches
      (id, user_a_id, user_b_id, course_code, class_a_code, class_b_code, consent_a, consent_b, status)
      VALUES ($1, 'demo-a', 'demo-b', 'DEMO101', 'DEMO-01', 'DEMO-02', $2, $2, $3)`,
    [matchId, ready, ready ? "ACCEPTED" : "PENDING"]);
    created.push(matchId);
    const path = `/api/swaps/${matchId}`;
    const context = { params: Promise.resolve({ matchId }) };
    return {
      matchId,
      get: (cookie: string) => detail(request(path, "GET", cookie), context),
      accept: (cookie: string, body?: unknown, source?: string) => accept(request(`${path}/accept`, "POST", cookie, body, source), context),
      reject: (cookie: string) => reject(request(`${path}/reject`, "POST", cookie, {}), context),
      schedule: (cookie: string, scheduledAt: string) => schedule(request(`${path}/schedule`, "POST", cookie, { scheduledAt }), context),
    };
  }

  it("validates signed, expiring allowlisted demo sessions and mutation origin", async () => {
    await expectError(await list(request("/api/swaps")), 401, "UNAUTHENTICATED");
    await expectError(await login(request("/api/demo/session", "POST", "", { demoUserId: "other" })), 400, "INVALID_INPUT");
    await expectError(await login(request("/api/demo/session", "POST", "", { demoUserId: "demo-b" }, "https://other.test")), 403, "INVALID_ORIGIN");
    const a = await signIn("demo-a");
    expect((await session(request("/api/session", "GET", a))).status).toBe(200);
    await expectError(await session(request("/api/session", "GET", a.replace("demo-a", "demo-b"))), 401, "UNAUTHENTICATED");
    expect((await logout(request("/api/session", "DELETE", a))).headers.get("set-cookie")).toMatch(/Max-Age=0/i);
    const now = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(now + 9 * 60 * 60 * 1000);
    await expectError(await session(request("/api/session", "GET", a)), 401, "UNAUTHENTICATED");
    vi.restoreAllMocks();
    vi.stubEnv("DEMO_MODE", "false");
    await expectError(await login(request("/api/demo/session", "POST", "", { demoUserId: "demo-a" })), 404, "DEMO_DISABLED");
    await expectError(await session(request("/api/session", "GET", a)), 401, "UNAUTHENTICATED");
  });

  it("applies consent independently and returns only eligible counterpart contact", async () => {
    const match = await freshMatch();
    const [a, b, outsider] = await Promise.all([signIn("demo-a"), signIn("demo-b"), signIn("demo-outsider")]);
    const outsideList = await list(request("/api/swaps", "GET", outsider));
    expect(await outsideList.json()).toEqual({ data: [] });
    for (const response of await Promise.all([match.get(outsider), match.accept(outsider), match.reject(outsider), match.schedule(outsider, "2099-01-01T00:00:00Z")])) {
      await expectError(response, 404, "MATCH_NOT_FOUND");
    }
    await expectError(await match.accept(a, { actorId: "demo-b" }), 400, "INVALID_INPUT");
    await expectError(await match.accept(a, {}, "https://other.test"), 403, "INVALID_ORIGIN");
    expect(await view(await match.get(a))).toMatchObject({ myRole: "A", myConsent: false, otherConsent: false });
    expect(await view(await match.accept(a))).not.toHaveProperty("contact");
    expect(await view(await match.accept(a, {}))).toMatchObject({ status: "PENDING", myConsent: true, otherConsent: false });
    const bList = await list(request("/api/swaps", "GET", b));
    const listed = (await bList.json()).data.find((item: { matchId: string }) => item.matchId === match.matchId);
    expect(listed).toMatchObject({ myRole: "B", myConsent: false, otherConsent: true });
    expect(listed).not.toHaveProperty("contact");
    expect(await view(await match.accept(b))).toMatchObject({ status: "ACCEPTED", contact: { value: "demo-a@example.test" } });
    expect(await view(await match.get(a))).toMatchObject({ status: "ACCEPTED", contact: { value: "demo-b@example.test" } });
    expect(await view(await match.reject(a))).not.toHaveProperty("contact");
    expect(await view(await match.reject(b))).toMatchObject({ status: "REJECTED", myConsent: true, otherConsent: true });
    await expectError(await match.accept(b), 409, "INVALID_STATE");
    await expectError(await match.schedule(a, "2099-01-01T00:00:00Z"), 409, "INVALID_STATE");
  });

  it("validates scheduling and serializes simultaneous consent and schedule requests", async () => {
    const match = await freshMatch();
    const [a, b] = await Promise.all([signIn("demo-a"), signIn("demo-b")]);
    await expectError(await match.schedule(a, "2099-01-01T09:00:00"), 400, "INVALID_INPUT");
    await expectError(await match.schedule(a, "2099-02-30T09:00:00+07:00"), 400, "INVALID_INPUT");
    await expectError(await match.schedule(a, "2000-01-01T09:00:00+07:00"), 400, "INVALID_INPUT");
    await expectError(await match.schedule(a, "2099-01-01T09:00:00+07:00"), 409, "INVALID_STATE");
    expect((await Promise.all([match.accept(a), match.accept(b)])).map((response) => response.status)).toEqual([200, 200]);
    expect(await view(await match.get(a))).toMatchObject({ status: "ACCEPTED", myConsent: true, otherConsent: true });
    const schedules = await Promise.all([match.schedule(a, "2099-01-01T09:00:00+07:00"), match.schedule(b, "2099-01-01T10:00:00+07:00")]);
    expect(schedules.map((response) => response.status).sort()).toEqual([200, 409]);
    const winner = await view(schedules.find((response) => response.ok)!);
    expect(winner.status).toBe("SCHEDULED");
    expect(["2099-01-01T02:00:00.000Z", "2099-01-01T03:00:00.000Z"]).toContain(winner.scheduledAt);
    expect(await view(await match.schedule(a, winner.scheduledAt!))).toEqual(await view(await match.get(a)));
    await expectError(await match.reject(b), 409, "INVALID_STATE");
    await expectError(await match.accept(a), 409, "INVALID_STATE");
  });

  it("allows only one competing reject and schedule to become terminal", async () => {
    const match = await freshMatch(true);
    const [a, b] = await Promise.all([signIn("demo-a"), signIn("demo-b")]);
    const responses = await Promise.all([match.reject(a), match.schedule(b, "2099-01-01T10:00:00+07:00")]);
    expect(responses.map((response) => response.status).sort()).toEqual([200, 409]);
    const final = await view(await match.get(b));
    expect(final.status).toBe(responses[0].ok ? "REJECTED" : "SCHEDULED");
    expect(Boolean(final.contact)).toBe(responses[1].ok);
  });
});
