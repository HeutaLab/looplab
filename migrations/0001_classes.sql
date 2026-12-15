-- The classes pupils pick from, each with the code word the teacher writes on
-- the board. open_tracks lets a teacher open Own Tracks before the Club is done.
CREATE TABLE classes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE,
  code TEXT NOT NULL,
  open_tracks INTEGER NOT NULL DEFAULT 0
);

-- First names only, with a last-name initial where two in a class share one.
-- Everything else hangs off the id, so fixing a spelling never loses work.
CREATE TABLE pupils (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  class_id INTEGER NOT NULL,
  name TEXT NOT NULL COLLATE NOCASE,
  nickname TEXT NOT NULL DEFAULT '',
  UNIQUE (class_id, name)
);

-- A pupil's whole LoopLab: stars, medals, time, tracks and Gemini feedback, as
-- one JSON document. rev goes up on every save, so a save from a second device
-- is noticed and merged. born changes when a teacher clears the work, so an old
-- copy on an iPad cannot bring it back.
CREATE TABLE progress (
  pupil_id INTEGER PRIMARY KEY,
  rev INTEGER NOT NULL,
  born TEXT NOT NULL,
  data TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Only marks the teacher chose. Suggested marks are worked out from progress.
CREATE TABLE marks (
  pupil_id INTEGER NOT NULL,
  ref TEXT NOT NULL,
  mark INTEGER NOT NULL CHECK (mark BETWEEN 0 AND 3),
  updated_at TEXT NOT NULL,
  PRIMARY KEY (pupil_id, ref)
);

-- The teacher's private note on a pupil. Pupils never see it.
CREATE TABLE notes (
  pupil_id INTEGER PRIMARY KEY,
  note TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
