import { describe, expect, it } from 'vitest';
import { buildHintBank } from '../../data/languageHints';
import { PUZZLES } from '../../data/puzzles';
import {
  formatCountdown,
  getDailyPuzzleInfo,
  getMsUntilNextUtcMidnight,
  shufflePuzzlesDeterministically,
} from '../daily';
import {
  computeWordBankStatuses,
  evaluateCodeAttempt,
  generateShareText,
  MAX_GUESSES,
} from '../deduction';
import { checkCodeSyntax } from '../syntaxCheck';
import { tokenizeCodeInput } from '../tokenizer';
import type { DailyProgress, Language } from '../../types/puzzle';

const ALL_LANGUAGES: Language[] = ['python', 'javascript', 'csharp', 'cpp'];

describe('36-Puzzle (144-Variant) Cross-Language Bank & Hint Pools', () => {
  it('has 36 unique concepts (144 language variants >= 100) with zero duplicates', () => {
    expect(PUZZLES.length).toBe(36);
    expect(PUZZLES.length * ALL_LANGUAGES.length).toBeGreaterThanOrEqual(100);

    const ids = new Set<string>();
    const nums = new Set<number>();
    const goals = new Set<string>();
    const solutionsByLang: Record<Language, Set<string>> = {
      python: new Set(),
      javascript: new Set(),
      csharp: new Set(),
      cpp: new Set(),
    };

    for (const p of PUZZLES) {
      expect(ids.has(p.id)).toBe(false);
      expect(nums.has(p.number)).toBe(false);
      expect(goals.has(p.goal)).toBe(false);
      ids.add(p.id);
      nums.add(p.number);
      goals.add(p.goal);
      expect(p.goal.trim().length).toBeGreaterThan(0);
      expect(p.expectedOutput.trim().length).toBeGreaterThan(0);

      for (const lang of ALL_LANGUAGES) {
        const variant = p.variants[lang];
        expect(variant).toBeDefined();
        expect(variant.solutionLines.length).toBeGreaterThanOrEqual(2);
        expect(variant.explanation.length).toBeGreaterThanOrEqual(2);

        const joined = variant.solutionLines.join('\n');
        expect(solutionsByLang[lang].has(joined)).toBe(false);
        solutionsByLang[lang].add(joined);

        expect(checkCodeSyntax(joined, lang).size).toBe(0);

        const attempt = evaluateCodeAttempt(p, lang, joined);
        expect(attempt.isCorrect).toBe(true);
        expect(attempt.syntaxErrorCount).toBe(0);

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

describe('Daily UTC Rotation, Seeded Shuffle & Countdown', () => {
  it('shuffles deterministically and does not start on hello-variable', () => {
    const s1 = shufflePuzzlesDeterministically(PUZZLES);
    const s2 = shufflePuzzlesDeterministically(PUZZLES);
    expect(s1.map((p) => p.id)).toEqual(s2.map((p) => p.id));
    expect(s1[0].id).not.toBe('hello-variable');
    expect(new Set(s1.map((p) => p.id)).size).toBe(PUZZLES.length);
  });

  it('deterministically rotates shuffled puzzles by UTC date from 2026-12-17', () => {
    const shuffled = shufflePuzzlesDeterministically(PUZZLES);

    const day1 = getDailyPuzzleInfo(PUZZLES, new Date('2026-12-17T10:00:00Z'));
    expect(day1.dateKey).toBe('2026-12-17');
    expect(day1.dailyNumber).toBe(1);
    expect(day1.puzzle.id).toBe(shuffled[0].id);

    const day2 = getDailyPuzzleInfo(PUZZLES, new Date('2026-12-18T00:00:00Z'));
    expect(day2.dateKey).toBe('2026-12-18');
    expect(day2.dailyNumber).toBe(2);
    expect(day2.puzzle.id).toBe(shuffled[1].id);

    // Wraps after full 36-puzzle cycle
    const day37 = getDailyPuzzleInfo(PUZZLES, new Date('2027-01-22T12:00:00Z'));
    expect(day37.dailyNumber).toBe(37);
    expect(day37.puzzle.id).toBe(shuffled[0].id);
  });

  it('computes and formats countdown until next UTC midnight', () => {
    const ms = getMsUntilNextUtcMidnight(new Date('2026-12-17T23:58:59Z'));
    expect(ms).toBe(61_000);
    expect(formatCountdown(ms)).toBe('00:01:01');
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
    const p1 = PUZZLES[0];
    const attempt = evaluateCodeAttempt(
      p1,
      'python',
      '\nmsg   =   "Hello World"\nprint(unknown)\nxyz'
    );

    expect(attempt.isCorrect).toBe(false);
    expect(attempt.lines[1].status).toBe('exact');
    expect(attempt.lines[2].status).toBe('present');
    expect(attempt.lines[3].status).toBe('absent');

    const winAttempt = evaluateCodeAttempt(
      p1,
      'python',
      '\n  msg   =   "Hello World" \n\n  print( msg )\n'
    );
    expect(winAttempt.isCorrect).toBe(true);
  });

  it('syncs Hint Bank token statuses and generates unified daily anti-spoiler share text', () => {
    const p1 = PUZZLES[0];
    const a1 = evaluateCodeAttempt(p1, 'python', 'msg = "Hello"\nprint(msg)');
    const statuses = computeWordBankStatuses([a1]);
    expect(statuses.get('msg')).toBe('exact');
    expect(statuses.get('"Hello"')).toBe('absent');

    const playing: DailyProgress = {
      dateKey: '2026-12-17',
      dailyNumber: 1,
      puzzleId: p1.id,
      language: 'python',
      guesses: [a1],
      lastCode: a1.code,
      status: 'playing',
    };
    expect(generateShareText(1, 'python', playing, MAX_GUESSES)).toBe('');

    const a2 = evaluateCodeAttempt(p1, 'python', 'msg = "Hello World"\nprint(msg)');
    const won: DailyProgress = {
      ...playing,
      guesses: [a1, a2],
      lastCode: a2.code,
      status: 'won',
    };
    const share = generateShareText(1, 'python', won, MAX_GUESSES);
    expect(share).toContain('Syntaxle #1 (Python) — 2/6');
    expect(share).toContain('🟨🟩');
    expect(share).toContain('🟩🟩');
    expect(share).not.toContain('Hello World');
  });

  it('accepts alpha-equivalent local/loop variable names while enforcing required identifiers', () => {
    const evens = PUZZLES.find((p) => p.id === 'even-sum-loop')!;
    const validAlias = evaluateCodeAttempt(
      evens,
      'python',
      'for i in nums:\n    if i % 2 == 0:\n        total += i\nprint(total)'
    );
    expect(validAlias.isCorrect).toBe(true);
    expect(validAlias.lines.every((l) => l.status === 'exact')).toBe(true);

    const inconsistent = evaluateCodeAttempt(
      evens,
      'python',
      'for i in nums:\n    if j % 2 == 0:\n        total += i\nprint(total)'
    );
    expect(inconsistent.isCorrect).toBe(false);

    const renamedRequired = evaluateCodeAttempt(
      evens,
      'python',
      'for i in nums:\n    if i % 2 == 0:\n        acc += i\nprint(acc)'
    );
    expect(renamedRequired.isCorrect).toBe(false);
  });

  it('prevents false yellows on redundant context lines and caps duplicate tokens', () => {
    const evens = PUZZLES.find((p) => p.id === 'even-sum-loop')!;
    const attempt = evaluateCodeAttempt(
      evens,
      'python',
      'total = 0\nfor x in nums:\n    if x % 2 == 0:\n        total += x\nprint(total)\nprint(total)'
    );
    expect(attempt.lines[0].status).toBe('absent');
    expect(attempt.lines[0].note).toBe('Already given in context');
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
