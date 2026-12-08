import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const [databaseFile] = process.argv.slice(2);
if (!databaseFile) throw new Error("Usage: npm run db:migrate:sqlite -- <database-file>");

const folder = new URL("../migrations/sqlite/", import.meta.url);
const database = new DatabaseSync(databaseFile, { enableForeignKeyConstraints: true });
try {
  database.exec("PRAGMA busy_timeout = 5000; BEGIN IMMEDIATE;");
  database.exec("CREATE TABLE IF NOT EXISTS phase2_migrations (name TEXT NOT NULL PRIMARY KEY);");
  const hasMigration = database.prepare("SELECT name FROM phase2_migrations WHERE name = ?");
  const recordMigration = database.prepare("INSERT INTO phase2_migrations (name) VALUES (?)");
  for (const name of readdirSync(folder).filter((file) => file.endsWith(".sql")).sort()) {
    if (hasMigration.get(name)) continue;
    database.exec(readFileSync(new URL(name, folder), "utf8"));
    recordMigration.run(name);
  }
  database.exec("COMMIT;");
  console.log("SQLite migrations are up to date.");
} finally {
  database.close();
}
