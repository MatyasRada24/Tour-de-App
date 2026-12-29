import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

// Next.js při vývoji moduly načítá opakovaně, spojení proto držíme globálně.
const globalStore = globalThis as typeof globalThis & { db?: DatabaseSync };

/** Vrátí spojení s databází. Otevře ho až při prvním použití, ne při sestavení. */
export function getDb(): DatabaseSync {
  if (globalStore.db) return globalStore.db;

  const file = resolve(process.env.DATABASE_PATH ?? "data/app.db");
  mkdirSync(dirname(file), { recursive: true });

  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS stops (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    ) STRICT;
  `);

  globalStore.db = db;
  return db;
}
