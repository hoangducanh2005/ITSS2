import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { getDatabaseUrl } from "../src/lib/config/env";
import { createPool } from "../src/lib/server/db/client";
import { seedDemo } from "./seed-demo";

async function main() {
  const action = process.argv[2];
  if (action !== "migrate" && action !== "seed") throw new Error("Expected migrate or seed.");

  const url = getDatabaseUrl(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);
  if (action === "migrate" && new URL(url).hostname.includes("-pooler.")) {
    throw new Error("Set DATABASE_URL_UNPOOLED to a direct PostgreSQL connection for migrations.");
  }
  const pool = createPool(url);
  try {
    if (action === "seed") {
      await seedDemo(drizzle(pool));
      console.log("Demo fixtures are present.");
      return;
    }

    const client = await pool.connect();
    try {
      await client.query("SELECT pg_advisory_lock(1726046071)");
      await migrate(drizzle(client), { migrationsFolder: "migrations/postgres" });
      console.log("PostgreSQL migrations are up to date.");
    } finally {
      // Close the direct connection to release its advisory lock even on failure.
      client.release(true);
    }
  } finally {
    await pool.end();
  }
}

main().catch((cause: unknown) => {
  const detail = cause instanceof Error ? /^(?:[0-9A-Z]{5})$/.exec(String((cause as NodeJS.ErrnoException).code))?.[0] : undefined;
  console.error(detail ? `Database command failed (${detail}).` : "Database command failed.");
  process.exitCode = 1;
});
