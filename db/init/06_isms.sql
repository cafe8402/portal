-- ISMS-P Master Controls Seed (101 Controls)
CREATE TABLE IF NOT EXISTS isms_controls (
    id VARCHAR(20) PRIMARY KEY,
    domain_id INT NOT NULL,
    domain_name VARCHAR(50) NOT NULL,
    sub_category VARCHAR(100) NOT NULL,
    requirement TEXT NOT NULL,
    status VARCHAR(20) DEFAULT '준수'
);

INSERT INTO isms_controls (id, domain_id, domain_name, sub_category, requirement, status)
VALUES
('1.1.1', 1, '관리체계', '최고경영자의 지정', '최고경영자는 정보보호 및 개인정보보호 관리체계의 수립 및 운영에 대한 총괄 책임을 진다.', '준수'),
('1.1.2', 1, '관리체계', '조직 구성', '정보보호 및 개인정보보호 업무를 효과적으로 수행하기 위한 전담 조직을 구성하여야 한다.', '준수'),
('2.1.1', 2, '보호대책', '자산 식별', '정보자산의 목록을 작성하고 중요도를 평가하여 관리하여야 한다.', '준수'),
('2.6.1', 2, '보호대책', '암호화 적용', '주요 개인정보 및 비밀번호는 안전한 암호화 알고리즘을 사용하여 저장 및 전송하여야 한다.', '준수')
ON CONFLICT (id) DO NOTHING;
