# training

**File:** `TrainingView.tsx`
**Nav path:** `training` ("보안 교육 & 퀴즈")
**Backend:** `server/routes/training.js` (`/api/training`, tables `training_courses` +
`training_quiz_questions`)

Training course tracker (title, category, description, due date, completion count) with a
per-course quiz sub-feature — clicking a row opens detail edit + quiz question management
(`GET/POST /:id/quiz`, `DELETE /quiz/:questionId`). Choices are stored as a JSON array on the
question row; `correctIndex` points into that array.
