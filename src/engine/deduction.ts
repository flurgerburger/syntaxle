import {
  LANGUAGE_META,
  type BankTokenStatus,
  type EvaluatedSlot,
  type GuessRow,
  type Puzzle,
  type PuzzleProgress,
  type TileStatus,
} from '../types/puzzle';

export const MAX_GUESSES = 6;

const STATUS_PRIORITY: Record<BankTokenStatus, number> = {
  unused: 0,
  absent: 1,
  present: 2,
  exact: 3,
};

/**
 * Duplicate-safe 2-pass Wordle evaluation over ordered token sequences.
 */
export function evaluateTokenSequence(
  guessTokens: string[],
  targetTokens: string[]
): TileStatus[] {
  const result: TileStatus[] = new Array(guessTokens.length).fill('absent');
  const remaining = new Map<string, number>();

  // Pass 1: exact positional matches
  for (let i = 0; i < targetTokens.length; i++) {
    if (guessTokens[i] === targetTokens[i]) {
      result[i] = 'exact';
    } else {
      const tok = targetTokens[i];
      remaining.set(tok, (remaining.get(tok) ?? 0) + 1);
    }
  }

  // Pass 2: misplaced matches respecting remaining counts
  for (let i = 0; i < guessTokens.length; i++) {
    if (result[i] === 'exact') continue;
    const tok = guessTokens[i];
    const count = remaining.get(tok) ?? 0;
    if (count > 0) {
      result[i] = 'present';
      remaining.set(tok, count - 1);
    }
  }

  return result;
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((val, idx) => val === b[idx]);
}

export function evaluateTokenGuess(
  puzzle: Puzzle,
  guessTokens: string[]
): GuessRow {
  const matchesCanonical = arraysEqual(guessTokens, puzzle.solutionTokens);
  const matchesVariant =
    puzzle.acceptedVariants?.some((variant) =>
      arraysEqual(guessTokens, variant)
    ) ?? false;

  const isCorrect = matchesCanonical || matchesVariant;

  const statuses: TileStatus[] = isCorrect
    ? new Array(guessTokens.length).fill('exact')
    : evaluateTokenSequence(guessTokens, puzzle.solutionTokens);

  const slots: EvaluatedSlot[] = guessTokens.map((token, idx) => ({
    token,
    status: statuses[idx],
  }));

  return {
    tokens: [...guessTokens],
    slots,
    isCorrect,
  };
}

/**
 * Computes highest-priority status per token across all submitted guesses:
 * exact (Green) > present (Yellow) > absent (Gray) > unused.
 */
export function computeWordBankStatuses(
  guesses: GuessRow[]
): Map<string, BankTokenStatus> {
  const map = new Map<string, BankTokenStatus>();

  for (const row of guesses) {
    for (const slot of row.slots) {
      const prev = map.get(slot.token) ?? 'unused';
      if (STATUS_PRIORITY[slot.status] > STATUS_PRIORITY[prev]) {
        map.set(slot.token, slot.status);
      }
    }
  }

  return map;
}

function statusToEmoji(status: TileStatus): string {
  if (status === 'exact') return '🟩';
  if (status === 'present') return '🟨';
  return '⬜';
}

export function generateShareText(
  puzzle: Puzzle,
  progress: PuzzleProgress,
  maxGuesses = MAX_GUESSES
): string {
  // Anti-spoiler: never leak grid before round ends
  if (progress.status === 'playing') {
    return '';
  }

  const langLabel = LANGUAGE_META[puzzle.language].label;
  const score =
    progress.status === 'won'
      ? `${progress.guesses.length}/${maxGuesses}`
      : `X/${maxGuesses}`;

  const header = `Syntaxle #${puzzle.number} (${langLabel} · ${puzzle.difficulty}) — ${score}`;
  const rows = progress.guesses.map((row) =>
    row.slots.map((s) => statusToEmoji(s.status)).join('')
  );

  return [header, ...rows].join('\n');
}
