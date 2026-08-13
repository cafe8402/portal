# KSecPortal 사용자 매뉴얼 & 설치/배포 가이드

## 1. 개요
KSecPortal(정보보호 및 ISMS-P 통합 관리 포털)은 기업 내 정보보호 관리체계 수립, 취약점 조치, 자산/SBOM 관리, 위험평가 및 개인정보보호 14개 항목을 한 곳에서 모니터링하고 제어하는 통합 보안 거버넌스 플랫폼입니다.

## 2. 주요 기능 모듈
- **대시보드 (Dashboard)**: KPI 지표, 위험 5x5 Matrix, KRCERT 보안공지 피드, SAST 정적 분석 터미널.
- **취약점 관리 (Vulnerabilities)**: NVD CVE 자동 연동, CVSS v3.1 스코어보드, 상태 및 담당자 지정 타임라인.
- **자산 & SBOM (Assets & SBOM)**: IT 인벤토리 관리, CycloneDX 호환 라이선스 및 알려진 취약점 스캔.
- **ISMS-P 증적 관리 (Compliance)**: 101개 통제 항목별 증적 문서/URL 매핑 및 상태 제출.
- **위협 카탈로그 (Threat Catalog)**: MRR-0001 ~ MRR-0560 위협 시나리오 DB.
- **소스 취약점 점검 (SAST)**: GitHub 연동 정적 분석.

## 3. 설치 및 실행 가이드
```bash
# 컨테이너 빌드 및 실행
./start.sh --build

# 로그 확인
./start.sh --logs
```
웹 브라우저 접속: `http://localhost:3000`
