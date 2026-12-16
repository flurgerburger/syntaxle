export type Language = 'python' | 'javascript' | 'cpp' | 'csharp';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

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
  literals: 'Literals & Expressions',
  delimiters: 'Delimiters & Punctuation',
};

export const LANGUAGE_META: Record<
  Language,
  { label: string; short: string; badgeClass: string; dotClass: string }
> = {
  python: {
    label: 'Python 3',
    short: 'PY',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    dotClass: 'bg-sky-400',
  },
  javascript: {
    label: 'JavaScript',
    short: 'JS',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    dotClass: 'bg-amber-400',
  },
  cpp: {
    label: 'C++20',
    short: 'C++',
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    dotClass: 'bg-indigo-400',
  },
  csharp: {
    label: 'C#',
    short: 'C#',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    dotClass: 'bg-emerald-400',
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

export interface Puzzle {
  id: string;
  number: number;
  title: string;
  difficulty: Difficulty;
  language: Language;
  runtime: string;
  goal: string;
  contextCode?: string; // Optional setup context shown above the puzzle
  expectedOutput: string;
  solutionTokens: string[];
  acceptedVariants?: string[][];
  formattedCode: string;
  wordBank: WordBankToken[];
  explanation: TraceStep[];
}

export type TileStatus = 'exact' | 'present' | 'absent';
export type BankTokenStatus = TileStatus | 'unused';

export interface EvaluatedSlot {
  token: string;
  status: TileStatus;
}

export interface GuessRow {
  tokens: string[];
  slots: EvaluatedSlot[];
  isCorrect: boolean;
}

export type RoundStatus = 'playing' | 'won' | 'lost';

export interface PuzzleProgress {
  puzzleId: string;
  guesses: GuessRow[];
  status: RoundStatus;
  completedAt?: string;
}

export interface PlayerStats {
  played: number;
  won: number;
  currentStreak: number;
  maxStreak: number;
  guessDistribution: Record<number, number>;
}
