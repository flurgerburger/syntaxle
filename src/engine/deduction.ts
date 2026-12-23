import {
  LANGUAGE_META,
  type BankTokenStatus,
  type DailyProgress,
  type GuessAttempt,
  type Language,
  type LineStatus,
} from '../types/puzzle';

export const MAX_GUESSES = 6;

const STATUS_PRIORITY: Record<BankTokenStatus, number> = {
  unused: 0,
  absent: 1,
  present: 2,
  exact: 3,
};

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

function statusToEmoji(status: LineStatus): string {
  if (status === 'exact') return '🟩';
  if (status === 'partial') return '🟦';
  if (status === 'present') return '🟨';
  return '⬜';
}

export function generateShareText(
  dailyNumber: number,
  language: Language,
  progress: DailyProgress,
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

  const header = `Syntaxle #${dailyNumber} (${langLabel}) — ${score}`;
  const rows = progress.guesses.map((attempt) => {
    const nonEmpty = attempt.lines.filter((l) => l.text.trim().length > 0);
    return nonEmpty.map((l) => statusToEmoji(l.status)).join('');
  });

  return [header, ...rows].join('\n');
}
