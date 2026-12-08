import { z } from "zod";

export const matchStatusSchema = z.enum(["PENDING", "ACCEPTED", "REJECTED", "SCHEDULED"]);
export const matchRoleSchema = z.enum(["A", "B"]);

export const scheduleRequestSchema = z.object({
  scheduledAt: z.string().datetime({ offset: true })
    .regex(/(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/)
    .refine((value) => Number.isFinite(Date.parse(value))),
}).strict();

export const emptyMutationSchema = z.object({}).strict();

export const contactSchema = z.object({
  channel: z.string().min(1),
  value: z.string().min(1),
});

export const matchViewSchema = z.object({
  matchId: z.string().min(1),
  myConsent: z.boolean(),
  otherConsent: z.boolean(),
  status: matchStatusSchema,
  scheduledAt: z.string().datetime({ offset: true }).nullable(),
  myRole: matchRoleSchema,
  courseCode: z.string().min(1),
  classCode: z.string().min(1),
  contact: contactSchema.optional(),
});

export const matchListResponseSchema = z.object({
  data: z.array(matchViewSchema),
});

export const matchResponseSchema = z.object({ data: matchViewSchema });

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string().min(1),
    message: z.string().min(1),
  }),
});

export type MatchStatus = z.infer<typeof matchStatusSchema>;
export type MatchView = z.infer<typeof matchViewSchema>;
export type ApiError = z.infer<typeof apiErrorSchema>;
