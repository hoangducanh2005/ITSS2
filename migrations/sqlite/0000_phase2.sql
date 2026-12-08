CREATE TABLE users (
  id TEXT NOT NULL PRIMARY KEY,
  display_name TEXT NOT NULL,
  is_demo INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0, 1)),
  contact_channel TEXT,
  contact_value TEXT,
  CONSTRAINT users_contact_pair CHECK (
    (contact_channel IS NULL AND contact_value IS NULL)
    OR (NULLIF(contact_channel, '') IS NOT NULL AND NULLIF(contact_value, '') IS NOT NULL)
  )
);

CREATE TABLE courses (
  code TEXT NOT NULL PRIMARY KEY,
  title TEXT NOT NULL
);

CREATE TABLE classes (
  course_code TEXT NOT NULL REFERENCES courses(code),
  code TEXT NOT NULL,
  PRIMARY KEY (course_code, code)
);

CREATE TABLE swap_matches (
  id TEXT NOT NULL PRIMARY KEY,
  user_a_id TEXT NOT NULL REFERENCES users(id),
  user_b_id TEXT NOT NULL REFERENCES users(id),
  course_code TEXT NOT NULL,
  class_a_code TEXT NOT NULL,
  class_b_code TEXT NOT NULL,
  consent_a INTEGER NOT NULL DEFAULT 0 CHECK (consent_a IN (0, 1)),
  consent_b INTEGER NOT NULL DEFAULT 0 CHECK (consent_b IN (0, 1)),
  status TEXT NOT NULL DEFAULT 'PENDING',
  scheduled_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (course_code, class_a_code) REFERENCES classes(course_code, code),
  FOREIGN KEY (course_code, class_b_code) REFERENCES classes(course_code, code),
  CONSTRAINT swap_matches_distinct_users CHECK (user_a_id <> user_b_id),
  CONSTRAINT swap_matches_state CHECK (
    (status = 'PENDING' AND NOT (consent_a AND consent_b) AND scheduled_at IS NULL)
    OR (status = 'ACCEPTED' AND consent_a AND consent_b AND scheduled_at IS NULL)
    OR (status = 'REJECTED' AND scheduled_at IS NULL)
    OR (status = 'SCHEDULED' AND consent_a AND consent_b AND scheduled_at IS NOT NULL)
  )
);

CREATE INDEX swap_matches_user_a_idx ON swap_matches(user_a_id);
CREATE INDEX swap_matches_user_b_idx ON swap_matches(user_b_id);
