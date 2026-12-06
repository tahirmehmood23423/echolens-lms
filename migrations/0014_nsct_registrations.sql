-- NSCT registration -> discount code -> challan -> finance approval -> enrollment
-- pipeline, plus the student discussion forum. Mirrors the main LMS's
-- registration/challan pattern (challan-pdf.js, server.js Admissions/Finance
-- routes) but keeps its own tables, since NSCT students/payments are a
-- separate record from main LMS course registrations.

-- Display-name-only renames (slugs, pricing and feature flags are unchanged).
UPDATE nsct_products SET name = 'Standard' WHERE slug = 'complete_pack';
UPDATE nsct_products SET name = 'Premium' WHERE slug = 'pro';
UPDATE nsct_products SET name = 'University Partner / Batch Enrollment' WHERE slug = 'university_licence';

-- Self-serve discount codes: Admissions creates/edits a list; a student
-- enters one at registration and the discount is applied automatically.
CREATE TABLE IF NOT EXISTS nsct_discount_codes (
  id          SERIAL PRIMARY KEY,
  code        TEXT NOT NULL UNIQUE,
  type        TEXT NOT NULL DEFAULT 'percent' CHECK (type IN ('percent', 'flat')),
  value       INT NOT NULL CHECK (value >= 0),
  max_uses    INT,
  used_count  INT NOT NULL DEFAULT 0,
  expires_at  DATE,
  active      BOOLEAN NOT NULL DEFAULT true,
  notes       TEXT,
  created_by  INT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- A registration flows: new -> challan_issued -> challan_sent -> paid_cleared
-- -> enrolled, the same stages as the main LMS pipeline.
CREATE TABLE IF NOT EXISTS nsct_registrations (
  id                SERIAL PRIMARY KEY,
  name              TEXT NOT NULL,
  email             TEXT NOT NULL,
  whatsapp          TEXT,
  city              TEXT,
  product_slug      TEXT NOT NULL REFERENCES nsct_products(slug),
  discount_code_id  INT REFERENCES nsct_discount_codes(id),
  -- Set at registration time if the email already matches a main-LMS
  -- account, so enrollment links the existing account instead of creating
  -- a duplicate one.
  existing_user_id  INT,
  note              TEXT,
  admin_note        TEXT,
  receipt_token     TEXT NOT NULL UNIQUE,
  payment_stage     TEXT NOT NULL DEFAULT 'new'
                     CHECK (payment_stage IN ('new', 'challan_issued', 'challan_sent', 'paid_cleared', 'enrolled')),
  challan_serial    TEXT,
  enrolled_user_id  INT,
  cleared_by        INT,
  cleared_at        TIMESTAMPTZ,
  enrolled_by       INT,
  enrolled_at       TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_nsct_registrations_email ON nsct_registrations(lower(email));
CREATE INDEX IF NOT EXISTS idx_nsct_registrations_stage ON nsct_registrations(payment_stage);

CREATE TABLE IF NOT EXISTS nsct_challans (
  id                  SERIAL PRIMARY KEY,
  serial              TEXT NOT NULL UNIQUE,
  registration_id     INT NOT NULL REFERENCES nsct_registrations(id) ON DELETE CASCADE,
  product_slug        TEXT NOT NULL,
  product_name        TEXT NOT NULL,
  student_name        TEXT NOT NULL,
  student_email       TEXT NOT NULL,
  student_id          TEXT,
  gross_fee           INT NOT NULL,
  fee_parts           JSONB NOT NULL DEFAULT '[]',
  discount_code_id    INT REFERENCES nsct_discount_codes(id),
  discount_label      TEXT,
  discount_amount     INT NOT NULL DEFAULT 0,
  net_fee             INT NOT NULL,
  deadline            DATE,
  bank_snapshot       JSONB NOT NULL DEFAULT '{}',
  status              TEXT NOT NULL DEFAULT 'issued' CHECK (status IN ('issued', 'sent', 'paid')),
  generated_by        INT,
  generated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  sent_at             TIMESTAMPTZ,
  paid_confirmed_by   INT,
  paid_confirmed_at   TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_nsct_challans_registration ON nsct_challans(registration_id);
CREATE INDEX IF NOT EXISTS idx_nsct_challans_student_id ON nsct_challans(student_id);
CREATE INDEX IF NOT EXISTS idx_nsct_challans_student_email ON nsct_challans(lower(student_email));

-- Discussion forum: students can post per-topic (or general, when topic_id
-- is null) and edit their own posts. user_id is a plain main-LMS user id
-- (same convention as nsct_profiles - no FK, main LMS users are not in PG).
CREATE TABLE IF NOT EXISTS nsct_discussion_posts (
  id          SERIAL PRIMARY KEY,
  course_id   INT REFERENCES nsct_courses(id) ON DELETE CASCADE,
  topic_id    INT REFERENCES nsct_topics(id) ON DELETE CASCADE,
  parent_id   INT REFERENCES nsct_discussion_posts(id) ON DELETE CASCADE,
  user_id     INT NOT NULL,
  user_name   TEXT NOT NULL,
  body        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  edited_at   TIMESTAMPTZ,
  deleted     BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS idx_nsct_discussion_posts_course ON nsct_discussion_posts(course_id);
CREATE INDEX IF NOT EXISTS idx_nsct_discussion_posts_topic ON nsct_discussion_posts(topic_id);
CREATE INDEX IF NOT EXISTS idx_nsct_discussion_posts_parent ON nsct_discussion_posts(parent_id);
