-- SBOM Table
CREATE TABLE IF NOT EXISTS sbom_components (
    id SERIAL PRIMARY KEY,
    component_name VARCHAR(100) NOT NULL,
    version VARCHAR(30) NOT NULL,
    license VARCHAR(50) NOT NULL,
    vulnerabilities_count INT DEFAULT 0,
    asset_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO sbom_components (component_name, version, license, vulnerabilities_count, asset_name)
VALUES
('Spring Boot', '3.1.5', 'Apache-2.0', 0, 'KSecPortal Backend'),
('React', '18.2.0', 'MIT', 0, 'KSecPortal Frontend'),
('Axios', '1.6.2', 'MIT', 1, 'KSecPortal Frontend')
ON CONFLICT DO NOTHING;
