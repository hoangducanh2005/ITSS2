import { and, asc, eq, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { MatchView } from "../contracts/match";
import { getDb } from "./db/client";
import { swapMatches, users } from "./db/schema";
import { ApiError } from "./http";

type Db = ReturnType<typeof getDb>;
type Transaction = Parameters<Parameters<Db["transaction"]>[0]>[0];
type Match = typeof swapMatches.$inferSelect;
type Mutation = { action: "accept" | "reject" } | { action: "schedule"; scheduledAt: Date };

const userA = alias(users, "user_a");
const userB = alias(users, "user_b");

function selectMatches(db: Db | Transaction, actorId: string, matchId?: string) {
  const other = alias(users, "other_user");
  return db.select({ match: swapMatches, contactChannel: other.contactChannel, contactValue: other.contactValue })
    .from(swapMatches)
    .innerJoin(userA, and(eq(swapMatches.userAId, userA.id), eq(userA.isDemo, true)))
    .innerJoin(userB, and(eq(swapMatches.userBId, userB.id), eq(userB.isDemo, true)))
    .leftJoin(other, and(
      eq(other.id, sql`case when ${swapMatches.userAId} = ${actorId} then ${swapMatches.userBId} else ${swapMatches.userAId} end`),
      eq(swapMatches.consentA, true),
      eq(swapMatches.consentB, true),
      or(eq(swapMatches.status, "ACCEPTED"), eq(swapMatches.status, "SCHEDULED")),
    ))
    .where(and(
      or(eq(swapMatches.userAId, actorId), eq(swapMatches.userBId, actorId)),
      matchId === undefined ? undefined : eq(swapMatches.id, matchId),
    ));
}

type MatchRow = Awaited<ReturnType<typeof selectMatches>>[number];

function toMatchView({ match, contactChannel, contactValue }: MatchRow, actorId: string): MatchView {
  const isA = match.userAId === actorId;
  return {
    matchId: match.id,
    myRole: isA ? "A" : "B",
    myConsent: isA ? match.consentA : match.consentB,
    otherConsent: isA ? match.consentB : match.consentA,
    status: match.status,
    scheduledAt: match.scheduledAt?.toISOString() ?? null,
    courseCode: match.courseCode,
    classCode: isA ? match.classACode : match.classBCode,
    ...(contactChannel && contactValue ? { contact: { channel: contactChannel, value: contactValue } } : {}),
  };
}

export async function listMatches(actorId: string) {
  const rows = await selectMatches(getDb(), actorId).orderBy(asc(swapMatches.id));
  return rows.map((row) => toMatchView(row, actorId));
}

export async function getMatch(actorId: string, matchId: string) {
  const [row] = await selectMatches(getDb(), actorId, matchId);
  if (!row) throw new ApiError("MATCH_NOT_FOUND");
  return toMatchView(row, actorId);
}

function nextState(match: Match, actorId: string, mutation: Mutation): Partial<Match> | null {
  if (match.status === "REJECTED") {
    if (mutation.action === "reject") return null;
    throw new ApiError("INVALID_STATE", "Yêu cầu đổi lớp đã bị từ chối.");
  }
  if (match.status === "SCHEDULED") {
    if (mutation.action === "schedule" && match.scheduledAt?.getTime() === mutation.scheduledAt.getTime()) return null;
    throw new ApiError("INVALID_STATE", "Yêu cầu đổi lớp đã chốt giờ.");
  }
  if (mutation.action === "reject") return { status: "REJECTED" };
  if (mutation.action === "schedule") {
    if (mutation.scheduledAt.getTime() <= Date.now()) throw new ApiError("INVALID_INPUT", "Thời gian chốt phải nằm trong tương lai.");
    if (match.status !== "ACCEPTED") throw new ApiError("INVALID_STATE", "Cả hai người phải đồng ý trước khi chốt giờ.");
    return { status: "SCHEDULED", scheduledAt: mutation.scheduledAt };
  }

  const isA = match.userAId === actorId;
  if (isA ? match.consentA : match.consentB) return null;
  const consentA = isA || match.consentA;
  const consentB = !isA || match.consentB;
  return { consentA, consentB, status: consentA && consentB ? "ACCEPTED" : "PENDING" };
}

export async function mutateMatch(actorId: string, matchId: string, mutation: Mutation) {
  return getDb().transaction(async (tx) => {
    // A competing writer must finish before this request decides the transition.
    const [row] = await selectMatches(tx, actorId, matchId).for("update", { of: swapMatches });
    if (!row) throw new ApiError("MATCH_NOT_FOUND");

    const update = nextState(row.match, actorId, mutation);
    if (update) {
      await tx.update(swapMatches).set({ ...update, updatedAt: sql`clock_timestamp()` }).where(eq(swapMatches.id, matchId));
    }
    const [updated] = await selectMatches(tx, actorId, matchId);
    if (!updated) throw new ApiError("MATCH_NOT_FOUND");
    return toMatchView(updated, actorId);
  });
}
