import { z } from "zod";

const code = z.string().refine((value) => value.trim().length > 0);

export const comboCourseSchema = z.object({
  courseCode: code,
  classCode: code,
  alternativeClassCodes: z.array(code),
}).strict();

export const comboSchema = z.object({
  version: z.literal(1),
  courses: z.array(comboCourseSchema),
}).strict();

export type Combo = z.infer<typeof comboSchema>;
export type ComboCourse = z.infer<typeof comboCourseSchema>;
