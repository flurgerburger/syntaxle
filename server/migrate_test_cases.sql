-- 1. Add the test_cases column to syntaxle_puzzle_variants
ALTER TABLE syntaxle_puzzle_variants
  ADD COLUMN IF NOT EXISTS test_cases JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 2. Inspect existing puzzles and variants to get puzzle_id, language, context_code, and expected_output
SELECT
  p.number,
  p.id AS puzzle_id,
  p.title,
  p.expected_output,
  v.language,
  v.context_code,
  v.test_cases
FROM syntaxle_puzzles p
JOIN syntaxle_puzzle_variants v ON v.puzzle_id = p.id
ORDER BY p.rotation_order, v.language;

-- 3. Example: Add multiple test cases to a specific puzzle variant
-- UPDATE syntaxle_puzzle_variants
-- SET test_cases = '[
--   {
--     "label": "Case 1",
--     "contextCode": "nums = [1, 2, 3, 4]\ntotal = 0",
--     "expectedOutput": "6",
--     "note": "Mixed even & odd"
--   },
--   {
--     "label": "Case 2",
--     "contextCode": "nums = [5, 7, 9]\ntotal = 0",
--     "expectedOutput": "0",
--     "note": "No even numbers"
--   }
-- ]'::jsonb
-- WHERE puzzle_id = 'your-puzzle-id'
--   AND language = 'python';
