import { canonicalizeTokens, normalizeSemanticTokens } from '../src/engine/alphaEquiv';
import { EPOCH_UTC_MS, getUtcDateKey } from '../src/engine/daily';
import { checkCodeSyntax } from '../src/engine/syntaxCheck';
import { tokenizeCodeInput } from '../src/engine/tokenizer';
import type {
  GuessAttempt,
  Language,
  LineFeedback,
  LineStatus,
  PublicDailyPuzzle,
  PuzzleTestCase,
  TokenEvaluation,
  TraceStep,
  WordBankToken,
} from '../src/types/puzzle';
import { getSql } from './db';

const VALID_LANGUAGES = new Set<Language>(['python', 'javascript', 'csharp', 'cpp']);
const MAX_GUESSES = 6;
const MAX_DAILY_REQUESTS = 18; // generous retry buffer, blocks brute-force loops

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((val, idx) => val === b[idx]);
}

function isSubsequence(sub: string[], seq: string[]): boolean {
  if (sub.length === 0) return true;
  let sIdx = 0;
  for (let i = 0; i < seq.length && sIdx < sub.length; i++) {
    if (seq[i] === sub[sIdx]) sIdx++;
  }
  return sIdx === sub.length;
}

export function normalizeTestCases(
  rawTestCases: unknown,
  fallbackContextCode: string | null | undefined,
  fallbackExpectedOutput: string
): PuzzleTestCase[] {
  if (Array.isArray(rawTestCases) && rawTestCases.length > 0) {
    const parsed = rawTestCases
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item, idx) => {
        const ctx =
          typeof item.contextCode === 'string'
            ? item.contextCode
            : typeof item.givenContext === 'string'
              ? item.givenContext
              : undefined;
        const out =
          typeof item.expectedOutput === 'string'
            ? item.expectedOutput
            : fallbackExpectedOutput;
        return {
          label: typeof item.label === 'string' && item.label.trim() ? item.label : `Case ${idx + 1}`,
          givenContext: ctx,
          expectedOutput: out,
          note: typeof item.note === 'string' && item.note.trim() ? item.note : undefined,
        };
      });
    if (parsed.length > 0) return parsed;
  }

  return [
    {
      label: 'Case 1',
      givenContext: fallbackContextCode ?? undefined,
      expectedOutput: fallbackExpectedOutput,
    },
  ];
}

