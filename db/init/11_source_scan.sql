-- SAST Source Scan Table
CREATE TABLE IF NOT EXISTS source_scans (
    id SERIAL PRIMARY KEY,
    repository VARCHAR(100) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    rule_id VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL,
    line_number INT NOT NULL,
    status VARCHAR(20) DEFAULT 'OPEN',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO source_scans (repository, file_path, rule_id, severity, line_number, status)
VALUES
('monosun/ksecportal', 'backend/auth/JwtTokenProvider.java', 'SEC-JWT-002', 'MEDIUM', 42, 'IN_PROGRESS'),
('monosun/ksecportal', 'frontend/views/vulnerability/List.vue', 'SEC-XSS-001', 'LOW', 108, 'RESOLVED')
ON CONFLICT DO NOTHING;
