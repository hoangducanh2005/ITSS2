import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { test as base, expect, type APIRequestContext, type BrowserContext } from "@playwright/test";

type TestDatabase = {
  query: (sql: string, values: unknown[]) => Promise<unknown>;
  end: () => Promise<void>;
};

const requireFromRepo = createRequire(resolve("package.json"));

function protectionHeaders(): Record<string, string> {
  const token = process.env.PHASE2_QA_VERCEL_OIDC;
  if (token) return { "x-vercel-trusted-oidc-idp-token": token };
  const bypass = process.env.PHASE2_QA_VERCEL_BYPASS;
  return bypass ? { "x-vercel-protection-bypass": bypass } : {};
}

export async function protectContext(context: BrowserContext, origin: string) {
  const headers = protectionHeaders();
  if (!Object.keys(headers).length) return;
  await context.route((url) => url.origin === origin, (route) => route.continue({
    headers: { ...route.request().headers(), ...headers },
  }));
}

export type Actor = "demo-a" | "demo-b" | "demo-outsider";

type Fixtures = {
  createMatch: (bothConsented?: boolean) => Promise<string>;
  client: (actor?: Actor) => Promise<APIRequestContext>;
};

export const test = base.extend<Fixtures>({
  createMatch: async ({}, provide) => {
    const qaDatabaseURL = process.env.PHASE2_QA_DATABASE_URL;
    if (!qaDatabaseURL) throw new Error("Set PHASE2_QA_DATABASE_URL to the isolated, migrated and seeded QA database.");

    const url = new URL(qaDatabaseURL);
    if (url.hostname.endsWith(".neon.tech") && url.searchParams.get("sslmode") === "require") {
      url.searchParams.set("sslmode", "verify-full");
    }
    const { Pool } = requireFromRepo("pg") as { Pool: new (config: { connectionString: string; connectionTimeoutMillis: number }) => TestDatabase };
    const db = new Pool({ connectionString: url.toString(), connectionTimeoutMillis: 5000 });
    const ids: string[] = [];
    try {
      await provide(async (bothConsented = false) => {
        const id = `qa-match-${randomUUID()}`;
        await db.query(`INSERT INTO swap_matches
          (id, user_a_id, user_b_id, course_code, class_a_code, class_b_code, consent_a, consent_b, status)
          VALUES ($1, 'demo-a', 'demo-b', 'DEMO101', 'DEMO-01', 'DEMO-02', $2, $2, $3)`,
        [id, bothConsented, bothConsented ? "ACCEPTED" : "PENDING"]);
        ids.push(id);
        return id;
      });
    } finally {
      try {
        if (ids.length) await db.query("DELETE FROM swap_matches WHERE id = ANY($1::text[])", [ids]);
      } finally {
        await db.end();
      }
    }
  },
  client: async ({ playwright, baseURL }, provide) => {
    if (!baseURL) throw new Error("QA base URL is required.");
    const contexts: APIRequestContext[] = [];
    try {
      await provide(async (actor) => {
        const client = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { Origin: baseURL, ...protectionHeaders() } });
        contexts.push(client);
        if (actor) {
          const response = await client.post("/api/demo/session", { data: { demoUserId: actor } });
          expect(response.status()).toBe(200);
          expect(await response.json()).toMatchObject({ user: { id: actor } });
        }
        return client;
      });
    } finally {
      await Promise.all(contexts.map((context) => context.dispose()));
    }
  },
});

export { expect };
