-- Connect NSCT registrations to the ambassador system. The ambassador code
-- is kept on the registration (the ambassador itself lives in the main LMS
-- store); the 20% discount is recorded on the challan like any other discount,
-- and HR payouts read paid challans joined to this column.
ALTER TABLE nsct_registrations ADD COLUMN IF NOT EXISTS ambassador_code TEXT;
ALTER TABLE nsct_registrations ADD COLUMN IF NOT EXISTS ambassador_name TEXT;
CREATE INDEX IF NOT EXISTS idx_nsct_registrations_ambassador ON nsct_registrations(ambassador_code) WHERE ambassador_code IS NOT NULL;
