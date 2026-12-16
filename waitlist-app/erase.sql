-- Run as administrator in one session after review, with the worker paused.
-- Set @target_id and @reason first. Missing or invalid input selects nothing.
START TRANSACTION;
SET @selected = NULL;
SELECT id INTO @selected FROM applications
WHERE id = @target_id AND (
    @reason IN ('withdrawn','completed') OR
    (@reason = 'expired' AND created_at + INTERVAL 12 MONTH <= UTC_TIMESTAMP())
) FOR UPDATE;
INSERT INTO destruction_log (application_id, destroyed_at, reason, had_email, had_social)
SELECT id, UTC_TIMESTAMP(), @reason, email IS NOT NULL, social IS NOT NULL
FROM applications WHERE id = @selected;
DELETE FROM applications WHERE id = @selected AND ROW_COUNT() = 1;
COMMIT;
SELECT * FROM destruction_log WHERE application_id = @selected;
SET @target_id = NULL, @reason = NULL, @selected = NULL;
