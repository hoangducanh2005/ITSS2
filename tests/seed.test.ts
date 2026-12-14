import { describe, expect, it, vi } from "vitest";
import { seedDemo } from "../scripts/seed-demo";

type FakeUser = { id: string; isDemo: boolean };

function fakeDatabase(existingUsers: FakeUser[]) {
  const inserts: unknown[] = [];
  const tx = {
    select: () => ({
      from: () => ({
        where: async () => existingUsers,
      }),
    }),
    insert: () => ({
      values: (values: unknown) => {
        inserts.push(values);
        return {
          onConflictDoNothing: async () => undefined,
        };
      },
    }),
  };
  return {
    inserts,
    database: { transaction: async (callback: (transaction: typeof tx) => Promise<void>) => callback(tx) },
  };
}

describe("demo seed", () => {
  it("inserts all demo users on a fresh database", async () => {
    vi.stubEnv("DEMO_MODE", "true");
    const fake = fakeDatabase([]);

    await seedDemo(fake.database as never);

    expect(fake.inserts[0]).toEqual([
      expect.objectContaining({ id: "demo-a", isDemo: true }),
      expect.objectContaining({ id: "demo-b", isDemo: true }),
      expect.objectContaining({ id: "demo-outsider", isDemo: true }),
    ]);
    vi.unstubAllEnvs();
  });

  it("does not duplicate existing demo users and rejects reserved IDs", async () => {
    vi.stubEnv("DEMO_MODE", "true");
    const existing = [
      { id: "demo-a", isDemo: true },
      { id: "demo-b", isDemo: true },
      { id: "demo-outsider", isDemo: true },
    ];
    const fake = fakeDatabase(existing);
    await seedDemo(fake.database as never);
    expect(fake.inserts[0]).toEqual({ code: "DEMO101", title: "Học phần minh họa" });

    const reserved = fakeDatabase([{ id: "demo-a", isDemo: false }]);
    await expect(seedDemo(reserved.database as never)).rejects.toThrow("reserved");
    vi.unstubAllEnvs();
  });
});
