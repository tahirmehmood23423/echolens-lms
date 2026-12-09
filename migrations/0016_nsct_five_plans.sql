-- Five plans: Free, Single Course 500, Bundle of 5 1500, Standard 2500, University / batch.
-- Mock Pass and Premium ("pro") are retired from sale; rows stay so old registrations still join.
UPDATE nsct_products SET active = false WHERE slug IN ('mock_pass', 'pro');

UPDATE nsct_products SET name = 'Free', sort_order = 0, active = true, price_pkr = 0,
  description = 'The first subtopic of every course, plus one sample test'
  WHERE slug = 'free';
UPDATE nsct_products SET name = 'Single Course', sort_order = 1, active = true, price_pkr = 500,
  description = 'One course: full notes, 3 course mocks of 50 MCQs and 3 tests of 10 MCQs for every subtopic, each with explanations'
  WHERE slug = 'single_course';
UPDATE nsct_products SET name = 'Bundle of 5', sort_order = 2, active = true, price_pkr = 1500,
  description = 'Any 5 courses, each with full notes, 3 course mocks of 50 MCQs and 3 tests of 10 MCQs for every subtopic'
  WHERE slug = 'bundle_5';
UPDATE nsct_products SET name = 'Standard', sort_order = 3, active = true, price_pkr = 2500,
  description = 'All 39 courses with every course mock and subtopic test, domain tests for your degree, and 3 full NSCT mocks'
  WHERE slug = 'complete_pack';
UPDATE nsct_products SET name = 'University / Batch', sort_order = 4, active = true, price_pkr = 0,
  description = 'Standard for a whole batch, registered together, with a weak-areas dashboard. Pricing on request'
  WHERE slug = 'university_licence';

-- Lookups used on every test list and test start.
CREATE INDEX IF NOT EXISTS idx_nsct_attempts_user_test ON nsct_attempts(user_id, test_id);
CREATE INDEX IF NOT EXISTS idx_nsct_test_questions_question ON nsct_test_questions(question_id);
CREATE INDEX IF NOT EXISTS idx_nsct_questions_topic ON nsct_questions(topic_id);
