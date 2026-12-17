import type { Puzzle } from '../types/puzzle';

/** Fixed launch epoch: 2026-12-17 00:00:00 UTC */
export const EPOCH_UTC_MS = Date.UTC(2026, 11, 17);
const MS_PER_DAY = 86_400_000;

export function getUtcDateKey(now = new Date()): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface DailyPuzzleInfo {
  dateKey: string;
  dailyNumber: number;
  puzzle: Puzzle;
}

export function getDailyPuzzleInfo(
  puzzles: Puzzle[],
  now = new Date()
): DailyPuzzleInfo {
  const todayUtcMs = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  const daysSinceEpoch = Math.max(
    0,
    Math.floor((todayUtcMs - EPOCH_UTC_MS) / MS_PER_DAY)
  );
  const dailyNumber = daysSinceEpoch + 1;
  const puzzle = puzzles[daysSinceEpoch % puzzles.length];

  return {
    dateKey: getUtcDateKey(now),
    dailyNumber,
    puzzle,
  };
}

export function getMsUntilNextUtcMidnight(now = new Date()): number {
  const nextMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1
  );
  return Math.max(0, nextMidnight - now.getTime());
}

export function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}
