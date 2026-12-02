-- Switch NSCT tables from nsct_users to the main LMS user IDs.
-- The main LMS stores users in a JSON file (not PG), so we drop the FK
-- constraints and keep user_id as a plain INT referencing main LMS user.id.

-- nsct_profiles replaces nsct_users for NSCT-specific fields (university etc.)
CREATE TABLE IF NOT EXISTS nsct_profiles (
  user_id     INT PRIMARY KEY,
  whatsapp    TEXT,
  university  TEXT,
  programme   TEXT,
  semester    TEXT,
  city        TEXT,
  consent     BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Drop FK constraints on all tables that reference nsct_users
DO $$ BEGIN
  -- nsct_attempts
  IF EXISTS (SELECT 1 FROM information_schema.table_constraints
             WHERE constraint_name = 'nsct_attempts_user_id_fkey' AND table_name = 'nsct_attempts') THEN
    ALTER TABLE nsct_attempts DROP CONSTRAINT nsct_attempts_user_id_fkey;
  END IF;

  -- nsct_practice_answers
  IF EXISTS (SELECT 1 FROM information_schema.table_constraints
             WHERE constraint_name = 'nsct_practice_answers_user_id_fkey' AND table_name = 'nsct_practice_answers') THEN
    ALTER TABLE nsct_practice_answers DROP CONSTRAINT nsct_practice_answers_user_id_fkey;
  END IF;

  -- nsct_waitlist
  IF EXISTS (SELECT 1 FROM information_schema.table_constraints
             WHERE constraint_name = 'nsct_waitlist_user_id_fkey' AND table_name = 'nsct_waitlist') THEN
    ALTER TABLE nsct_waitlist DROP CONSTRAINT nsct_waitlist_user_id_fkey;
  END IF;

  -- nsct_analytics
  IF EXISTS (SELECT 1 FROM information_schema.table_constraints
             WHERE constraint_name = 'nsct_analytics_user_id_fkey' AND table_name = 'nsct_analytics') THEN
    ALTER TABLE nsct_analytics DROP CONSTRAINT nsct_analytics_user_id_fkey;
  END IF;
END $$;
