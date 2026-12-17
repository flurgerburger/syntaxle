import { useCallback, useEffect, useState } from 'react';
import { PUZZLES } from '../data/puzzles';
import { evaluateCodeAttempt, MAX_GUESSES } from '../engine/deduction';
import type {
  Language,
  PlayerStats,
  Puzzle,
  PuzzleProgress,
} from '../types/puzzle';

const STORAGE_KEY_PROGRESS = 'syntaxle_ml_progress_v1';
const STORAGE_KEY_STATS = 'syntaxle_ml_stats_v1';
const STORAGE_KEY_CURRENT = 'syntaxle_ml_current_v1';
const STORAGE_KEY_LANG = 'syntaxle_ml_lang_v1';

const DEFAULT_STATS: PlayerStats = {
  played: 0,
  won: 0,
  currentStreak: 0,
  maxStreak: 0,
  guessDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
};

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getProgressKey(puzzleId: string, language: Language): string {
  return `${puzzleId}:${language}`;
}

export function useSyntaxleState() {
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(() => {
    const saved = safeReadStorage<Language>(STORAGE_KEY_LANG, 'python');
    return ['python', 'javascript', 'csharp', 'cpp'].includes(saved)
      ? saved
      : 'python';
  });

  const [currentPuzzleId, setCurrentPuzzleId] = useState<string>(() => {
    const saved = safeReadStorage<string>(STORAGE_KEY_CURRENT, PUZZLES[0].id);
    return PUZZLES.some((p) => p.id === saved) ? saved : PUZZLES[0].id;
  });

  const [progressByKey, setProgressByKey] = useState<Record<string, PuzzleProgress>>(
    () => safeReadStorage<Record<string, PuzzleProgress>>(STORAGE_KEY_PROGRESS, {})
  );

  const [stats, setStats] = useState<PlayerStats>(() =>
    safeReadStorage<PlayerStats>(STORAGE_KEY_STATS, DEFAULT_STATS)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LANG, JSON.stringify(selectedLanguage));
    } catch {
      // ignore
    }
  }, [selectedLanguage]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CURRENT, JSON.stringify(currentPuzzleId));
    } catch {
      // ignore
    }
  }, [currentPuzzleId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(progressByKey));
    } catch {
      // ignore
    }
  }, [progressByKey]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STATS, JSON.stringify(stats));
    } catch {
      // ignore
    }
  }, [stats]);

  const currentPuzzle: Puzzle =
    PUZZLES.find((p) => p.id === currentPuzzleId) ?? PUZZLES[0];

  const progressKey = getProgressKey(currentPuzzle.id, selectedLanguage);
  const currentProgress: PuzzleProgress = progressByKey[progressKey] ?? {
    key: progressKey,
    guesses: [],
    lastCode: '',
    status: 'playing',
  };

  const submitAttempt = useCallback(
    (playerCode: string) => {
      if (currentProgress.status !== 'playing') return;
      if (!playerCode.trim()) return;

      const evaluated = evaluateCodeAttempt(
        currentPuzzle,
        selectedLanguage,
        playerCode
      );

      setProgressByKey((prev) => {
        const existing = prev[progressKey] ?? {
          key: progressKey,
          guesses: [],
          lastCode: '',
          status: 'playing' as const,
        };
        if (existing.status !== 'playing') return prev;

        const nextGuesses = [...existing.guesses, evaluated];
        const won = evaluated.isCorrect;
        const lost = !won && nextGuesses.length >= MAX_GUESSES;
        const nextStatus = won ? 'won' : lost ? 'lost' : 'playing';

        if (nextStatus !== 'playing') {
          setStats((s) => {
            const nextStreak = won ? s.currentStreak + 1 : 0;
            const nextDist = { ...s.guessDistribution };
            if (won) {
              nextDist[nextGuesses.length] =
                (nextDist[nextGuesses.length] ?? 0) + 1;
            }
            return {
              played: s.played + 1,
              won: s.won + (won ? 1 : 0),
              currentStreak: nextStreak,
              maxStreak: Math.max(s.maxStreak, nextStreak),
              guessDistribution: nextDist,
            };
          });
        }

        return {
          ...prev,
          [progressKey]: {
            key: progressKey,
            guesses: nextGuesses,
            lastCode: playerCode,
            status: nextStatus,
            completedAt:
              nextStatus !== 'playing' ? new Date().toISOString() : undefined,
          },
        };
      });
    },
    [currentProgress.status, currentPuzzle, progressKey, selectedLanguage]
  );

  const resetPuzzle = useCallback((puzzleId: string, lang: Language) => {
    const key = getProgressKey(puzzleId, lang);
    setProgressByKey((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const selectPuzzle = useCallback((puzzleId: string) => {
    if (PUZZLES.some((p) => p.id === puzzleId)) {
      setCurrentPuzzleId(puzzleId);
    }
  }, []);

  const currentIndex = PUZZLES.findIndex((p) => p.id === currentPuzzle.id);
  const goToPrev = useCallback(() => {
    const prevIdx = (currentIndex - 1 + PUZZLES.length) % PUZZLES.length;
    setCurrentPuzzleId(PUZZLES[prevIdx].id);
  }, [currentIndex]);

  const goToNext = useCallback(() => {
    const nextIdx = (currentIndex + 1) % PUZZLES.length;
    setCurrentPuzzleId(PUZZLES[nextIdx].id);
  }, [currentIndex]);

  return {
    puzzles: PUZZLES,
    selectedLanguage,
    setSelectedLanguage,
    currentPuzzle,
    currentProgress,
    progressByKey,
    stats,
    submitAttempt,
    resetPuzzle,
    selectPuzzle,
    goToPrev,
    goToNext,
  };
}
