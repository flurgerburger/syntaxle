import {
  LANGUAGE_META,
  type BankTokenStatus,
  type GuessAttempt,
  type Language,
  type LineFeedback,
  type Puzzle,
  type PuzzleProgress,
  type TileStatus,
  type TokenEvaluation,
} from '../types/puzzle';
import {
  canonicalizeTokens,
  checkJavaScriptBehavior,
  normalizeSemanticTokens,
} from './alphaEquiv';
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
  const requiredIds = puzzle.requiredIdentifiers ?? [];

  const targetLineRawTokens = variant.solutionLines.map((line) =>
    tokenizeCodeInput(line)
  );
  const targetAllRawTokens = targetLineRawTokens.flat();
  const targetCanonResult = canonicalizeTokens(
    targetAllRawTokens,
    language,
    requiredIds
  );

  // Map each target line using the global target varToPlaceholder map
  const targetLinesCanon = targetLineRawTokens.map((lineToks) =>
    lineToks.map((t) => targetCanonResult.varToPlaceholder.get(t) ?? t)
  );
  const targetLineKeySet = new Set(
    targetLinesCanon.map((lt) => normalizeSemanticTokens(lt).join(' '))
  );

  // Pre-given context lines (to prevent false yellows on redundant setup lines)
  const contextLineKeys = new Set(
    (variant.contextCode ?? '')
      .split(/\r?\n/)
      .map((l) => tokenizeCodeInput(l).join(' '))
      .filter((k) => k.length > 0)
  );

  const syntaxErrors = checkCodeSyntax(playerCode, language);
  const syntaxErrorCount = syntaxErrors.size;

  const rawLines = playerCode.split(/\r?\n/);
  const playerAllRawTokens = tokenizeCodeInput(playerCode);
  const playerCanonResult = canonicalizeTokens(
    playerAllRawTokens,
    language,
    requiredIds
  );

  // Overall correctness: alpha-equivalent OR semantic-normalized OR JS behavioral execution
  const alphaMatch = arraysEqual(
    playerCanonResult.canonical,
    targetCanonResult.canonical
  );
  const semanticMatch = arraysEqual(
    normalizeSemanticTokens(playerCanonResult.canonical),
    normalizeSemanticTokens(targetCanonResult.canonical)
  );
  const jsBehavioralMatch =
    language === 'javascript' &&
    syntaxErrorCount === 0 &&
    checkJavaScriptBehavior(
      variant.contextCode,
      playerCode,
      puzzle.expectedOutput,
      requiredIds
    );

  const isCorrect =
    syntaxErrorCount === 0 && (alphaMatch || semanticMatch || jsBehavioralMatch);

  // Build strict remaining-token budget for Yellow capping
  const remainingBudget = new Map<string, number>();
  for (const tok of targetCanonResult.canonical) {
    remainingBudget.set(tok, (remainingBudget.get(tok) ?? 0) + 1);
  }

  // First pass: identify exact lines and consume their tokens from budget
  const lineInfos: {
    lineNumber: number;
    text: string;
    rawTokens: string[];
    canonTokens: string[];
    syntaxError?: string;
    isBlank: boolean;
    isExact: boolean;
    isRedundantContext: boolean;
  }[] = [];

  let logicalIdx = 0;
  rawLines.forEach((rawLine, idx) => {
    const lineNumber = idx + 1;
    const trimmed = rawLine.trim();
    const syntaxError = syntaxErrors.get(lineNumber);

    if (!trimmed) {
      lineInfos.push({
        lineNumber,
        text: rawLine,
        rawTokens: [],
        canonTokens: [],
        isBlank: true,
        isExact: false,
        isRedundantContext: false,
      });
      return;
    }

    const rawTokens = tokenizeCodeInput(trimmed);
    const canonTokens = rawTokens.map(
      (t) => playerCanonResult.varToPlaceholder.get(t) ?? t
    );

    const expectedLineCanon = targetLinesCanon[logicalIdx];
    const lineExact =
      isCorrect ||
      (!syntaxError &&
        Boolean(expectedLineCanon) &&
        arraysEqual(
          normalizeSemanticTokens(canonTokens),
          normalizeSemanticTokens(expectedLineCanon)
        ));

    const rawLineKey = rawTokens.join(' ');
    const canonLineKey = normalizeSemanticTokens(canonTokens).join(' ');
    const isRedundantContext =
      !lineExact &&
      contextLineKeys.has(rawLineKey) &&
      !targetLineKeySet.has(canonLineKey);

    if (lineExact) {
      for (const ct of canonTokens) {
        const cur = remainingBudget.get(ct) ?? 0;
        if (cur > 0) remainingBudget.set(ct, cur - 1);
      }
    }

    lineInfos.push({
      lineNumber,
      text: rawLine,
      rawTokens,
      canonTokens,
      syntaxError,
      isBlank: false,
      isExact: lineExact,
      isRedundantContext,
    });
    logicalIdx++;
  });

  // Second pass: evaluate non-exact lines against remaining budget (no false yellows!)
  const allTokenEvaluations: TokenEvaluation[] = [];
  const lineFeedbacks: LineFeedback[] = lineInfos.map((info) => {
    if (info.isBlank) {
      return {
        lineNumber: info.lineNumber,
        text: info.text,
        status: 'absent',
        tokens: [],
      };
    }

    if (info.isExact) {
      const tokens: TokenEvaluation[] = info.rawTokens.map((tok) => ({
        token: tok,
        status: 'exact',
      }));
      allTokenEvaluations.push(...tokens);
      return {
        lineNumber: info.lineNumber,
        text: info.text,
        status: 'exact',
        tokens,
        syntaxError: info.syntaxError,
      };
    }

    if (info.isRedundantContext) {
      const tokens: TokenEvaluation[] = info.rawTokens.map((tok) => ({
        token: tok,
        status: 'absent',
      }));
      allTokenEvaluations.push(...tokens);
      return {
        lineNumber: info.lineNumber,
        text: info.text,
        status: 'absent',
        tokens,
        syntaxError: info.syntaxError,
        note: 'Already given in context',
      };
    }

    let hasPresentToken = false;
    const tokens: TokenEvaluation[] = info.rawTokens.map((tok, tIdx) => {
      const ct = info.canonTokens[tIdx];
      const avail = remainingBudget.get(ct) ?? 0;
      if (avail > 0) {
        remainingBudget.set(ct, avail - 1);
        hasPresentToken = true;
        return { token: tok, status: 'present' };
      }
      return { token: tok, status: 'absent' };
    });

    allTokenEvaluations.push(...tokens);
    return {
      lineNumber: info.lineNumber,
      text: info.text,
      status: hasPresentToken ? 'present' : 'absent',
      tokens,
      syntaxError: info.syntaxError,
    };
  });

  return {
    code: playerCode,
    lines: lineFeedbacks,
    tokenStatuses: allTokenEvaluations,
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
