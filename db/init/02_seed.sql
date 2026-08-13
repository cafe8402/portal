-- KSecPortal Initial Seed Data
INSERT INTO users (username, password_hash, full_name, email, role)
VALUES 
('admin', '$2a$10$wN31nI3K.cQZtJ5F5U4.0e6C0XvH8Y4J2y3z4w5x6y7z8a9b0c', 'Alex Security', 'alex.sec@ksecportal.kr', 'CISO')
ON CONFLICT (username) DO NOTHING;

INSERT INTO vulnerabilities (cve_id, cvss_score, severity, asset_name, status, assignee, due_date, nvd_synced, description)
VALUES 
('CVE-2023-4863', 8.8, 'HIGH', 'frontend-lb-01', 'In-Progress', 'Alex Security', '2026-08-20', true, 'Heap buffer overflow in libwebp in WebP Codec'),
('CVE-2023-38606', 9.8, 'CRITICAL', 'db-cluster-prod-01', 'Open', 'Database Admin', '2026-08-15', true, 'Kernel Memory corruption in iOS/macOS/Linux Kernel'),
('CVE-2023-44487', 7.5, 'HIGH', 'api-gateway-edge', 'In-Progress', 'DevSecOps Team', '2026-08-25', true, 'HTTP/2 Rapid Reset Attack DDoS vulnerability')
ON CONFLICT (cve_id) DO NOTHING;
