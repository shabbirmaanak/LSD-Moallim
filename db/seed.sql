-- Lisan al-Dawat vocabulary schema + seed data
-- Run against your Turso database, e.g.:
--   turso db shell <your-db-name> < db/seed.sql

CREATE TABLE IF NOT EXISTS vocabulary (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  english_term TEXT NOT NULL,
  aliases TEXT,
  lisan_word TEXT NOT NULL,
  script_text TEXT,
  transliteration TEXT,
  example_sentence TEXT,
  example_meaning TEXT,
  audio_url TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_vocabulary_english_term ON vocabulary (LOWER(english_term));

-- Replace <YOUR_R2_DEV_URL> with the active https://pub-....r2.dev base URL
-- from Cloudflare R2 (lsd-audio bucket) before running this seed.
INSERT INTO vocabulary (
  english_term, aliases, lisan_word, script_text, transliteration,
  example_sentence, example_meaning, audio_url
) VALUES
  ('awareness', 'awareness,aagaahi,what is awareness called,what is awareness called in lisan ud dawat', 'Aagaahi', '', 'Aagaahi', '', '', '<YOUR_R2_DEV_URL>/aagaahi.mp3'),
  ('step', 'step,khutwu,what is step called,what is step called in lisan ud dawat', 'Khutwu', '', 'Khutwu', '', '', '<YOUR_R2_DEV_URL>/khutwu.mp3'),
  ('angel', 'angel,malako,what is angel called,what is angel called in lisan ud dawat', 'Malako', '', 'Malako', '', '', '<YOUR_R2_DEV_URL>/malako.mp3'),
  ('pure', 'pure,naqi,what is pure called,what is pure called in lisan ud dawat', 'Naqi', '', 'Naqi', '', '', '<YOUR_R2_DEV_URL>/naqi.mp3'),
  ('contentment', 'contentment,santosh,what is contentment called,what is contentment called in lisan ud dawat', 'Santosh', '', 'Santosh', '', '', '<YOUR_R2_DEV_URL>/santosh.mp3'),
  ('hundred', 'hundred,so,what is hundred called,what is hundred called in lisan ud dawat', 'So', '', 'So', '', '', '<YOUR_R2_DEV_URL>/so.mp3');
