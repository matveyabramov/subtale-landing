-- Manual only, MySQL 8.4. Keep registration closed. No inferred consent for existing rows.
SET @migration = IF(
    NOT EXISTS (SELECT 1 FROM applications)
    AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE()
                    AND table_name = 'applications' AND column_name = 'adult_confirmed'),
    'ALTER TABLE applications ADD COLUMN adult_confirmed TINYINT UNSIGNED NOT NULL CHECK (adult_confirmed = 1) AFTER consent_at',
    'SELECT "SKIPPED: nonempty or already migrated" AS result'
);
PREPARE apply_age FROM @migration;
EXECUTE apply_age;
DEALLOCATE PREPARE apply_age;
SHOW CREATE TABLE applications;
