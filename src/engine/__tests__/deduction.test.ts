import { describe, expect, it } from 'vitest';
import { buildHintBank } from '../../data/languageHints';
import { PUZZLES } from '../../data/puzzles';
import {
  computeWordBankStatuses,
  evaluateTokenGuess,
  evaluateTokenSequence,
  generateShareText,
  MAX_GUESSES,
} from '../deduction';
import { appendTokenToCode, tokenizeCodeInput } from '../tokenizer';
import type { PuzzleProgress } from '../../types/puzzle';

describe('Token-Reconstruction Puzzle Bank & Hint Pools', () => {
  it('has 12 curated puzzles across all 4 languages and 3 difficulty tiers', () => {
    expect(PUZZLES.length).toBe(12);
    expect(new Set(PUZZLES.map((p) => p.language))).toEqual(
      new Set(['python', 'javascript', 'csharp', 'cpp'])
    );
    expect(new Set(PUZZLES.map((p) => p.difficulty))).toEqual(
      new Set(['Easy', 'Medium', 'Hard'])
    );
  });

  it('every puzzle formattedCode tokenizes identically to solutionTokens and has a 34-50+ Hint Bank', () => {
    const ids = new Set<string>();
    const nums = new Set<number>();

    for (const p of PUZZLES) {
      expect(ids.has(p.id)).toBe(false);
      expect(nums.has(p.number)).toBe(false);
      ids.add(p.id);
      nums.add(p.number);

      // Natural typing of formattedCode must match solutionTokens
      expect(tokenizeCodeInput(p.formattedCode)).toEqual(p.solutionTokens);

      const hintBank = buildHintBank(p);
      const bankSet = new Set(hintBank.map((w) => w.text));
      expect(bankSet.size).toBe(hintBank.length);
      expect(hintBank.length).toBeGreaterThanOrEqual(34);

      for (const tok of p.solutionTokens) {
        expect(bankSet.has(tok)).toBe(true);
      }
      for (const variant of p.acceptedVariants ?? []) {
        expect(variant.length).toBe(p.solutionTokens.length);
        for (const tok of variant) {
          expect(bankSet.has(tok)).toBe(true);
        }
      }
    }
  });
});

describe('Tokenizer & Spacing Helpers', () => {
  it('ignores cosmetic whitespace and line breaks', () => {
    expect(tokenizeCodeInput('Console.WriteLine(10+5);')).toEqual([
      'Console.WriteLine',
      '(',
      '10',
      '+',
      '5',
      ')',
      ';',
    ]);
    expect(tokenizeCodeInput('  Console.WriteLine (  10 + 5 ) ; \n')).toEqual([
      'Console.WriteLine',
      '(',
      '10',
      '+',
      '5',
      ')',
      ';',
    ]);
  });

  it('appends clicked tokens with clean spacing', () => {
    let code = '';
    code = appendTokenToCode(code, 'Console.WriteLine');
    code = appendTokenToCode(code, '(');
    code = appendTokenToCode(code, '10');
    code = appendTokenToCode(code, '+');
    code = appendTokenToCode(code, '5');
    code = appendTokenToCode(code, ')');
    code = appendTokenToCode(code, ';');
    expect(code).toBe('Console.WriteLine(10 + 5);');
  });
});

describe('Duplicate-Safe Wordle Token Engine', () => {
  it('marks exact, present, and absent tokens respecting duplicate counts', () => {
    const target = PUZZLES[0].solutionTokens;
    const guess = ['msg', 'msg', 'msg', 'print', '(', 'total', ')'];
    const statuses = evaluateTokenSequence(guess, target);

    expect(statuses).toEqual([
      'exact',
      'present',
      'absent',
      'exact',
      'exact',
      'absent',
      'exact',
    ]);
  });

  it('accepts functionally equivalent variants as exact wins', () => {
    const jsEasy = PUZZLES.find((p) => p.id === 'js-easy-product')!;
    const variantRow = evaluateTokenGuess(jsEasy, [
      'console.log',
      '(',
      '2',
      '*',
      '6',
      ')',
    ]);
    expect(variantRow.isCorrect).toBe(true);
    expect(variantRow.slots.every((s) => s.status === 'exact')).toBe(true);
  });

  it('computes Word Bank chip priority (exact > present > absent)', () => {
    const pyEasy = PUZZLES[0];
    const row1 = evaluateTokenGuess(pyEasy, [
      'total',
      'print',
      '=',
      'msg',
      '(',
      'total',
      ')',
    ]);
    const row2 = evaluateTokenGuess(pyEasy, [
      'msg',
      '=',
      '"Hello World"',
      'print',
      '(',
      'msg',
      ')',
    ]);
    const statuses = computeWordBankStatuses([row1, row2]);
    expect(statuses.get('msg')).toBe('exact');
    expect(statuses.get('total')).toBe('absent');
  });

  it('generates anti-spoiler share grid only after completion', () => {
    const pyEasy = PUZZLES[0];
    const playing: PuzzleProgress = {
      puzzleId: pyEasy.id,
      guesses: [],
      status: 'playing',
    };
    expect(generateShareText(pyEasy, playing, MAX_GUESSES)).toBe('');

    const won: PuzzleProgress = {
      puzzleId: pyEasy.id,
      status: 'won',
      guesses: [
        evaluateTokenGuess(pyEasy, [
          'msg',
          '==',
          '"Hello"',
          'print',
          '(',
          'msg',
          ')',
        ]),
        evaluateTokenGuess(pyEasy, pyEasy.solutionTokens),
      ],
    };
    const share = generateShareText(pyEasy, won, MAX_GUESSES);
    expect(share).toContain('Syntaxle #1 (Python 3 · Easy) — 2/6');
    expect(share).toContain('🟩⬜⬜🟩🟩🟩🟩');
    expect(share).toContain('🟩🟩🟩🟩🟩🟩🟩');
    expect(share).not.toContain('Hello World');
  });
});
