-- Run once in a dedicated empty MySQL database. All timestamps are UTC.
CREATE TABLE applications (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(254) CHARACTER SET ascii COLLATE ascii_bin NULL UNIQUE,
    social VARCHAR(255) NULL,
    social_key VARCHAR(255) NULL UNIQUE,
    status ENUM('new','invited','accepted','declined') NOT NULL DEFAULT 'new',
    created_at DATETIME NOT NULL,
    consent_at DATETIME NOT NULL,
    adult_confirmed TINYINT UNSIGNED NOT NULL CHECK (adult_confirmed = 1),
    consent_version VARCHAR(64) CHARACTER SET ascii NOT NULL,
    INDEX (status, created_at),
    CHECK (email IS NOT NULL OR social_key IS NOT NULL),
    CHECK ((social IS NULL) = (social_key IS NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE notifications (
    application_id BIGINT UNSIGNED NOT NULL,
    channel ENUM('telegram','email') NOT NULL,
    attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
    next_attempt DATETIME NULL,
    sent_at DATETIME NULL,
    PRIMARY KEY (application_id, channel),
    INDEX (next_attempt, application_id),
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE request_limits (
    bucket BINARY(32) PRIMARY KEY,
    expires_at DATETIME NOT NULL,
    hits TINYINT UNSIGNED NOT NULL,
    INDEX (expires_at)
) ENGINE=InnoDB;
