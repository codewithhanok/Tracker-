import Database from 'better-sqlite3';
export const db = new Database(process.env.DB_PATH || 'goals.db');
db.pragma('foreign_keys = ON');
db.exec(`
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY);
INSERT OR IGNORE INTO users VALUES('local');
CREATE TABLE IF NOT EXISTS goals(
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
  title TEXT NOT NULL, "desc" TEXT, cat TEXT NOT NULL,
  dur TEXT NOT NULL CHECK(dur IN ('long','short','weekly')),
  start TEXT NOT NULL, "end" TEXT NOT NULL, target INTEGER NOT NULL DEFAULT 0,
  notes TEXT, th TEXT NOT NULL, deleted INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS completions(
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
  goal_id TEXT NOT NULL REFERENCES goals(id), at TEXT NOT NULL, period TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS completions_user_at ON completions(user_id, at);
`);
