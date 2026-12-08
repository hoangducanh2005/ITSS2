import { z } from "zod";

export const demoUserIdSchema = z.enum(["demo-a", "demo-b", "demo-outsider"]);
export const demoSessionRequestSchema = z.object({ demoUserId: demoUserIdSchema }).strict();

export const sessionViewSchema = z.object({
  user: z.object({
    id: z.string().min(1),
    displayName: z.string().min(1),
    role: z.enum(["A", "B", "OUTSIDER"]),
  }),
});

export type DemoUserId = z.infer<typeof demoUserIdSchema>;
export type SessionView = z.infer<typeof sessionViewSchema>;
