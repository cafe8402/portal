-- Threat Catalog Seed (MRR Master)
CREATE TABLE IF NOT EXISTS threat_catalog (
    code VARCHAR(20) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    category VARCHAR(50) NOT NULL,
    risk_level VARCHAR(20) NOT NULL,
    reference_id VARCHAR(50)
);

INSERT INTO threat_catalog (code, title, category, risk_level, reference_id)
VALUES
('MRR-0001', '부적절한 접근 통제로 인한 데이터 유출', '네트워크/인가', 'High', 'CVE-2023-4863'),
('MRR-0012', 'API 엔드포인트 인증 미흡에 따른 BOLA 공격', '웹/API', 'Critical', 'OWASP-A1'),
('MRR-0045', 'S3 버킷 퍼블릭 읽기 권한 설정 오류', '클라우드', 'High', 'AWS-SEC-01')
ON CONFLICT (code) DO NOTHING;
