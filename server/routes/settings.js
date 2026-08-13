import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';

export const settingsRouter = Router();
settingsRouter.use(requireAuth);

const DEFAULTS = { theme: 'slate', density: 'comfortable', lang: 'ko' };

function toSettings(row) {
  if (!row) return DEFAULTS;
  return { theme: row.theme, density: row.density, lang: row.lang };
}

settingsRouter.get('/', (req, res) => {
  const row = db.prepare('SELECT * FROM user_settings WHERE user_id = ?').get(req.user.sub);
  res.json(toSettings(row));
});

settingsRouter.put('/', (req, res) => {
  const b = req.body || {};
  const next = {
    theme: b.theme || DEFAULTS.theme,
    density: b.density || DEFAULTS.density,
    lang: b.lang || DEFAULTS.lang
  };

  db.prepare(`
    INSERT INTO user_settings (user_id, theme, density, lang) VALUES (?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET theme = excluded.theme, density = excluded.density, lang = excluded.lang
  `).run(req.user.sub, next.theme, next.density, next.lang);

  res.json(next);
});
