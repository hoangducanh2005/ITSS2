import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { getDatabaseUrl } from "../../config/env";

export function createPool(connectionString: string) {
  const pool = new Pool({
    connectionString,
    max: 3,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 5_000,
    allowExitOnIdle: true,
  });
  pool.on("error", () => console.error("Idle PostgreSQL connection failed."));
  return pool;
}

let db: ReturnType<typeof drizzle> | undefined;

export function getDb() {
  db ??= drizzle(createPool(getDatabaseUrl()));
  return db;
}