export function gradeServerAttempt(params: {
  solutionLines: string[];
  requiredIdentifiers: string[];
  contextCode?: string | null;
  extraContextCodes?: string[];
  language: Language;
  playerCode: string;
}): GuessAttempt {
  const {
    solutionLines,
    requiredIdentifiers,
    contextCode,
    extraContextCodes = [],
    language,
    playerCode,
  } = params;

  const targetLineRawTokens = solutionLines.map((line) => tokenizeCodeInput(line));
  const targetAllRawTokens = targetLineRawTokens.flat();
  const targetCanonResult = canonicalizeTokens(
    targetAllRawTokens,
    language,
    requiredIdentifiers
  );

  const targetLinesCanon = targetLineRawTokens.map((lineToks) =>
    lineToks.map((t) => targetCanonResult.varToPlaceholder.get(t) ?? t)
  );
  const targetLineKeySet = new Set(
    targetLinesCanon.map((lt) => normalizeSemanticTokens(lt).join(' '))
  );

  const allContexts = [contextCode ?? '', ...extraContextCodes].filter(Boolean);
  const contextLineKeys = new Set(
    allContexts
      .flatMap((ctx) => ctx.split(/\r?\n/))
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
    requiredIdentifiers
  );

  const alphaMatch = arraysEqual(
    playerCanonResult.canonical,
    targetCanonResult.canonical
  );
  const semanticMatch = arraysEqual(
    normalizeSemanticTokens(playerCanonResult.canonical),
    normalizeSemanticTokens(targetCanonResult.canonical)
  );
  const isCorrect = syntaxErrorCount === 0 && (alphaMatch || semanticMatch);

  const remainingBudget = new Map<string, number>();
  for (const tok of targetCanonResult.canonical) {
    remainingBudget.set(tok, (remainingBudget.get(tok) ?? 0) + 1);
  }

  const lineInfos: {
    lineNumber: number;
    text: string;
    rawTokens: string[];
    canonTokens: string[];
    expectedLineCanon?: string[];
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
      expectedLineCanon,
      syntaxError,
      isBlank: false,
      isExact: lineExact,
      isRedundantContext,
    });
    logicalIdx++;
  });

  // Pass 1 for non-exact lines: claim exact positional matches first so they get green
  const positionalExactStatuses = lineInfos.map((info) => {
    if (info.isBlank || info.isExact || info.isRedundantContext) return [];
    const expected = info.expectedLineCanon;
    return info.rawTokens.map((_, tIdx) => {
      const ct = info.canonTokens[tIdx];
      if (expected && ct === expected[tIdx]) {
        const avail = remainingBudget.get(ct) ?? 0;
        if (avail > 0) {
          remainingBudget.set(ct, avail - 1);
          return 'exact' as const;
        }
      }
      return null;
    });
  });

  const allTokenEvaluations: TokenEvaluation[] = [];
  const lineFeedbacks: LineFeedback[] = lineInfos.map((info, lineIdx) => {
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

    const precomputed = positionalExactStatuses[lineIdx];
    let hasMatchedToken = false;
    const tokens: TokenEvaluation[] = info.rawTokens.map((tok, tIdx) => {
      if (precomputed[tIdx] === 'exact') {
        hasMatchedToken = true;
        return { token: tok, status: 'exact' };
      }
      const ct = info.canonTokens[tIdx];
      const avail = remainingBudget.get(ct) ?? 0;
      if (avail > 0) {
        remainingBudget.set(ct, avail - 1);
        hasMatchedToken = true;
        return { token: tok, status: 'present' };
      }
      return { token: tok, status: 'absent' };
    });

    const expected = info.expectedLineCanon;
    const hasPartialOrder =
      Boolean(expected) &&
      (isSubsequence(expected!, info.canonTokens) ||
        (info.canonTokens.length > 0 && isSubsequence(info.canonTokens, expected!)));

    const lineStatus: LineStatus = hasPartialOrder
      ? 'partial'
      : hasMatchedToken
        ? 'present'
        : 'absent';

    allTokenEvaluations.push(...tokens);
    return {
      lineNumber: info.lineNumber,
      text: info.text,
      status: lineStatus,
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

function getDailyMeta(now = new Date(), totalPuzzles = 36) {
  const todayUtcMs = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  const daysSinceEpoch = Math.max(
    0,
    Math.floor((todayUtcMs - EPOCH_UTC_MS) / 86_400_000)
  );
  return {
    dateKey: getUtcDateKey(now),
    dailyNumber: daysSinceEpoch + 1,
    rotationOrder: daysSinceEpoch % totalPuzzles,
  };
}

export async function handleGetDaily(
  langParam: string | null,
  now = new Date(),
  databaseUrl?: string
): Promise<{ status: number; body: PublicDailyPuzzle | { error: string } }> {
  const language: Language = VALID_LANGUAGES.has(langParam as Language)
    ? (langParam as Language)
    : 'python';

  const sql = getSql(databaseUrl);
  const countRows = await sql.query(
    'SELECT COUNT(*)::int AS total FROM syntaxle_puzzles'
  );
  const total = Number(countRows[0]?.total ?? 0);
  if (total === 0) {
    return { status: 500, body: { error: 'No puzzles seeded in database' } };
  }

  const { dateKey, dailyNumber, rotationOrder } = getDailyMeta(now, total);

  const rows = await sql.query(
    `SELECT
       p.id,
       p.title,
       p.goal,
       p.expected_output,
       p.constraint_text,
       v.context_code,
       v.api_note,
       v.expected_line_count,
       v.hint_bank,
       COALESCE(to_jsonb(v)->'test_cases', '[]'::jsonb) AS test_cases
     FROM syntaxle_puzzles p
     JOIN syntaxle_puzzle_variants v ON v.puzzle_id = p.id
     WHERE p.rotation_order = $1 AND v.language = $2
     LIMIT 1`,
    [rotationOrder, language]
  );

  if (rows.length === 0) {
    return { status: 404, body: { error: 'Daily puzzle variant not found' } };
  }

  const row = rows[0];
  const expectedOutput = row.expected_output as string;
  const givenContext = (row.context_code as string | null) ?? undefined;
  const testCases = normalizeTestCases(row.test_cases, givenContext, expectedOutput);
  // Strictly public payload — no solutionLines, solutionTokens, requiredIdentifiers, or executionTrace
  return {
    status: 200,
    body: {
      id: row.id as string,
      puzzleNumber: dailyNumber,
      dateKey,
      language,
      title: row.title as string,
      goal: row.goal as string,
      expectedOutput,
      constraint: (row.constraint_text as string | null) ?? undefined,
      givenContext,
      apiConvention: (row.api_note as string | null) ?? undefined,
      expectedLineCount: Number(row.expected_line_count),
      hintBank: row.hint_bank as WordBankToken[],
      testCases,
    },
  };
}

export interface GuessRequestBody {
  dateKey?: string;
  language?: string;
  code?: string;
  attemptNumber?: number;
  clientId?: string;
}

export interface GuessResponseBody {
  lines: LineFeedback[];
  tokenStatuses: TokenEvaluation[];
  syntaxErrorCount: number;
  isSolved: boolean;
  isGameOver: boolean;
  referenceSolution?: string[];
  executionTrace?: TraceStep[];
}

export async function handlePostGuess(
  reqBody: GuessRequestBody,
  clientIp: string,
  now = new Date(),
  databaseUrl?: string
): Promise<{ status: number; body: GuessResponseBody | { error: string } }> {
  const { dateKey, language, code, attemptNumber, clientId } = reqBody;

  if (!VALID_LANGUAGES.has(language as Language)) {
    return { status: 400, body: { error: 'Invalid language' } };
  }
  const lang = language as Language;

  if (typeof code !== 'string' || !code.trim() || code.length > 4000) {
    return { status: 400, body: { error: 'Invalid code submission' } };
  }

  if (
    typeof attemptNumber !== 'number' ||
    !Number.isInteger(attemptNumber) ||
    attemptNumber < 1 ||
    attemptNumber > MAX_GUESSES
  ) {
    return { status: 400, body: { error: 'Invalid attemptNumber (must be 1..6)' } };
  }

  const sql = getSql(databaseUrl);
  const countRows = await sql.query(
    'SELECT COUNT(*)::int AS total FROM syntaxle_puzzles'
  );
  const total = Number(countRows[0]?.total ?? 0);
  if (total === 0) {
    return { status: 500, body: { error: 'No puzzles seeded in database' } };
  }

  const todayMeta = getDailyMeta(now, total);
  if (dateKey !== todayMeta.dateKey) {
    return {
      status: 400,
      body: { error: 'Submission dateKey does not match current UTC date' },
    };
  }

  // Lightweight Neon-backed rate limiting per client + UTC date
  const safeClient = (clientId || clientIp || 'anon').slice(0, 64);
  const rateKey = `${safeClient}:${todayMeta.dateKey}`;
  const rateRows = await sql.query(
    `INSERT INTO syntaxle_rate_limits (rate_key, attempt_count, last_attempt_at)
     VALUES ($1, 1, NOW())
     ON CONFLICT (rate_key) DO UPDATE SET
       attempt_count = syntaxle_rate_limits.attempt_count + 1,
       last_attempt_at = NOW()
     RETURNING attempt_count`,
    [rateKey]
  );
  const attemptCount = Number(rateRows[0]?.attempt_count ?? 1);
  if (attemptCount > MAX_DAILY_REQUESTS) {
    return {
      status: 429,
      body: { error: 'Daily rate limit exceeded. Try again tomorrow UTC.' },
    };
  }

  const rows = await sql.query(
    `SELECT
       p.required_identifiers,
       v.context_code,
       v.solution_lines,
       v.explanation,
       COALESCE(to_jsonb(v)->'test_cases', '[]'::jsonb) AS test_cases
     FROM syntaxle_puzzles p
     JOIN syntaxle_puzzle_variants v ON v.puzzle_id = p.id
     WHERE p.rotation_order = $1 AND v.language = $2
     LIMIT 1`,
    [todayMeta.rotationOrder, lang]
  );

  if (rows.length === 0) {
    return { status: 404, body: { error: 'Puzzle variant not found' } };
  }

  const row = rows[0];
  const solutionLines = row.solution_lines as string[];
  const requiredIdentifiers = (row.required_identifiers as string[]) ?? [];
  const contextCode = (row.context_code as string | null) ?? undefined;
  const extraContextCodes = normalizeTestCases(row.test_cases, contextCode, '')
    .map((tc) => tc.givenContext)
    .filter((ctx): ctx is string => Boolean(ctx));
  const explanation = row.explanation as TraceStep[];

  const attempt = gradeServerAttempt({
    solutionLines,
    requiredIdentifiers,
    contextCode,
    extraContextCodes,
    language: lang,
    playerCode: code,
  });

  const isSolved = attempt.isCorrect;
  const isGameOver = isSolved || attemptNumber >= MAX_GUESSES;

  const response: GuessResponseBody = {
    lines: attempt.lines,
    tokenStatuses: attempt.tokenStatuses,
    syntaxErrorCount: attempt.syntaxErrorCount,
    isSolved,
    isGameOver,
  };

  // Only reveal referenceSolution and executionTrace once solved or out of attempts
  if (isGameOver) {
    response.referenceSolution = solutionLines;
    response.executionTrace = explanation;
  }

  return { status: 200, body: response };
}
