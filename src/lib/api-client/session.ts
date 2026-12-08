import { apiRequest } from "@/lib/api-client/http";
import { isMockApiEnabled, mockClearSession, mockCreateSession, mockGetSession } from "@/lib/api-client/mock";
import { demoUserIdSchema, sessionViewSchema, type DemoUserId, type SessionView } from "@/lib/contracts/session";

export async function getSession(): Promise<SessionView | null> {
  if (isMockApiEnabled) return mockGetSession();

  const response = await fetch("/api/session", { credentials: "include", headers: { Accept: "application/json" } });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error("Không thể tải phiên đăng nhập.");
  return sessionViewSchema.parse(await response.json());
}

export async function createDemoSession(userId: DemoUserId): Promise<SessionView> {
  const parsedUserId = demoUserIdSchema.parse(userId);
  if (isMockApiEnabled) return mockCreateSession(parsedUserId);
  return sessionViewSchema.parse(await apiRequest<unknown>("/api/demo/session", {
    method: "POST",
    body: JSON.stringify({ demoUserId: parsedUserId }),
  }));
}

export async function clearSession(): Promise<void> {
  if (isMockApiEnabled) return mockClearSession();
  await apiRequest<unknown>("/api/session", { method: "DELETE" });
}
