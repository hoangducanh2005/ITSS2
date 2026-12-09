import type { MatchStatus, MatchView } from "@/lib/contracts/match";

export type ActorState = "WAITING_FOR_ME" | "WAITING_FOR_OTHER" | "ACCEPTED" | "SCHEDULED" | "REJECTED";

export function getActorState(match: Pick<MatchView, "myConsent" | "otherConsent" | "status">): ActorState {
  if (match.status === "REJECTED") return "REJECTED";
  if (match.status === "SCHEDULED") return "SCHEDULED";
  if (!match.myConsent) return "WAITING_FOR_ME";
  if (!match.otherConsent) return "WAITING_FOR_OTHER";
  return "ACCEPTED";
}

export const actorStateCopy: Record<ActorState, { label: string; tone: string }> = {
  WAITING_FOR_ME: { label: "Chờ bạn đồng ý", tone: "bg-amber text-amber-950" },
  WAITING_FOR_OTHER: { label: "Chờ đối phương", tone: "bg-slate-100 text-slate-700" },
  ACCEPTED: { label: "Đã đồng ý", tone: "bg-mint text-emerald-950" },
  SCHEDULED: { label: "Đã chốt giờ", tone: "bg-blue-100 text-blue-950" },
  REJECTED: { label: "Đã từ chối", tone: "bg-red-100 text-red-900" },
};

export function canAccept(match: Pick<MatchView, "myConsent" | "status">) {
  return match.status === ("PENDING" satisfies MatchStatus) && !match.myConsent;
}

export function canReject(match: Pick<MatchView, "status">) {
  return match.status === "PENDING" || match.status === "ACCEPTED";
}

export function canSchedule(match: Pick<MatchView, "status" | "myConsent" | "otherConsent">) {
  return match.status === "ACCEPTED" && match.myConsent && match.otherConsent;
}
