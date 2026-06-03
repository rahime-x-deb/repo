// db/database.js — SQLite natif Node.js v22+ (zéro dépendance)
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('./origo.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    email     TEXT UNIQUE NOT NULL,
    password  TEXT NOT NULL,
    nom       TEXT,
    role      TEXT DEFAULT 'jeune',   -- jeune | club | entreprise
    wilaya    TEXT,
    age       INTEGER,
    statut    TEXT,
    bio       TEXT,
    themes    TEXT DEFAULT '[]',
    skills    TEXT DEFAULT '[]',
    created   INTEGER DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS clubs (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    nom         TEXT NOT NULL,
    description TEXT,
    wilaya      TEXT,
    directeur   TEXT,
    membres     INTEGER DEFAULT 0,
    owner_id    INTEGER REFERENCES users(id),
    created     INTEGER DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS memberships (
    user_id  INTEGER REFERENCES users(id),
    club_id  INTEGER REFERENCES clubs(id),
    joined   INTEGER DEFAULT (unixepoch()),
    PRIMARY KEY (user_id, club_id)
  );

  CREATE TABLE IF NOT EXISTS events (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    club_id  INTEGER REFERENCES clubs(id),
    titre    TEXT NOT NULL,
    date     TEXT,
    lieu     TEXT,
    created  INTEGER DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS messages (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    from_id    INTEGER REFERENCES users(id),
    to_id      INTEGER REFERENCES users(id),
    contenu    TEXT NOT NULL,
    lu         INTEGER DEFAULT 0,
    created    INTEGER DEFAULT (unixepoch())
  );
`);

// Seed clubs si vide
const count = db.prepare('SELECT COUNT(*) as n FROM clubs').get();
if (count.n === 0) {
  const seed = [
    ['Club Robotique ESI',     'Innovation IA et systèmes embarqués.',       '16 - Alger',       'M. Ahmed Benali', 45],
    ['Association GreenEarth', 'Projets écologiques et recyclage.',           'Bab Ezzouar',      'Mme Fatima Chali', 30],
    ['Startup InnovTech',      'Incubateur de solutions numériques.',          'Hydra, Alger',     'M. Karim Slimane', 22],
    ['Club Échecs Master',     'Stratégie et tournois nationaux.',             'Oran, Centre',     'M. Youssef Aidi',  18],
    ['Esprit Basket Club',     'Coaching et championnats de sport.',           'Constantine',      'M. Bilal Mekki',   35],
    ['Design & Arts Lab',      'Créativité numérique et design.',              'Annaba, Université','Mme Sara Boucif', 28],
    ['Code Academy DZ',        'Formation gratuite en programmation.',         'Blida, Centre',    'M. Amine Ferhat',  60],
  ];
  const ins = db.prepare('INSERT INTO clubs (nom,description,wilaya,directeur,membres) VALUES (?,?,?,?,?)');
  seed.forEach(r => ins.run(...r));
}

export default db;
