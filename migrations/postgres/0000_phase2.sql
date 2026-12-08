CREATE TABLE "classes" (
	"course_code" text NOT NULL,
	"code" text NOT NULL,
	CONSTRAINT "classes_course_code_code_pk" PRIMARY KEY("course_code","code")
);
--> statement-breakpoint
CREATE TABLE "courses" (
	"code" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "swap_matches" (
	"id" text PRIMARY KEY NOT NULL,
	"user_a_id" text NOT NULL,
	"user_b_id" text NOT NULL,
	"course_code" text NOT NULL,
	"class_a_code" text NOT NULL,
	"class_b_code" text NOT NULL,
	"consent_a" boolean DEFAULT false NOT NULL,
	"consent_b" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'PENDING' NOT NULL,
	"scheduled_at" timestamp (3) with time zone,
	"updated_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "swap_matches_distinct_users" CHECK ("swap_matches"."user_a_id" <> "swap_matches"."user_b_id"),
	CONSTRAINT "swap_matches_state" CHECK (
    ("swap_matches"."status" = 'PENDING' and not ("swap_matches"."consent_a" and "swap_matches"."consent_b") and "swap_matches"."scheduled_at" is null)
    or ("swap_matches"."status" = 'ACCEPTED' and "swap_matches"."consent_a" and "swap_matches"."consent_b" and "swap_matches"."scheduled_at" is null)
    or ("swap_matches"."status" = 'REJECTED' and "swap_matches"."scheduled_at" is null)
    or ("swap_matches"."status" = 'SCHEDULED' and "swap_matches"."consent_a" and "swap_matches"."consent_b" and "swap_matches"."scheduled_at" is not null)
  )
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"display_name" text NOT NULL,
	"is_demo" boolean DEFAULT false NOT NULL,
	"contact_channel" text,
	"contact_value" text,
	CONSTRAINT "users_contact_pair" CHECK (("users"."contact_channel" is null and "users"."contact_value" is null) or
    (nullif("users"."contact_channel", '') is not null and nullif("users"."contact_value", '') is not null))
);
--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_course_code_courses_code_fk" FOREIGN KEY ("course_code") REFERENCES "public"."courses"("code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "swap_matches" ADD CONSTRAINT "swap_matches_user_a_id_users_id_fk" FOREIGN KEY ("user_a_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "swap_matches" ADD CONSTRAINT "swap_matches_user_b_id_users_id_fk" FOREIGN KEY ("user_b_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "swap_matches" ADD CONSTRAINT "swap_matches_class_a_fk" FOREIGN KEY ("course_code","class_a_code") REFERENCES "public"."classes"("course_code","code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "swap_matches" ADD CONSTRAINT "swap_matches_class_b_fk" FOREIGN KEY ("course_code","class_b_code") REFERENCES "public"."classes"("course_code","code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "swap_matches_user_a_idx" ON "swap_matches" USING btree ("user_a_id");--> statement-breakpoint
CREATE INDEX "swap_matches_user_b_idx" ON "swap_matches" USING btree ("user_b_id");