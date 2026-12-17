import type { Puzzle } from '../types/puzzle';

/** Fixed launch epoch: 2026-12-17 00:00:00 UTC */
export const EPOCH_UTC_MS = Date.UTC(2026, 11, 17);
export const DAILY_SHUFFLE_SEED = 20261217;
const MS_PER_DAY = 86_400_000;

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministically shuffles the puzzle pool using a fixed seed and ensures
 * the rotation does not start with the trivial "Hello Variable" puzzle.
 */
export function shufflePuzzlesDeterministically(
  puzzles: Puzzle[],
  seed = DAILY_SHUFFLE_SEED
): Puzzle[] {
  const arr = [...puzzles];
  const rand = mulberry32(seed);

  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  if (arr.length > 1 && arr[0].id === 'hello-variable') {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }

  return arr;
}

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
  const ordered = shufflePuzzlesDeterministically(puzzles);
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
  const puzzle = ordered[daysSinceEpoch % ordered.length];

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
