-- NSCT Prep free tier schema
-- All tables prefixed nsct_ to avoid collisions with the main LMS schema.

CREATE TABLE IF NOT EXISTS nsct_users (
  id            SERIAL PRIMARY KEY,
  full_name     TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  whatsapp      TEXT NOT NULL,
  university    TEXT NOT NULL,
  programme     TEXT NOT NULL,
  semester      TEXT NOT NULL,
  city          TEXT,
  consent       BOOLEAN NOT NULL DEFAULT false,
  role          TEXT NOT NULL DEFAULT 'student',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS nsct_courses (
  id         SERIAL PRIMARY KEY,
  code       TEXT NOT NULL UNIQUE,
  name       TEXT NOT NULL,
  section    TEXT NOT NULL DEFAULT 'I',
  programme  TEXT NOT NULL DEFAULT 'ALL',
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS nsct_topics (
  id         SERIAL PRIMARY KEY,
  course_id  INT NOT NULL REFERENCES nsct_courses(id) ON DELETE CASCADE,
  title      TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_free    BOOLEAN NOT NULL DEFAULT false,
  notes_md   TEXT,
  CONSTRAINT nsct_topics_course_id_title_key UNIQUE (course_id, title)
);

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'nsct_set_type') THEN
    CREATE TYPE nsct_set_type AS ENUM ('diagnostic', 'sample', 'bank', 'mock');
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'nsct_question_status') THEN
    CREATE TYPE nsct_question_status AS ENUM ('draft', 'reviewed', 'approved');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS nsct_questions (
  id            SERIAL PRIMARY KEY,
  code          TEXT NOT NULL UNIQUE,
  course_id     INT NOT NULL REFERENCES nsct_courses(id) ON DELETE CASCADE,
  topic_id      INT REFERENCES nsct_topics(id) ON DELETE SET NULL,
  set_type      nsct_set_type NOT NULL,
  level         TEXT NOT NULL,
  ga            TEXT NOT NULL,
  competency    TEXT NOT NULL,
  difficulty    TEXT NOT NULL,
  stem          TEXT NOT NULL,
  code_snippet  TEXT,
  code_lang     TEXT,
  option_a      TEXT NOT NULL,
  option_b      TEXT NOT NULL,
  option_c      TEXT NOT NULL,
  option_d      TEXT NOT NULL,
  answer        CHAR(1) NOT NULL CHECK (answer IN ('A','B','C','D')),
  explanation   TEXT NOT NULL,
  why_a         TEXT NOT NULL,
  why_b         TEXT NOT NULL,
  why_c         TEXT NOT NULL,
  why_d         TEXT NOT NULL,
  status        nsct_question_status NOT NULL DEFAULT 'draft',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS nsct_tests (
  id                 SERIAL PRIMARY KEY,
  code               TEXT NOT NULL UNIQUE,
  title              TEXT NOT NULL,
  type               TEXT NOT NULL,
  duration_minutes   INT NOT NULL,
  max_attempts_free  INT NOT NULL DEFAULT 2
);

CREATE TABLE IF NOT EXISTS nsct_test_questions (
  test_id     INT NOT NULL REFERENCES nsct_tests(id) ON DELETE CASCADE,
  question_id INT NOT NULL REFERENCES nsct_questions(id) ON DELETE CASCADE,
  position    INT NOT NULL,
  PRIMARY KEY (test_id, question_id)
);

CREATE TABLE IF NOT EXISTS nsct_attempts (
  id             SERIAL PRIMARY KEY,
  user_id        INT NOT NULL REFERENCES nsct_users(id) ON DELETE CASCADE,
  test_id        INT NOT NULL REFERENCES nsct_tests(id) ON DELETE CASCADE,
  started_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  submitted_at   TIMESTAMPTZ,
  time_taken_sec INT,
  score          INT,
  total          INT,
  band           TEXT,
  option_orders  JSONB
);

CREATE TABLE IF NOT EXISTS nsct_attempt_answers (
  attempt_id     INT NOT NULL REFERENCES nsct_attempts(id) ON DELETE CASCADE,
  question_id    INT NOT NULL REFERENCES nsct_questions(id) ON DELETE CASCADE,
  chosen         CHAR(1),
  is_correct     BOOLEAN,
  flagged        BOOLEAN NOT NULL DEFAULT false,
  time_spent_sec INT NOT NULL DEFAULT 0,
  PRIMARY KEY (attempt_id, question_id)
);

CREATE TABLE IF NOT EXISTS nsct_practice_answers (
  id          SERIAL PRIMARY KEY,
  user_id     INT NOT NULL REFERENCES nsct_users(id) ON DELETE CASCADE,
  question_id INT NOT NULL REFERENCES nsct_questions(id) ON DELETE CASCADE,
  chosen      CHAR(1) NOT NULL,
  is_correct  BOOLEAN NOT NULL,
  answered_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS nsct_waitlist (
  id         SERIAL PRIMARY KEY,
  user_id    INT REFERENCES nsct_users(id) ON DELETE SET NULL,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  whatsapp   TEXT,
  plan       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS nsct_analytics (
  id         SERIAL PRIMARY KEY,
  user_id    INT REFERENCES nsct_users(id) ON DELETE SET NULL,
  event      TEXT NOT NULL,
  meta       JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_nsct_questions_course ON nsct_questions(course_id);
CREATE INDEX IF NOT EXISTS idx_nsct_questions_set_type ON nsct_questions(set_type);
CREATE INDEX IF NOT EXISTS idx_nsct_attempts_user ON nsct_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_nsct_practice_answers_user ON nsct_practice_answers(user_id);
CREATE INDEX IF NOT EXISTS idx_nsct_analytics_event ON nsct_analytics(event);
