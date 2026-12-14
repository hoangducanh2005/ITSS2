import { inArray } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { demoUserIdSchema } from "../src/lib/contracts/session";
import { classes, courses, swapMatches, users } from "../src/lib/server/db/schema";
import combo from "../src/fixtures/demo-combo-v1.json";

const [userAId, userBId, outsiderId] = demoUserIdSchema.options;
const [{ courseCode, classCode: classACode, alternativeClassCodes: [classBCode] }] = combo.courses;
const match = { userAId, userBId, courseCode, classACode, classBCode };

export async function seedDemo(db: NodePgDatabase) {
  if (process.env.DEMO_MODE !== "true") throw new Error("Set DEMO_MODE=true for the demo database.");

  await db.transaction(async (tx) => {
    const demoUserRows = [
      { id: userAId, displayName: "Người dùng A (demo)", isDemo: true, contactChannel: "email", contactValue: "demo-a@example.test" },
      { id: userBId, displayName: "Người dùng B (demo)", isDemo: true, contactChannel: "email", contactValue: "demo-b@example.test" },
      { id: outsiderId, displayName: "Người ngoài match (demo)", isDemo: true },
    ] as const;
    const existingUsers = await tx.select({ id: users.id, isDemo: users.isDemo }).from(users)
      .where(inArray(users.id, demoUserIdSchema.options));
    const reservedUser = existingUsers.find((user) => !user.isDemo);
    if (reservedUser) throw new Error("Demo user ID is already reserved by an existing account.");
    const existingIds = new Set(existingUsers.map((user) => user.id));
    const missingUsers = demoUserRows.filter((user) => !existingIds.has(user.id));
    if (missingUsers.length > 0) await tx.insert(users).values(missingUsers);

    await tx.insert(courses).values({ code: courseCode, title: "Học phần minh họa" }).onConflictDoNothing();
    await tx.insert(classes).values([
      { courseCode, code: classACode },
      { courseCode, code: classBCode },
    ]).onConflictDoNothing();
    await tx.insert(swapMatches).values([
      { ...match, id: "demo-match-001" },
      { ...match, id: "demo-match-002", consentA: true },
      { ...match, id: "demo-match-003", consentA: true, consentB: true, status: "ACCEPTED" },
      { ...match, id: "demo-match-004", consentA: true, consentB: true, status: "SCHEDULED", scheduledAt: new Date(Date.now() + 7 * 86_400_000) },
      { ...match, id: "demo-match-005", consentA: true, consentB: true, status: "REJECTED" },
    ]).onConflictDoNothing();
  });
}
