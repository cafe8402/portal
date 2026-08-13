# notice

**File:** `NoticeView.tsx`
**Nav path:** `notice` ("보안 공지사항")
**Backend:** `server/routes/boardNotices.js` (`/api/board-notices`, type `BoardNotice`)

Internal company announcement board (create/edit/delete, "important" flag). **Not** the same thing
as the KRCERT external feed (`SecurityNotice` type, `GET /api/notices`) that used to appear on the
dashboard — that feed's route still exists server-side but nothing in the frontend fetches it
anymore since it was removed from `DashboardView`. Don't confuse the two `*Notice*` types in
`src/types.ts`.
