CREATE TABLE IF NOT EXISTS events (
    id BIGINT NOT NULL AUTO_INCREMENT,
    event_name VARCHAR(150) NOT NULL,
    event_code VARCHAR(30) NOT NULL,
    coordinator VARCHAR(120) NULL,
    contact_no VARCHAR(20) NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Upcoming',
    description VARCHAR(1000) NULL,
    last_updated_fields VARCHAR(500) NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_events_name (event_name),
    UNIQUE KEY uk_events_code (event_code),
    INDEX idx_events_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;