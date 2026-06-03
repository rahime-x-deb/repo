// server.js — Origo Backend (100% natif Node.js, zéro dépendance)
import { createServer }  from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { extname, join } from 'node:path';

import authRoutes    from './routes/auth.js';
import userRoutes    from './routes/users.js';
import clubRoutes    from './routes/clubs.js';
import msgRoutes     from './routes/messages.js';
import eventRoutes   from './routes/events.js';

const PORT    = process.env.PORT || 3000;
const ROUTERS = [authRoutes, userRoutes, clubRoutes, msgRoutes, eventRoutes];

const MIME = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml',
};

const server = createServer((req, res) => {
  // ── CORS ──────────────────────────────────────────────────
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }

  const url = new URL(req.url, `http://localhost`);
  const path = url.pathname;

  // ── API Routes ────────────────────────────────────────────
  if (path.startsWith('/api/')) {
    for (const router of ROUTERS) {
      if (router.handle(req, res, path)) return;
    }
    res.writeHead(404, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Route introuvable' }));
  }

  // ── Fichiers statiques (les pages HTML du frontend) ───────
  let filePath = join('./public', path === '/' ? 'index.html' : path);
  if (!existsSync(filePath)) filePath = './public/index.html';
  if (existsSync(filePath)) {
    const ext  = extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain' });
    return res.end(readFileSync(filePath));
  }

  res.writeHead(404); res.end('Not found');
});

server.listen(PORT, () => console.log(`✅ Origo backend → http://localhost:${PORT}`));
