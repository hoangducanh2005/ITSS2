import { describe, expect, it } from "vitest";
import { matchViewSchema } from "@/lib/contracts/match";
import { actorStateCopy, canReject, getActorState } from "@/components/swap/status";

describe("Phase 2 bootstrap", () => {
  it("validates the shared match contract without exposing contact prematurely", () => {
    const result = matchViewSchema.parse({
      matchId: "demo-match-001",
      myConsent: true,
      otherConsent: false,
      status: "PENDING",
      scheduledAt: null,
      myRole: "A",
      courseCode: "DEMO101",
      classCode: "DEMO-01",
    });

    expect(result.contact).toBeUndefined();
    expect(result.status).toBe("PENDING");
  });

  it("derives actor-facing labels from consent state", () => {
    expect(actorStateCopy[getActorState({ myConsent: false, otherConsent: true, status: "PENDING" })].label).toBe("Chờ bạn đồng ý");
    expect(actorStateCopy[getActorState({ myConsent: true, otherConsent: false, status: "PENDING" })].label).toBe("Chờ đối phương");
    expect(actorStateCopy[getActorState({ myConsent: true, otherConsent: true, status: "ACCEPTED" })].label).toBe("Đã đồng ý");
    expect(actorStateCopy[getActorState({ myConsent: true, otherConsent: true, status: "SCHEDULED" })].label).toBe("Đã chốt giờ");
    expect(actorStateCopy[getActorState({ myConsent: false, otherConsent: false, status: "REJECTED" })].label).toBe("Đã từ chối");
  });

  it("allows rejection until the match is scheduled", () => {
    expect(canReject({ status: "PENDING" })).toBe(true);
    expect(canReject({ status: "ACCEPTED" })).toBe(true);
    expect(canReject({ status: "SCHEDULED" })).toBe(false);
    expect(canReject({ status: "REJECTED" })).toBe(false);
  });
});
