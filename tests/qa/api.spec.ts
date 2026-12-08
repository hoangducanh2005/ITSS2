import type { APIResponse } from "@playwright/test";
import { apiErrorSchema, matchViewSchema } from "@/lib/contracts/match";
import { expect, test } from "./fixtures";

async function readMatch(response: APIResponse) {
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toContain("no-store");
  const { data }: { data: unknown } = await response.json();
  const match = matchViewSchema.parse(data);
  expect(data).toEqual(match);
  return match;
}

async function expectError(response: APIResponse, status: number, code: string) {
  expect(response.status()).toBe(status);
  const body = await response.json();
  expect(body).toEqual({ error: { code, message: expect.any(String) } });
  apiErrorSchema.parse(body);
}

const morning = "2099-01-01T09:00:00+07:00";

test("HTTP sessions reject malformed input and protect outsider reads and writes", async ({ client, createMatch }) => {
  const id = await createMatch(true);
  const path = `/api/swaps/${id}`;
  const [guest, outsider, actor] = await Promise.all([client(), client("demo-outsider"), client("demo-a")]);
  await expectError(await guest.get(path), 401, "UNAUTHENTICATED");
  await expectError(await guest.post("/api/demo/session", { data: { demoUserId: "unknown" } }), 400, "INVALID_INPUT");
  await expectError(await actor.post(`${path}/accept`, { headers: { Origin: "https://foreign.test" }, data: {} }), 403, "INVALID_ORIGIN");
  await expectError(await actor.post(`${path}/accept`, { data: { actorId: "demo-b" } }), 400, "INVALID_INPUT");
  expect(await (await outsider.get("/api/swaps")).json()).toEqual({ data: [] });
  const missing = await outsider.get("/api/swaps/missing-id");
  await expectError(missing, 404, "MATCH_NOT_FOUND");
  expect(await (await outsider.get(path)).json()).toEqual(await missing.json());
  for (const operation of ["accept", "reject", "schedule"]) {
    await expectError(await outsider.post(`${path}/${operation}`, { data: operation === "schedule" ? { scheduledAt: morning } : {} }), 404, "MATCH_NOT_FOUND");
  }
  expect((await actor.delete("/api/session")).headers()["set-cookie"]).toContain("Max-Age=0");
  await expectError(await actor.get("/api/session"), 401, "UNAUTHENTICATED");
});

test("each consent is independent, contact is gated and rejection is terminal", async ({ client, createMatch }) => {
  const id = await createMatch();
  const path = `/api/swaps/${id}`;
  const [a, b] = await Promise.all([client("demo-a"), client("demo-b")]);
  await expectError(await a.post(`${path}/schedule`, { data: { scheduledAt: morning } }), 409, "INVALID_STATE");
  expect(await readMatch(await a.post(`${path}/accept`))).not.toHaveProperty("contact");
  const bState = await readMatch(await b.get(path));
  expect(bState).toMatchObject({ myRole: "B", myConsent: false, otherConsent: true, status: "PENDING" });
  expect(bState).not.toHaveProperty("contact");
  const pendingList = await (await a.get("/api/swaps")).json();
  const pending = pendingList.data.find((item: { matchId: string }) => item.matchId === id);
  expect(pending).toMatchObject({ status: "PENDING", myConsent: true, otherConsent: false });
  expect(pending).not.toHaveProperty("contact");
  expect(await readMatch(await a.post(`${path}/accept`, { data: {} }))).toMatchObject({ status: "PENDING" });
  expect(await readMatch(await b.post(`${path}/accept`, { data: {} }))).toMatchObject({ status: "ACCEPTED", contact: { value: "demo-a@example.test" } });
  expect(await readMatch(await a.get(path))).toMatchObject({ status: "ACCEPTED", contact: { value: "demo-b@example.test" } });

  const rejected = await readMatch(await a.post(`${path}/reject`));
  expect(rejected).toMatchObject({ status: "REJECTED", myConsent: true, otherConsent: true });
  expect(rejected).not.toHaveProperty("contact");
  expect(await readMatch(await b.post(`${path}/reject`))).toMatchObject({ status: "REJECTED" });
  const rejectedList = await (await b.get("/api/swaps")).json();
  const listedRejection = rejectedList.data.find((item: { matchId: string }) => item.matchId === id);
  expect(listedRejection).toMatchObject({ status: "REJECTED" });
  expect(listedRejection).not.toHaveProperty("contact");
  await expectError(await a.post(`${path}/accept`), 409, "INVALID_STATE");
  await expectError(await b.post(`${path}/schedule`, { data: { scheduledAt: morning } }), 409, "INVALID_STATE");
});

test("competing requests preserve both consents and exactly one scheduled time", async ({ client, createMatch }) => {
  const path = `/api/swaps/${await createMatch()}`;
  const [a, b] = await Promise.all([client("demo-a"), client("demo-b")]);
  const consents = await Promise.all([a.post(`${path}/accept`), b.post(`${path}/accept`)]);
  expect(consents.map((response) => response.status())).toEqual([200, 200]);
  expect(await readMatch(await a.get(path))).toMatchObject({ status: "ACCEPTED", myConsent: true, otherConsent: true });
  for (const invalid of ["2099-01-01T09:00:00", "2099-02-30T09:00:00+07:00", "2000-01-01T00:00:00Z"]) {
    await expectError(await a.post(`${path}/schedule`, { data: { scheduledAt: invalid } }), 400, "INVALID_INPUT");
  }
  const times = [morning, "2099-01-01T10:00:00+07:00"];
  const updates = await Promise.all([a, b].map((actor, index) => actor.post(`${path}/schedule`, { data: { scheduledAt: times[index] } })));
  expect(updates.map((response) => response.status()).sort()).toEqual([200, 409]);
  const winner = updates.findIndex((response) => response.ok());
  const scheduledAt = new Date(times[winner]).toISOString();
  expect(await readMatch(await b.get(path))).toMatchObject({ status: "SCHEDULED", scheduledAt });
  expect(await readMatch(await a.post(`${path}/schedule`, { data: { scheduledAt } }))).toMatchObject({ status: "SCHEDULED", scheduledAt });
  await expectError(await b.post(`${path}/reject`), 409, "INVALID_STATE");
});

test("a reject and schedule race has one terminal result", async ({ client, createMatch }) => {
  const path = `/api/swaps/${await createMatch(true)}`;
  const [a, b] = await Promise.all([client("demo-a"), client("demo-b")]);
  const [reject, schedule] = await Promise.all([a.post(`${path}/reject`), b.post(`${path}/schedule`, { data: { scheduledAt: morning } })]);
  expect([reject.status(), schedule.status()].sort()).toEqual([200, 409]);
  const state = await readMatch(await a.get(path));
  if (reject.ok()) {
    expect(state).toMatchObject({ status: "REJECTED", scheduledAt: null });
    expect(state).not.toHaveProperty("contact");
  } else {
    expect(state).toMatchObject({ status: "SCHEDULED", scheduledAt: "2099-01-01T02:00:00.000Z", contact: { value: "demo-b@example.test" } });
  }
});
