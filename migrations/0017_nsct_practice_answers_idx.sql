CREATE INDEX IF NOT EXISTS idx_nsct_practice_answers_user_q ON nsct_practice_answers(user_id, question_id, answered_at DESC);
