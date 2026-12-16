-- Manual administrator setup only. Do not grant the web application access.
CREATE TABLE destruction_log (
    application_id BIGINT UNSIGNED PRIMARY KEY,
    destroyed_at DATETIME NOT NULL,
    reason ENUM('expired','withdrawn','completed') NOT NULL,
    had_email BOOLEAN NOT NULL,
    had_social BOOLEAN NOT NULL
) ENGINE=InnoDB;
