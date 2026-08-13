# src/pages

One folder per screen/tab. Each folder holds exactly one `<Name>View.tsx` component plus its own
`index.md` — read the subfolder's `index.md` before opening the `.tsx` file to know what backend
route it talks to and what's non-obvious about it. All routing is flat: `src/App.tsx` matches
`currentNav: NavPath` against each page directly (no router library, no nested routes, no more
`ModuleViews.tsx` indirection — that switch-based wrapper was retired when pages moved into this
folder; every page is now rendered the same way).

| Folder | Nav path | Sidebar label |
|---|---|---|
| `dashboard/` | `dashboard` | 대시보드 |
| `notice/` | `notice` | 보안 공지사항 |
| `risk-management/` | `risk-management` | 최신 보안 동향 |
| `committee/` | `committee` | 정보보호위원회 |
| `vulnerabilities/` | `vulnerabilities` | 취약점 관리 (CVE) |
| `cce/` | `cce` | 보안 설정 점검 (CCE) |
| `secfinding/` | `secfinding` | 보안 결함사항 |
| `secreview/` | `secreview` | 보안성 심의 |
| `opstatus/` | `opstatus` | 연간 운영현황 |
| `asset-inventory/` | `asset-inventory` | IT 자산 관리 |
| `training/` | `training` | 보안 교육 & 퀴즈 |
| `phishing/` | `phishing` | 모의 악성메일 훈련 |
| `compliance/` | `compliance` | ISMS-P 증적관리 |
| `dpia/` | `dpia` | 개인정보영향평가 |
| `secdoc/` | `secdoc` | 보안 문서 관리 |
| `settings/` | `settings` | UI 환경설정 |
| `admin-settings/` | `admin-settings` | 관리자 |
| `auth/` | *(pre-login, not a NavPath)* | login / register / forgot-password |

The nav order/grouping itself lives in `src/shared/components/Navigation.tsx`, not here — this
table is the page↔route mapping, not the sidebar layout.
