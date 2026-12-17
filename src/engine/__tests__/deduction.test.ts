import { describe, expect, it } from 'vitest';
import { buildHintBank } from '../../data/languageHints';
import { PUZZLES } from '../../data/puzzles';
import {
  computeWordBankStatuses,
  evaluateCodeAttempt,
  generateShareText,
  MAX_GUESSES,
} from '../deduction';
import { checkCodeSyntax } from '../syntaxCheck';
import { tokenizeCodeInput } from '../tokenizer';
import type { Language, PuzzleProgress } from '../../types/puzzle';

const ALL_LANGUAGES: Language[] = ['python', 'javascript', 'csharp', 'cpp'];

describe('Cross-Language Puzzle Bank & Hint Pools', () => {
  it('has 12 puzzles across Easy, Medium, and Hard, each supporting all 4 languages', () => {
    expect(PUZZLES.length).toBe(12);
    expect(new Set(PUZZLES.map((p) => p.difficulty))).toEqual(
      new Set(['Easy', 'Medium', 'Hard'])
    );

    const ids = new Set<string>();
    const nums = new Set<number>();

    for (const p of PUZZLES) {
      expect(ids.has(p.id)).toBe(false);
      expect(nums.has(p.number)).toBe(false);
      ids.add(p.id);
      nums.add(p.number);
      expect(p.goal.trim().length).toBeGreaterThan(0);
      expect(p.expectedOutput.trim().length).toBeGreaterThan(0);

      for (const lang of ALL_LANGUAGES) {
        const variant = p.variants[lang];
        expect(variant).toBeDefined();
        expect(variant.solutionLines.length).toBeGreaterThanOrEqual(2);
        expect(variant.explanation.length).toBeGreaterThanOrEqual(2);

        const joined = variant.solutionLines.join('\n');
        // Reference solution must pass syntax check
        expect(checkCodeSyntax(joined, lang).size).toBe(0);

        // Reference solution must pass evaluateCodeAttempt as exact win
        const attempt = evaluateCodeAttempt(p, lang, joined);
        expect(attempt.isCorrect).toBe(true);
        expect(attempt.syntaxErrorCount).toBe(0);

        // Hint bank must have 34-50+ unique tokens and cover all solution tokens
        const bank = buildHintBank(p, lang);
        const bankSet = new Set(bank.map((b) => b.text));
        expect(bankSet.size).toBe(bank.length);
        expect(bank.length).toBeGreaterThanOrEqual(34);

        for (const tok of tokenizeCodeInput(joined)) {
          expect(bankSet.has(tok)).toBe(true);
        }
      }
    }
  });
});

describe('Multi-Line Syntax Checker & Gutter Deduction', () => {
  it('flags missing colons in Python and missing semicolons in C#/C++', () => {
    const pyErrors = checkCodeSyntax('if score >= 60\n    print("Pass")', 'python');
    expect(pyErrors.get(1)).toContain('Missing :');

    const csErrors = checkCodeSyntax('int sum = 10 + 5\nConsole.WriteLine(sum);', 'csharp');
    expect(csErrors.get(1)).toContain('Missing ;');
  });

  it('scores line-level gutter feedback (exact, present, absent) and ignores blank lines/extra spaces', () => {
    const p1 = PUZZLES[0]; // Hello Variable
    const attempt = evaluateCodeAttempt(
      p1,
      'python',
      '\nmsg   =   "Hello World"\nprint(unknown)\nxyz'
    );

    expect(attempt.isCorrect).toBe(false);
    // Line 1 blank -> absent, Line 2 exact, Line 3 present ('print' is in target), Line 4 absent
    expect(attempt.lines[1].status).toBe('exact');
    expect(attempt.lines[2].status).toBe('present');
    expect(attempt.lines[3].status).toBe('absent');

    // Extra spaces & blank lines still win when tokens & syntax are right
    const winAttempt = evaluateCodeAttempt(
      p1,
      'python',
      '\n  msg   =   "Hello World" \n\n  print( msg )\n'
    );
    expect(winAttempt.isCorrect).toBe(true);
  });

  it('syncs Hint Bank token statuses and generates anti-spoiler share text', () => {
    const p1 = PUZZLES[0];
    const a1 = evaluateCodeAttempt(p1, 'python', 'msg = "Hello"\nprint(msg)');
    const statuses = computeWordBankStatuses([a1]);
    expect(statuses.get('msg')).toBe('exact');
    expect(statuses.get('"Hello"')).toBe('absent');

    const playing: PuzzleProgress = {
      key: `${p1.id}:python`,
      guesses: [a1],
      lastCode: a1.code,
      status: 'playing',
    };
    expect(generateShareText(p1, 'python', playing, MAX_GUESSES)).toBe('');

    const a2 = evaluateCodeAttempt(p1, 'python', 'msg = "Hello World"\nprint(msg)');
    const won: PuzzleProgress = {
      key: `${p1.id}:python`,
      guesses: [a1, a2],
      lastCode: a2.code,
      status: 'won',
    };
    const share = generateShareText(p1, 'python', won, MAX_GUESSES);
    expect(share).toContain('Syntaxle #1 (Python · Easy) — 2/6');
    expect(share).toContain('🟨🟩');
    expect(share).toContain('🟩🟩');
    expect(share).not.toContain('Hello World');
  });

  it('accepts alpha-equivalent local/loop variable names while enforcing required identifiers', () => {
    const evens = PUZZLES.find((p) => p.id === 'even-sum-loop')!;
    // Using `i` instead of `x` should pass cleanly
    const validAlias = evaluateCodeAttempt(
      evens,
      'python',
      'for i in nums:\n    if i % 2 == 0:\n        total += i\nprint(total)'
    );
    expect(validAlias.isCorrect).toBe(true);
    expect(validAlias.lines.every((l) => l.status === 'exact')).toBe(true);

    // Inconsistent binding (`i` then `j`) must NOT pass
    const inconsistent = evaluateCodeAttempt(
      evens,
      'python',
      'for i in nums:\n    if j % 2 == 0:\n        total += i\nprint(total)'
    );
    expect(inconsistent.isCorrect).toBe(false);

    // Renaming required identifier `total` -> `acc` must NOT pass
    const renamedRequired = evaluateCodeAttempt(
      evens,
      'python',
      'for i in nums:\n    if i % 2 == 0:\n        acc += i\nprint(acc)'
    );
    expect(renamedRequired.isCorrect).toBe(false);
  });

  it('prevents false yellows on redundant context lines and caps duplicate tokens', () => {
    const evens = PUZZLES.find((p) => p.id === 'even-sum-loop')!;
    // `total = 0` is already in contextCode -> must be Gray (`absent`), never Yellow
    const attempt = evaluateCodeAttempt(
      evens,
      'python',
      'total = 0\nfor x in nums:\n    if x % 2 == 0:\n        total += x\nprint(total)\nprint(total)'
    );
    expect(attempt.lines[0].status).toBe('absent');
    expect(attempt.lines[0].note).toBe('Already given in context');
    // Extra duplicate `print(total)` at the end must also be Gray (`absent`), not Yellow
    expect(attempt.lines[5].status).toBe('absent');
  });

  it('accepts semantically normalized accumulator forms (e.g. cnt += 1 vs cnt++)', () => {
    const countPos = PUZZLES.find((p) => p.id === 'count-positive')!;
    const plusEquals = evaluateCodeAttempt(
      countPos,
      'javascript',
      'for (const x of nums) {\n  if (x > 0) {\n    cnt += 1;\n  }\n}\nconsole.log(cnt);'
    );
    expect(plusEquals.isCorrect).toBe(true);
  });
});
