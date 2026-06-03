// routes/events.js
import { Router } from '../lib/router.js';
import db          from '../db/database.js';
import { auth, parseBody, json } from '../lib/utils.js';

const r = new Router();

// GET /api/events?club_id=X
r.get('/api/events', (req, res) => {
  const club_id = new URL(req.url, 'http://x').searchParams.get('club_id');
  const sql = club_id
    ? 'SELECT e.*,c.nom as club_nom FROM events e JOIN clubs c ON c.id=e.club_id WHERE e.club_id=? ORDER BY e.date'
    : 'SELECT e.*,c.nom as club_nom FROM events e JOIN clubs c ON c.id=e.club_id ORDER BY e.date LIMIT 20';
  json(res, 200, db.prepare(sql).all(...(club_id ? [club_id] : [])));
});

// POST /api/events
r.post('/api/events', async (req, res) => {
  const me = auth(req);
  if (!me) return json(res, 401, { error: 'Non autorisé' });
  const { club_id, titre, date, lieu } = await parseBody(req);
  if (!club_id || !titre) return json(res, 400, { error: 'club_id et titre requis' });

  const ev = db.prepare(
    'INSERT INTO events (club_id,titre,date,lieu) VALUES (?,?,?,?) RETURNING *'
  ).get(club_id, titre, date, lieu);
  json(res, 201, ev);
});

export default r;
