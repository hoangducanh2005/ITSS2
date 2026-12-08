import type { MatchView } from "@/lib/contracts/match";
import type { DemoUserId, SessionView } from "@/lib/contracts/session";

type MockState = {
  currentUser: DemoUserId | null;
  consentA: boolean;
  consentB: boolean;
  status: MatchView["status"];
  scheduledAt: string | null;
};

const state: MockState = {
  currentUser: null,
  consentA: false,
  consentB: false,
  status: "PENDING",
  scheduledAt: null,
};

export const isMockApiEnabled = process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_USE_MOCK_API === "true";

const users: Record<DemoUserId, SessionView["user"]> = {
  "demo-a": { id: "demo-a", displayName: "Người dùng A (demo)", role: "A" },
  "demo-b": { id: "demo-b", displayName: "Người dùng B (demo)", role: "B" },
  "demo-outsider": { id: "demo-outsider", displayName: "Người ngoài match (demo)", role: "OUTSIDER" },
};

function getMatchForCurrentUser(): MatchView[] {
  if (!state.currentUser || state.currentUser === "demo-outsider") return [];

  const myRole = state.currentUser === "demo-a" ? "A" : "B";
  const myConsent = myRole === "A" ? state.consentA : state.consentB;
  const otherConsent = myRole === "A" ? state.consentB : state.consentA;
  const contact = state.consentA && state.consentB && state.status !== "REJECTED"
    ? { channel: "email", value: myRole === "A" ? "demo-b@example.test" : "demo-a@example.test" }
    : undefined;

  return [{
    matchId: "demo-match-001",
    myConsent,
    otherConsent,
    status: state.status,
    scheduledAt: state.scheduledAt,
    myRole,
    courseCode: "DEMO101",
    classCode: myRole === "A" ? "DEMO-01" : "DEMO-02",
    ...(contact ? { contact } : {}),
  }];
}

export async function mockGetSession(): Promise<SessionView | null> {
  return state.currentUser ? { user: users[state.currentUser] } : null;
}

export async function mockCreateSession(userId: DemoUserId): Promise<SessionView> {
  state.currentUser = userId;
  return { user: users[userId] };
}

export async function mockClearSession(): Promise<void> {
  state.currentUser = null;
}

export async function mockListSwaps(): Promise<{ data: MatchView[] }> {
  return { data: getMatchForCurrentUser() };
}

export async function mockGetSwap(): Promise<{ data: MatchView }> {
  const match = getMatchForCurrentUser()[0];
  if (!match) throw new Error("Không tìm thấy match demo.");
  return { data: match };
}

export async function mockAccept(): Promise<{ data: MatchView }> {
  if (state.currentUser === "demo-a") state.consentA = true;
  if (state.currentUser === "demo-b") state.consentB = true;
  if (state.consentA && state.consentB) state.status = "ACCEPTED";
  return mockGetSwap();
}

export async function mockReject(): Promise<{ data: MatchView }> {
  state.status = "REJECTED";
  return mockGetSwap();
}

export async function mockSchedule(scheduledAt: string): Promise<{ data: MatchView }> {
  state.scheduledAt = scheduledAt;
  state.status = "SCHEDULED";
  return mockGetSwap();
}
