import { describe, expect, it } from "vitest";
import { matchViewSchema } from "@/lib/contracts/match";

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
});
