export type Language = 'python' | 'javascript' | 'cpp' | 'csharp';

export type TokenCategory =
  | 'keywords'
  | 'identifiers'
  | 'operators'
  | 'literals'
  | 'delimiters';

export const TOKEN_CATEGORY_LABELS: Record<TokenCategory, string> = {
  keywords: 'Keywords & Built-ins',
  identifiers: 'Variables & Identifiers',
  operators: 'Operators',
  literals: 'Literals & Values',
  delimiters: 'Delimiters & Punctuation',
};

export const LANGUAGE_META: Record<
  Language,
  { label: string; short: string; runtime: string; badgeClass: string; dotClass: string }
> = {
  python: {
    label: 'Python',
    short: 'PY',
    runtime: 'Python 3.12',
    badgeClass: 'bg-[#E11D48]/15 text-rose-300 border-[#E11D48]/35',
    dotClass: 'bg-[#E11D48]',
  },
  javascript: {
    label: 'JavaScript',
    short: 'JS',
    runtime: 'ES2022+',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    dotClass: 'bg-amber-400',
  },
  csharp: {
    label: 'C#',
    short: 'C#',
    runtime: 'C# 12 / .NET 8',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    dotClass: 'bg-emerald-400',
  },
  cpp: {
    label: 'C++',
    short: 'C++',
    runtime: 'C++20',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    dotClass: 'bg-sky-400',
  },
};

export interface WordBankToken {
  text: string;
  category: TokenCategory;
}

export interface TraceStep {
  step: number;
  detail: string;
}

export interface PuzzleTestCase {
  label?: string;
  givenContext?: string;
  expectedOutput: string;
  note?: string;
}

export interface PublicDailyPuzzle {
  id: string;
  puzzleNumber: number;
  dateKey: string;
  language: Language;
  title: string;
  goal: string;
  expectedOutput: string;
  constraint?: string;
  givenContext?: string;
  apiConvention?: string;
  expectedLineCount: number;
  hintBank: WordBankToken[];
  testCases?: PuzzleTestCase[];
}

export type TileStatus = 'exact' | 'present' | 'absent';
export type LineStatus = TileStatus | 'partial';
export type BankTokenStatus = TileStatus | 'unused';

export interface TokenEvaluation {
  token: string;
  status: TileStatus;
}

export interface LineFeedback {
  lineNumber: number; // 1-indexed in player's editor
  text: string;
  status: LineStatus;
  tokens: TokenEvaluation[];
  syntaxError?: string;
  note?: string;
}

export interface GuessAttempt {
  code: string;
  lines: LineFeedback[];
  tokenStatuses: TokenEvaluation[];
  syntaxErrorCount: number;
  isCorrect: boolean;
}

export type RoundStatus = 'playing' | 'won' | 'lost';

export interface DailyProgress {
  dateKey: string; // YYYY-MM-DD (UTC)
  dailyNumber: number;
  puzzleId: string;
  language: Language;
  guesses: GuessAttempt[];
  lastCode: string;
  status: RoundStatus;
  completedAt?: string;
  referenceSolution?: string[];
  executionTrace?: TraceStep[];
}

export interface PlayerStats {
  played: number;
  won: number;
  currentStreak: number;
  maxStreak: number;
  lastCompletedDate?: string;
  guessDistribution: Record<number, number>;
}
