import { z } from "zod";

const databaseUrlSchema = z.string().url().regex(/^postgres(?:ql)?:\/\//);
const sessionSecretSchema = z.string().min(32).refine((secret) => secret !== "replace-with-a-long-random-secret");

export function getDatabaseUrl(value = process.env.DATABASE_URL) {
  const result = databaseUrlSchema.safeParse(value);
  if (!result.success) throw new Error("Invalid PostgreSQL connection configuration.");
  const url = new URL(result.data);
  if (url.hostname.endsWith(".neon.tech") && url.searchParams.get("sslmode") === "require") {
    // Preserve hostname and certificate verification across pg driver versions.
    url.searchParams.set("sslmode", "verify-full");
    return url.toString();
  }
  return result.data;
}

export function getSessionSecret() {
  const result = sessionSecretSchema.safeParse(process.env.SESSION_SECRET);
  if (!result.success) throw new Error("Invalid session configuration.");
  return result.data;
}
