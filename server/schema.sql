CREATE TABLE IF NOT EXISTS syntaxle_puzzles (
  id TEXT PRIMARY KEY,
  number INTEGER UNIQUE NOT NULL,
  rotation_order INTEGER UNIQUE NOT NULL,
  title TEXT NOT NULL,
  goal TEXT NOT NULL,
  expected_output TEXT NOT NULL,
  constraint_text TEXT,
  required_identifiers JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS syntaxle_puzzle_variants (
  puzzle_id TEXT NOT NULL REFERENCES syntaxle_puzzles(id) ON DELETE CASCADE,
  language TEXT NOT NULL,
  context_code TEXT,
  api_note TEXT,
  expected_line_count INTEGER NOT NULL,
  hint_bank JSONB NOT NULL,
  solution_lines JSONB NOT NULL,
  solution_tokens JSONB NOT NULL,
  explanation JSONB NOT NULL,
  test_cases JSONB NOT NULL DEFAULT '[]'::jsonb,
  PRIMARY KEY (puzzle_id, language)
);

ALTER TABLE syntaxle_puzzle_variants
  ADD COLUMN IF NOT EXISTS test_cases JSONB NOT NULL DEFAULT '[]'::jsonb;

CREATE TABLE IF NOT EXISTS syntaxle_rate_limits (
  rate_key TEXT PRIMARY KEY,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  last_attempt_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
