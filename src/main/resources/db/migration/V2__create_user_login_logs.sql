CREATE TABLE IF NOT EXISTS user_login_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    username VARCHAR(100) NOT NULL,
    portal VARCHAR(30) NOT NULL,
    login_time DATETIME NOT NULL,
    logout_time DATETIME NULL,
    duration_seconds BIGINT NULL,
    ip_address VARCHAR(64) NULL,
    user_agent VARCHAR(255) NULL,
    status VARCHAR(20) NOT NULL,
    INDEX idx_login_logs_user_status (username, portal, status)
);