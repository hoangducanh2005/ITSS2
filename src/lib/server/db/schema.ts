import { sql } from "drizzle-orm";
import { boolean, check, foreignKey, index, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import type { MatchStatus } from "../../contracts/match";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  displayName: text("display_name").notNull(),
  isDemo: boolean("is_demo").notNull().default(false),
  contactChannel: text("contact_channel"),
  contactValue: text("contact_value"),
}, (table) => [
  check("users_contact_pair", sql`(${table.contactChannel} is null and ${table.contactValue} is null) or
    (nullif(${table.contactChannel}, '') is not null and nullif(${table.contactValue}, '') is not null)`),
]);

export const courses = pgTable("courses", {
  code: text("code").primaryKey(),
  title: text("title").notNull(),
});

export const classes = pgTable("classes", {
  courseCode: text("course_code").notNull().references(() => courses.code),
  code: text("code").notNull(),
}, (table) => [primaryKey({ columns: [table.courseCode, table.code] })]);

export const swapMatches = pgTable("swap_matches", {
  id: text("id").primaryKey(),
  userAId: text("user_a_id").notNull().references(() => users.id),
  userBId: text("user_b_id").notNull().references(() => users.id),
  courseCode: text("course_code").notNull(),
  classACode: text("class_a_code").notNull(),
  classBCode: text("class_b_code").notNull(),
  consentA: boolean("consent_a").notNull().default(false),
  consentB: boolean("consent_b").notNull().default(false),
  status: text("status").$type<MatchStatus>().notNull().default("PENDING"),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true, precision: 3 }),
  updatedAt: timestamp("updated_at", { withTimezone: true, precision: 3 }).notNull().defaultNow(),
}, (table) => [
  foreignKey({ name: "swap_matches_class_a_fk", columns: [table.courseCode, table.classACode], foreignColumns: [classes.courseCode, classes.code] }),
  foreignKey({ name: "swap_matches_class_b_fk", columns: [table.courseCode, table.classBCode], foreignColumns: [classes.courseCode, classes.code] }),
  index("swap_matches_user_a_idx").on(table.userAId),
  index("swap_matches_user_b_idx").on(table.userBId),
  check("swap_matches_distinct_users", sql`${table.userAId} <> ${table.userBId}`),
  check("swap_matches_state", sql`
    (${table.status} = 'PENDING' and not (${table.consentA} and ${table.consentB}) and ${table.scheduledAt} is null)
    or (${table.status} = 'ACCEPTED' and ${table.consentA} and ${table.consentB} and ${table.scheduledAt} is null)
    or (${table.status} = 'REJECTED' and ${table.scheduledAt} is null)
    or (${table.status} = 'SCHEDULED' and ${table.consentA} and ${table.consentB} and ${table.scheduledAt} is not null)
  `),
]);
