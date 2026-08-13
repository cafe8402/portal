import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { logAudit } from '../audit.js';

export const trainingRouter = Router();
trainingRouter.use(requireAuth);

function toCourse(row) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    description: row.description ?? undefined,
    dueDate: row.due_date,
    totalAssignees: row.total_assignees,
    completedCount: row.completed_count,
    status: row.status
  };
}

function toQuestion(row) {
  return {
    id: row.id,
    courseId: row.course_id,
    question: row.question,
    choices: JSON.parse(row.choices),
    correctIndex: row.correct_index
  };
}

trainingRouter.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM training_courses ORDER BY created_at DESC').all();
  res.json(rows.map(toCourse));
});

trainingRouter.post('/', (req, res) => {
  const b = req.body || {};
  const required = ['title', 'category', 'dueDate', 'totalAssignees'];
  for (const f of required) {
    if (b[f] === undefined || b[f] === null || b[f] === '') return res.status(400).json({ error: `${f} is required` });
  }

  const id = `TRN-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
  db.prepare(`
    INSERT INTO training_courses (id, title, category, description, due_date, total_assignees, completed_count, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, b.title, b.category, b.description ?? null, b.dueDate, Number(b.totalAssignees), 0, '예정', new Date().toISOString());

  logAudit(req, 'CREATE_TRAINING_COURSE', 'training_course', id, `교육 과정 등록: ${b.title}`);
  res.status(201).json(toCourse(db.prepare('SELECT * FROM training_courses WHERE id = ?').get(id)));
});

trainingRouter.patch('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM training_courses WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const next = {
    title: b.title ?? row.title,
    category: b.category ?? row.category,
    description: b.description !== undefined ? b.description : row.description,
    due_date: b.dueDate ?? row.due_date,
    total_assignees: b.totalAssignees !== undefined ? Number(b.totalAssignees) : row.total_assignees
  };
  db.prepare('UPDATE training_courses SET title = ?, category = ?, description = ?, due_date = ?, total_assignees = ? WHERE id = ?').run(
    next.title, next.category, next.description, next.due_date, next.total_assignees, row.id
  );
  logAudit(req, 'UPDATE_TRAINING_COURSE', 'training_course', row.id, `교육 과정 수정: ${next.title}`);

  res.json(toCourse(db.prepare('SELECT * FROM training_courses WHERE id = ?').get(row.id)));
});

trainingRouter.patch('/:id/progress', (req, res) => {
  const row = db.prepare('SELECT * FROM training_courses WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  const completedCount = b.completedCount !== undefined
    ? Math.min(Number(b.completedCount), row.total_assignees)
    : row.completed_count;
  const status = completedCount >= row.total_assignees ? '완료' : completedCount > 0 ? '진행중' : '예정';

  db.prepare('UPDATE training_courses SET completed_count = ?, status = ? WHERE id = ?').run(completedCount, status, row.id);
  res.json(toCourse(db.prepare('SELECT * FROM training_courses WHERE id = ?').get(row.id)));
});

trainingRouter.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM training_courses WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  db.prepare('DELETE FROM training_courses WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_TRAINING_COURSE', 'training_course', row.id, `교육 과정 삭제: ${row.title}`);
  res.status(204).send();
});

trainingRouter.get('/:id/quiz', (req, res) => {
  const rows = db.prepare('SELECT * FROM training_quiz_questions WHERE course_id = ? ORDER BY created_at ASC').all(req.params.id);
  res.json(rows.map(toQuestion));
});

trainingRouter.post('/:id/quiz', (req, res) => {
  const row = db.prepare('SELECT * FROM training_courses WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });

  const b = req.body || {};
  if (!b.question || !Array.isArray(b.choices) || b.choices.length < 2 || typeof b.correctIndex !== 'number') {
    return res.status(400).json({ error: 'question, choices (2+), correctIndex are required' });
  }

  const id = `quiz-${Date.now()}`;
  db.prepare(`
    INSERT INTO training_quiz_questions (id, course_id, question, choices, correct_index, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, row.id, b.question, JSON.stringify(b.choices), b.correctIndex, new Date().toISOString());
  logAudit(req, 'CREATE_QUIZ_QUESTION', 'training_course', row.id, `퀴즈 문항 추가: ${b.question}`);

  res.status(201).json(toQuestion(db.prepare('SELECT * FROM training_quiz_questions WHERE id = ?').get(id)));
});

trainingRouter.delete('/quiz/:questionId', (req, res) => {
  const row = db.prepare('SELECT * FROM training_quiz_questions WHERE id = ?').get(req.params.questionId);
  if (!row) return res.status(404).json({ error: 'Not found' });

  db.prepare('DELETE FROM training_quiz_questions WHERE id = ?').run(row.id);
  logAudit(req, 'DELETE_QUIZ_QUESTION', 'training_course', row.course_id, `퀴즈 문항 삭제`);
  res.status(204).send();
});
