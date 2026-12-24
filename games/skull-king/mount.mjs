import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { api } from './src/http.mjs';
import { roomSql, fromRow, toInsert, toReplace } from './src/sql.mjs';

// One store per game; code collisions across games never share a room or a seat.
export function openGame(file) {
  const db = new DatabaseSync(file);
  try {
    db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
    db.exec(readFileSync(new URL('./drizzle/0000_rooms.sql', import.meta.url), 'utf8'));
    const q = Object.fromEntries(Object.entries(roomSql).map(([k, sql]) => [k, db.prepare(sql)]));
    const store = {get: code => fromRow(q.get.get(code)), insert: r => !!q.insert.run(...toInsert(r)).changes,
      replace: (r, v) => !!q.replace.run(...toReplace(r,v)).changes, sweep: cutoff => q.sweep.run(cutoff)};
    return {handle: req => api(req, store), close: () => db.close()};
  } catch (e) { db.close(); throw e; }
}
