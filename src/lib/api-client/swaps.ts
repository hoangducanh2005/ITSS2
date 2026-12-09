import { apiRequest } from "@/lib/api-client/http";
import { isMockApiEnabled, mockAccept, mockGetSwap, mockListSwaps, mockReject, mockSchedule } from "@/lib/api-client/mock";
import { matchListResponseSchema, matchResponseSchema, scheduleRequestSchema, type MatchView } from "@/lib/contracts/match";

function parseMatchResponse(body: unknown): { data: MatchView } {
  return matchResponseSchema.parse(body);
}

export async function listSwaps(): Promise<{ data: MatchView[] }> {
  if (isMockApiEnabled) return mockListSwaps();
  return matchListResponseSchema.parse(await apiRequest<unknown>("/api/swaps"));
}

export async function getSwap(matchId: string): Promise<{ data: MatchView }> {
  if (isMockApiEnabled) return mockGetSwap();
  return parseMatchResponse(await apiRequest<unknown>(`/api/swaps/${encodeURIComponent(matchId)}`));
}

export async function acceptSwap(matchId: string): Promise<{ data: MatchView }> {
  if (isMockApiEnabled) return mockAccept();
  return parseMatchResponse(await apiRequest<unknown>(`/api/swaps/${encodeURIComponent(matchId)}/accept`, { method: "POST", body: "{}" }));
}

export async function rejectSwap(matchId: string): Promise<{ data: MatchView }> {
  if (isMockApiEnabled) return mockReject();
  return parseMatchResponse(await apiRequest<unknown>(`/api/swaps/${encodeURIComponent(matchId)}/reject`, { method: "POST", body: "{}" }));
}

export async function scheduleSwap(matchId: string, scheduledAt: string): Promise<{ data: MatchView }> {
  if (isMockApiEnabled) return mockSchedule(scheduledAt);
  const body = scheduleRequestSchema.parse({ scheduledAt });
  return parseMatchResponse(await apiRequest<unknown>(`/api/swaps/${encodeURIComponent(matchId)}/schedule`, {
    method: "POST",
    body: JSON.stringify(body),
  }));
}
