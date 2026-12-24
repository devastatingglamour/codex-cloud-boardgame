CREATE TABLE IF NOT EXISTS skull_rooms (
  code TEXT PRIMARY KEY,
  version INTEGER NOT NULL,
  snapshot TEXT NOT NULL,
  seats TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
