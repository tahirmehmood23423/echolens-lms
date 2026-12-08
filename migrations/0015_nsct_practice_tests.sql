-- NSCT practice tests: question pools, generated tests per tier, Bundle of 5.
--
-- Pools keep packages free of repeats: each pool is used exactly once inside
-- a package, while a question may appear in several packages.
--   base          course mocks (3 x 50 per course) + subtopic tests (3 x 10 per topic)
--   standard_full the 3 full NSCT mocks of the Standard package
--   premium       Premium's extra 7 course mocks and 7 extra tests per subtopic (hard)
--   premium_full  Premium's extra 7 full NSCT mocks (hard)
ALTER TABLE nsct_questions ADD COLUMN IF NOT EXISTS pool TEXT;
-- Inside the base and premium pools: 'subtopic' (subtopic tests) or 'mock' (course mocks).
-- NULL lets the builder decide (subtopic tests are filled first).
ALTER TABLE nsct_questions ADD COLUMN IF NOT EXISTS slot TEXT;
CREATE INDEX IF NOT EXISTS idx_nsct_questions_pool ON nsct_questions(course_id, pool);

-- Tests built by nsct/build-practice-tests.js carry a kind; older rows keep kind NULL.
ALTER TABLE nsct_tests ADD COLUMN IF NOT EXISTS kind TEXT;          -- course_mock | subtopic_test | full_mock
ALTER TABLE nsct_tests ADD COLUMN IF NOT EXISTS tier TEXT;          -- base | standard | premium
ALTER TABLE nsct_tests ADD COLUMN IF NOT EXISTS course_id INT REFERENCES nsct_courses(id) ON DELETE CASCADE;
ALTER TABLE nsct_tests ADD COLUMN IF NOT EXISTS topic_id INT REFERENCES nsct_topics(id) ON DELETE CASCADE;
ALTER TABLE nsct_tests ADD COLUMN IF NOT EXISTS programme TEXT;
ALTER TABLE nsct_tests ADD COLUMN IF NOT EXISTS seq INT;
CREATE INDEX IF NOT EXISTS idx_nsct_tests_course ON nsct_tests(course_id, kind);

-- Courses a Single course or Bundle of 5 buyer picked at registration.
ALTER TABLE nsct_registrations ADD COLUMN IF NOT EXISTS course_codes TEXT[];

-- Bundle of 5 stays inactive until a price is set by an admin.
INSERT INTO nsct_products (slug, name, description, price_pkr, features, sort_order, active) VALUES
  ('bundle_5', 'Bundle of 5', 'Any 5 courses: full notes, 3 course mocks of 50 MCQs and 3 tests of 10 MCQs for every subtopic, each with explanations', 0,
   '["diagnostic","sample_topics","sample_questions","paid_notes","bank_questions"]', 2, false)
ON CONFLICT (slug) DO NOTHING;

UPDATE nsct_products SET description = 'One course: full notes, 3 course mocks of 50 MCQs and 3 tests of 10 MCQs for every subtopic, each with explanations'
  WHERE slug = 'single_course';
UPDATE nsct_products SET description = 'All courses with every course mock and subtopic test, 3 full NSCT mocks, your degree domain papers, 5 Part B prompt gradings'
  WHERE slug = 'complete_pack';
UPDATE nsct_products SET description = 'Standard plus hard extras (10 full NSCT mocks, 10 course mocks per course, 10 tests per subtopic), unlimited Part B grading, 2 live revision sessions, access for the second sitting'
  WHERE slug = 'pro';
