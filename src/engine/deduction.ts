import {
  LANGUAGE_META,
  type BankTokenStatus,
  type GuessAttempt,
  type Language,
  type LineFeedback,
  type Puzzle,
  type PuzzleProgress,
  type TileStatus,
} from '../types/puzzle';
import { checkCodeSyntax } from './syntaxCheck';
import { tokenizeCodeInput } from './tokenizer';

export const MAX_GUESSES = 6;

const STATUS_PRIORITY: Record<BankTokenStatus, number> = {
  unused: 0,
  absent: 1,
  present: 2,
  exact: 3,
};

export function evaluateTokenSequence(
  guessTokens: string[],
  targetTokens: string[]
): TileStatus[] {
  const result: TileStatus[] = new Array(guessTokens.length).fill('absent');
  const remaining = new Map<string, number>();

  for (let i = 0; i < targetTokens.length; i++) {
    if (guessTokens[i] === targetTokens[i]) {
      result[i] = 'exact';
    } else {
      const tok = targetTokens[i];
      remaining.set(tok, (remaining.get(tok) ?? 0) + 1);
    }
  }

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

export function evaluateCodeAttempt(
  puzzle: Puzzle,
  language: Language,
  playerCode: string
): GuessAttempt {
  const variant = puzzle.variants[language];
  const targetLineTokens = variant.solutionLines.map((line) =>
    tokenizeCodeInput(line)
  );
  const targetAllTokens = targetLineTokens.flat();
  const targetTokenSet = new Set(targetAllTokens);

  const syntaxErrors = checkCodeSyntax(playerCode, language);
  const rawLines = playerCode.split(/\r?\n/);

  const lineFeedbacks: LineFeedback[] = [];
  let logicalLineIdx = 0;

  rawLines.forEach((rawLine, idx) => {
    const lineNumber = idx + 1;
    const trimmed = rawLine.trim();
    const syntaxError = syntaxErrors.get(lineNumber);

    if (!trimmed) {
      lineFeedbacks.push({
        lineNumber,
        text: rawLine,
        status: 'absent',
      });
      return;
    }

    const lineTokens = tokenizeCodeInput(trimmed);
    const expectedLineTokens = targetLineTokens[logicalLineIdx];

    let status: TileStatus = 'absent';
    if (
      !syntaxError &&
      expectedLineTokens &&
      arraysEqual(lineTokens, expectedLineTokens)
    ) {
      status = 'exact';
    } else if (lineTokens.some((tok) => targetTokenSet.has(tok))) {
      status = 'present';
    }

    lineFeedbacks.push({
      lineNumber,
      text: rawLine,
      status,
      syntaxError,
    });

    logicalLineIdx++;
  });

  const submittedTokens = tokenizeCodeInput(playerCode);
  const tokenEvaluations = evaluateTokenSequence(
    submittedTokens,
    targetAllTokens
  );

  const tokenStatuses = submittedTokens.map((token, idx) => ({
    token,
    status: tokenEvaluations[idx],
  }));

  const syntaxErrorCount = syntaxErrors.size;
  const isCorrect =
    syntaxErrorCount === 0 && arraysEqual(submittedTokens, targetAllTokens);

  return {
    code: playerCode,
    lines: lineFeedbacks,
    tokenStatuses,
    syntaxErrorCount,
    isCorrect,
  };
}

export function computeWordBankStatuses(
  guesses: GuessAttempt[]
): Map<string, BankTokenStatus> {
  const map = new Map<string, BankTokenStatus>();

  for (const attempt of guesses) {
    for (const item of attempt.tokenStatuses) {
      const prev = map.get(item.token) ?? 'unused';
      if (STATUS_PRIORITY[item.status] > STATUS_PRIORITY[prev]) {
        map.set(item.token, item.status);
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
  language: Language,
  progress: PuzzleProgress,
  maxGuesses = MAX_GUESSES
): string {
  if (progress.status === 'playing') {
    return '';
  }

  const langLabel = LANGUAGE_META[language].label;
  const score =
    progress.status === 'won'
      ? `${progress.guesses.length}/${maxGuesses}`
      : `X/${maxGuesses}`;

  const header = `Syntaxle #${puzzle.number} (${langLabel} · ${puzzle.difficulty}) — ${score}`;
  const rows = progress.guesses.map((attempt) => {
    const nonEmpty = attempt.lines.filter((l) => l.text.trim().length > 0);
    return nonEmpty.map((l) => statusToEmoji(l.status)).join('');
  });

  return [header, ...rows].join('\n');
}
