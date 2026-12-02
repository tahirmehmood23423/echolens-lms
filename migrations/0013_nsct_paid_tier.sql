-- NSCT paid tier: entitlements, error reports, audit log, university batches,
-- content versioning columns, and the 'retired' question status.

-- Add 'retired' to the question status enum
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum
    WHERE enumlabel = 'retired'
      AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'nsct_question_status')
  ) THEN
    ALTER TYPE nsct_question_status ADD VALUE 'retired';
  END IF;
END $$;

-- Content versioning on questions and topics
ALTER TABLE nsct_questions ADD COLUMN IF NOT EXISTS content_hash TEXT;
ALTER TABLE nsct_questions ADD COLUMN IF NOT EXISTS version INT NOT NULL DEFAULT 1;

ALTER TABLE nsct_topics ADD COLUMN IF NOT EXISTS content_hash TEXT;
ALTER TABLE nsct_topics ADD COLUMN IF NOT EXISTS version INT NOT NULL DEFAULT 1;

-- Products catalog
CREATE TABLE IF NOT EXISTS nsct_products (
  slug        TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT,
  price_pkr   INT NOT NULL DEFAULT 0,
  features    JSONB NOT NULL DEFAULT '[]',
  sort_order  INT NOT NULL DEFAULT 0,
  active      BOOLEAN NOT NULL DEFAULT true
);

INSERT INTO nsct_products (slug, name, description, price_pkr, features, sort_order) VALUES
  ('free',              'Free',              'Diagnostic mini test, 1 sample topic and 20 practice questions per core course', 0, '["diagnostic","sample_topics","sample_questions"]', 0),
  ('mock_pass',         'Mock Pass',         '6 full length mocks with detailed result reports', 999, '["diagnostic","sample_topics","sample_questions","mock_tests"]', 1),
  ('single_course',     'Single Course',     'Full notes and practice bank for one course', 399, '["diagnostic","sample_topics","sample_questions","paid_notes","bank_questions"]', 2),
  ('complete_pack',     'Complete Pack',     'All 10 core courses, your degree domain papers, 6 mocks, 5 Part B prompt gradings', 2499, '["diagnostic","sample_topics","sample_questions","paid_notes","bank_questions","mock_tests","domain_papers","part_b_grading"]', 3),
  ('pro',               'Pro',               'Complete Pack plus unlimited Part B grading, 2 live revision sessions, access for the second sitting', 3999, '["diagnostic","sample_topics","sample_questions","paid_notes","bank_questions","mock_tests","domain_papers","part_b_grading","live_sessions","second_sitting"]', 4),
  ('university_licence','University Licence','Complete Pack for a full batch plus a weak areas dashboard', 0, '["diagnostic","sample_topics","sample_questions","paid_notes","bank_questions","mock_tests","domain_papers","part_b_grading","batch_dashboard"]', 5)
ON CONFLICT (slug) DO NOTHING;

-- Entitlements: links a user to a product
CREATE TABLE IF NOT EXISTS nsct_entitlements (
  id           SERIAL PRIMARY KEY,
  user_id      INT NOT NULL,
  product_slug TEXT NOT NULL REFERENCES nsct_products(slug),
  course_code  TEXT,
  granted_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at   TIMESTAMPTZ,
  granted_by   INT,
  notes        TEXT,
  CONSTRAINT nsct_entitlements_unique UNIQUE (user_id, product_slug, course_code)
);

CREATE INDEX IF NOT EXISTS idx_nsct_entitlements_user ON nsct_entitlements(user_id);

-- Error reports on questions
CREATE TABLE IF NOT EXISTS nsct_error_reports (
  id           SERIAL PRIMARY KEY,
  user_id      INT NOT NULL,
  question_id  INT NOT NULL REFERENCES nsct_questions(id) ON DELETE CASCADE,
  report_text  TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','resolved','dismissed')),
  admin_notes  TEXT,
  resolved_by  INT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at  TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_nsct_error_reports_status ON nsct_error_reports(status);

-- Audit log
CREATE TABLE IF NOT EXISTS nsct_audit_log (
  id         SERIAL PRIMARY KEY,
  admin_id   INT NOT NULL,
  action     TEXT NOT NULL,
  target_type TEXT,
  target_id   TEXT,
  detail     JSONB,
  ip         TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_nsct_audit_log_admin ON nsct_audit_log(admin_id);
CREATE INDEX IF NOT EXISTS idx_nsct_audit_log_created ON nsct_audit_log(created_at);

-- University licence batches
CREATE TABLE IF NOT EXISTS nsct_university_batches (
  id               SERIAL PRIMARY KEY,
  university_name  TEXT NOT NULL,
  programme        TEXT,
  contact_name     TEXT,
  contact_email    TEXT,
  contact_whatsapp TEXT,
  student_count    INT NOT NULL DEFAULT 0,
  notes            TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
