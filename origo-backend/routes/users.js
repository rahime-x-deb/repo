// routes/users.js
import { Router } from '../lib/router.js';
import db          from '../db/database.js';
import { auth, parseBody, json } from '../lib/utils.js';

const r = new Router();

// GET /api/users/me
r.get('/api/users/me', (req, res) => {
  const me = auth(req);
  if (!me) return json(res, 401, { error: 'Non autorisé' });
  const u = db.prepare('SELECT id,email,nom,role,wilaya,age,statut,bio,themes,skills,created FROM users WHERE id=?').get(me.id);
  if (!u) return json(res, 404, { error: 'Introuvable' });
  u.themes = JSON.parse(u.themes || '[]');
  u.skills = JSON.parse(u.skills || '[]');
  json(res, 200, u);
});

// PUT /api/users/me  — mise à jour profil
r.put('/api/users/me', async (req, res) => {
  const me = auth(req);
  if (!me) return json(res, 401, { error: 'Non autorisé' });
  const { nom, wilaya, age, statut, bio, themes, skills } = await parseBody(req);

  db.prepare(`UPDATE users SET
    nom=COALESCE(?,nom), wilaya=COALESCE(?,wilaya), age=COALESCE(?,age),
    statut=COALESCE(?,statut), bio=COALESCE(?,bio),
    themes=COALESCE(?,themes), skills=COALESCE(?,skills)
    WHERE id=?`
  ).run(nom, wilaya, age, statut, bio,
    themes ? JSON.stringify(themes) : null,
    skills ? JSON.stringify(skills) : null,
    me.id);

  json(res, 200, { ok: true });
});

export default r;
