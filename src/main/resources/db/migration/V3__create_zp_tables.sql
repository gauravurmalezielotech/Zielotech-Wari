CREATE TABLE IF NOT EXISTS zp_bodies (
    id BIGINT NOT NULL AUTO_INCREMENT,
    zp_name VARCHAR(150) NOT NULL,
    pin_code VARCHAR(10) NOT NULL,
    state VARCHAR(60) NOT NULL DEFAULT 'Maharashtra',
    district VARCHAR(100) NOT NULL,
    taluka VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    zp_type VARCHAR(120) NOT NULL,
    role VARCHAR(60) NOT NULL,
    assigned_portals VARCHAR(100) NOT NULL,
    contact_no VARCHAR(20) NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    last_updated_fields VARCHAR(500) NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_zp_district (district),
    INDEX idx_zp_role (role),
    INDEX idx_zp_type (zp_type),
    INDEX idx_zp_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS zp_photos (
    zp_id BIGINT NOT NULL,
    sort_order INT NOT NULL,
    photo_url VARCHAR(500) NOT NULL,
    PRIMARY KEY (zp_id, sort_order),
    CONSTRAINT fk_zp_photos_zp
        FOREIGN KEY (zp_id) REFERENCES zp_bodies (id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;