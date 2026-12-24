-- New games only. The two legacy room tables are intentionally untouched.
CREATE TABLE IF NOT EXISTS expansion_rooms (
  slug TEXT NOT NULL,
  code TEXT NOT NULL,
  version INTEGER NOT NULL CHECK(version >= 1),
  body TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(slug, code)
);
