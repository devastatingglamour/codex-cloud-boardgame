CREATE TABLE IF NOT EXISTS seven_rooms (
  code TEXT PRIMARY KEY,
  version INTEGER NOT NULL CHECK (version >= 1),
  body TEXT NOT NULL
);
