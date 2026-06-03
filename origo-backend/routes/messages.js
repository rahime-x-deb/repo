// routes/messages.js
import { Router } from '../lib/router.js';
import db          from '../db/database.js';
import { auth, parseBody, json } from '../lib/utils.js';

const r = new Router();

// GET /api/messages — boîte de réception
r.get('/api/messages', (req, res) => {
  const me = auth(req);
  if (!me) return json(res, 401, { error: 'Non autorisé' });

  const msgs = db.prepare(`
    SELECT m.id, m.contenu, m.lu, m.created, u.nom AS from_nom
    FROM messages m JOIN users u ON u.id=m.from_id
    WHERE m.to_id=? ORDER BY m.created DESC LIMIT 50`).all(me.id);

  json(res, 200, msgs);
});

// GET /api/messages/unread-count
r.get('/api/messages/unread-count', (req, res) => {
  const me = auth(req);
  if (!me) return json(res, 401, { error: 'Non autorisé' });
  const { n } = db.prepare('SELECT COUNT(*) as n FROM messages WHERE to_id=? AND lu=0').get(me.id);
  json(res, 200, { count: n });
});

// POST /api/messages
r.post('/api/messages', async (req, res) => {
  const me = auth(req);
  if (!me) return json(res, 401, { error: 'Non autorisé' });
  const { to_id, contenu } = await parseBody(req);
  if (!to_id || !contenu) return json(res, 400, { error: 'to_id et contenu requis' });

  const msg = db.prepare(
    'INSERT INTO messages (from_id,to_id,contenu) VALUES (?,?,?) RETURNING id,created'
  ).get(me.id, to_id, contenu);
  json(res, 201, msg);
});

// PUT /api/messages/:id/read
r.put('/api/messages/:id/read', (req, res) => {
  const me = auth(req);
  if (!me) return json(res, 401, { error: 'Non autorisé' });
  db.prepare('UPDATE messages SET lu=1 WHERE id=? AND to_id=?').run(req.params.id, me.id);
  json(res, 200, { ok: true });
});

export default r;
