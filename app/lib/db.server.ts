import Database from "better-sqlite3";

const db = new Database("application-tracker.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company TEXT NOT NULL,
    role TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'applied',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

export default db;

// why better-sqlite3?
// - it's synchronous, so every call waits for the other to finish.
// - this is intentional, to avoid race conditions (racing promises).
// - the reads/writes are also fast, and synchronous means there's much less to worry about.