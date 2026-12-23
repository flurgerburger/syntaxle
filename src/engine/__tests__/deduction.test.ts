import { describe, expect, it } from 'vitest';
import { gradeServerAttempt, normalizeTestCases } from '../../../server/handlers';
import {
  formatCountdown,
  getMsUntilNextUtcMidnight,
  getUtcDateKey,
} from '../daily';
import {
  computeWordBankStatuses,
  generateShareText,
  MAX_GUESSES,
} from '../deduction';
import { checkCodeSyntax } from '../syntaxCheck';
import type { DailyProgress } from '../../types/puzzle';

describe('Daily UTC Date & Countdown', () => {
  it('computes UTC date key and formats countdown until next UTC midnight', () => {
    expect(getUtcDateKey(new Date('2026-12-17T23:58:59Z'))).toBe('2026-12-17');
    const ms = getMsUntilNextUtcMidnight(new Date('2026-12-17T23:58:59Z'));
    expect(ms).toBe(61_000);
    expect(formatCountdown(ms)).toBe('00:01:01');
  });
});

describe('Server Grading, Alpha-Equivalence & Strict Yellow Capping', () => {
  it('flags missing colons in Python and missing semicolons in C#/C++', () => {
    const pyErrors = checkCodeSyntax('if score >= 60\n    print("Pass")', 'python');
    expect(pyErrors.get(1)).toContain('Missing :');

    const csErrors = checkCodeSyntax('int sum = 10 + 5\nConsole.WriteLine(sum);', 'csharp');
    expect(csErrors.get(1)).toContain('Missing ;');
  });

  it('accepts alpha-equivalent local/loop variables while enforcing required identifiers', () => {
    const solutionLines = [
      'for x in nums:',
      '    if x % 2 == 0:',
      '        total += x',
      'print(total)',
    ];
    const requiredIdentifiers = ['nums', 'total'];

    const validAlias = gradeServerAttempt({
      solutionLines,
      requiredIdentifiers,
      contextCode: 'nums = [1, 2, 3, 4]\ntotal = 0',
      language: 'python',
      playerCode: 'for i in nums:\n    if i % 2 == 0:\n        total += i\nprint(total)',
    });
    expect(validAlias.isCorrect).toBe(true);
    expect(validAlias.lines.every((l) => l.status === 'exact')).toBe(true);

    const inconsistent = gradeServerAttempt({
      solutionLines,
      requiredIdentifiers,
      contextCode: 'nums = [1, 2, 3, 4]\ntotal = 0',
      language: 'python',
      playerCode: 'for i in nums:\n    if j % 2 == 0:\n        total += i\nprint(total)',
    });
    expect(inconsistent.isCorrect).toBe(false);

    const renamedRequired = gradeServerAttempt({
      solutionLines,
      requiredIdentifiers,
      contextCode: 'nums = [1, 2, 3, 4]\ntotal = 0',
      language: 'python',
      playerCode: 'for i in nums:\n    if i % 2 == 0:\n        acc += i\nprint(acc)',
    });
    expect(renamedRequired.isCorrect).toBe(false);
  });

  it('prevents false yellows on redundant context lines and caps duplicate tokens', () => {
    const solutionLines = [
      'for x in nums:',
      '    if x % 2 == 0:',
      '        total += x',
      'print(total)',
    ];
    const attempt = gradeServerAttempt({
      solutionLines,
      requiredIdentifiers: ['nums', 'total'],
      contextCode: 'nums = [1, 2, 3, 4]\ntotal = 0',
      language: 'python',
      playerCode:
        'total = 0\nfor x in nums:\n    if x % 2 == 0:\n        total += x\nprint(total)\nprint(total)',
    });
    expect(attempt.lines[0].status).toBe('absent');
    expect(attempt.lines[0].note).toBe('Already given in context');
    expect(attempt.lines[5].status).toBe('absent');
  });

  it('syncs Hint Bank token statuses and generates unified anti-spoiler share text', () => {
    const solutionLines = ['msg = "Hello World"', 'print(msg)'];
    const a1 = gradeServerAttempt({
      solutionLines,
      requiredIdentifiers: ['msg'],
      language: 'python',
      playerCode: 'msg = "Hello"\nprint(msg)',
    });
    const statuses = computeWordBankStatuses([a1]);
    expect(statuses.get('msg')).toBe('exact');
    expect(statuses.get('"Hello"')).toBe('absent');

    const playing: DailyProgress = {
      dateKey: '2026-12-17',
      dailyNumber: 1,
      puzzleId: 'hello-variable',
      language: 'python',
      guesses: [a1],
      lastCode: a1.code,
      status: 'playing',
    };
    expect(generateShareText(1, 'python', playing, MAX_GUESSES)).toBe('');

    const a2 = gradeServerAttempt({
      solutionLines,
      requiredIdentifiers: ['msg'],
      language: 'python',
      playerCode: 'msg = "Hello World"\nprint(msg)',
    });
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

  it('normalizes multiple test cases with fallback and flags redundant lines from extra test cases', () => {
    const fallback = normalizeTestCases([], 'nums = [1, 2]', '3');
    expect(fallback).toEqual([
      { label: 'Case 1', givenContext: 'nums = [1, 2]', expectedOutput: '3' },
    ]);

    const multi = normalizeTestCases(
      [
        { label: 'Basic', contextCode: 'nums = [1, 2]', expectedOutput: '3' },
        { contextCode: 'nums = [0, 0]', expectedOutput: '0', note: 'All zeros' },
      ],
      'nums = [1, 2]',
      '3'
    );
    expect(multi).toHaveLength(2);
    expect(multi[1]).toEqual({
      label: 'Case 2',
      givenContext: 'nums = [0, 0]',
      expectedOutput: '0',
      note: 'All zeros',
    });

    const attempt = gradeServerAttempt({
      solutionLines: ['print(sum(nums))'],
      requiredIdentifiers: ['nums'],
      contextCode: 'nums = [1, 2]',
      extraContextCodes: ['nums = [0, 0]'],
      language: 'python',
      playerCode: 'nums = [0, 0]\nprint(sum(nums))',
    });
    expect(attempt.lines[0].status).toBe('absent');
    expect(attempt.lines[0].note).toBe('Already given in context');
  });

  it('marks positional token matches green on partial lines and uses blue partial gutter for extra or missing tokens', () => {
    const solutionLines = ['for x in nums:', '    print(x)'];

    // Extra token 'range' on line 1: 'for', 'x', 'in' are in exact positions -> green,
    // 'range' -> absent, 'nums' and ':' -> present, and gutter -> 'partial' (blue)
    const extraTokenAttempt = gradeServerAttempt({
      solutionLines,
      requiredIdentifiers: ['nums'],
      language: 'python',
      playerCode: 'for x in range nums:\n    print(x)',
    });
    expect(extraTokenAttempt.isCorrect).toBe(false);
    expect(extraTokenAttempt.lines[0].status).toBe('partial');
    expect(extraTokenAttempt.lines[0].tokens).toEqual([
      { token: 'for', status: 'exact' },
      { token: 'x', status: 'exact' },
      { token: 'in', status: 'exact' },
      { token: 'range', status: 'absent' },
      { token: 'nums', status: 'present' },
      { token: ':', status: 'present' },
    ]);

    // Too few tokens on line 1 ('for x in') -> 'partial' (blue)
    const tooLittleAttempt = gradeServerAttempt({
      solutionLines,
      requiredIdentifiers: ['nums'],
      language: 'python',
      playerCode: 'for x in\n    print(x)',
    });
    expect(tooLittleAttempt.lines[0].status).toBe('partial');

    // Wrong order ('in x for nums:') -> 'present' (yellow)
    const wrongOrderAttempt = gradeServerAttempt({
      solutionLines,
      requiredIdentifiers: ['nums'],
      language: 'python',
      playerCode: 'in x for nums:\n    print(x)',
    });
    expect(wrongOrderAttempt.lines[0].status).toBe('present');
  });
});
