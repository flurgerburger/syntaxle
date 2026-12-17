import { useCallback, useEffect, useState } from 'react';
import { PUZZLES } from '../data/puzzles';
import {
  getDailyPuzzleInfo,
  getMsUntilNextUtcMidnight,
  getUtcDateKey,
} from '../engine/daily';
import { evaluateCodeAttempt, MAX_GUESSES } from '../engine/deduction';
import type { DailyProgress, Language, PlayerStats } from '../types/puzzle';

const STORAGE_KEY_STATS = 'syntaxle_daily_stats_v1';
const STORAGE_KEY_LANG = 'syntaxle_daily_lang_v1';

function dailyStorageKey(dateKey: string): string {
  return `syntaxle-v2-${dateKey}`;
}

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

export function useSyntaxleState() {
  const [now, setNow] = useState<Date>(() => new Date());
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(() => {
    const saved = safeReadStorage<Language>(STORAGE_KEY_LANG, 'python');
    return ['python', 'javascript', 'csharp', 'cpp'].includes(saved)
      ? saved
      : 'python';
  });

  const dailyInfo = getDailyPuzzleInfo(PUZZLES, now);
  const { dateKey, dailyNumber, puzzle: currentPuzzle } = dailyInfo;

  const [dailyProgress, setDailyProgress] = useState<DailyProgress>(() => {
    const saved = safeReadStorage<DailyProgress | null>(
      dailyStorageKey(dateKey),
      null
    );
    if (saved && saved.dateKey === dateKey) {
      return saved;
    }
    return {
      dateKey,
      dailyNumber,
      puzzleId: currentPuzzle.id,
      language: selectedLanguage,
      guesses: [],
      lastCode: '',
      status: 'playing',
    };
  });

  const [stats, setStats] = useState<PlayerStats>(() =>
    safeReadStorage<PlayerStats>(STORAGE_KEY_STATS, DEFAULT_STATS)
  );

  // Tick every second for UTC midnight rollover and countdown timer
  useEffect(() => {
    const id = window.setInterval(() => {
      const currentNow = new Date();
      setNow(currentNow);
      const nextKey = getUtcDateKey(currentNow);
      if (nextKey !== dailyProgress.dateKey) {
        const nextInfo = getDailyPuzzleInfo(PUZZLES, currentNow);
        const saved = safeReadStorage<DailyProgress | null>(
          dailyStorageKey(nextInfo.dateKey),
          null
        );
        setDailyProgress(
          saved && saved.dateKey === nextInfo.dateKey
            ? saved
            : {
                dateKey: nextInfo.dateKey,
                dailyNumber: nextInfo.dailyNumber,
                puzzleId: nextInfo.puzzle.id,
                language: selectedLanguage,
                guesses: [],
                lastCode: '',
                status: 'playing',
              }
        );
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [dailyProgress.dateKey, selectedLanguage]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LANG, JSON.stringify(selectedLanguage));
    } catch {
      // ignore
    }
  }, [selectedLanguage]);

  useEffect(() => {
    try {
      localStorage.setItem(
        dailyStorageKey(dailyProgress.dateKey),
        JSON.stringify(dailyProgress)
      );
    } catch {
      // ignore
    }
  }, [dailyProgress]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STATS, JSON.stringify(stats));
    } catch {
      // ignore
    }
  }, [stats]);

  const activeLanguage: Language =
    dailyProgress.guesses.length > 0 ? dailyProgress.language : selectedLanguage;

  const changeLanguage = useCallback(
    (lang: Language) => {
      if (dailyProgress.guesses.length > 0) return;
      setSelectedLanguage(lang);
      setDailyProgress((prev) => ({ ...prev, language: lang }));
    },
    [dailyProgress.guesses.length]
  );

  const submitAttempt = useCallback(
    (playerCode: string) => {
      if (dailyProgress.status !== 'playing' || !playerCode.trim()) return;

      const evaluated = evaluateCodeAttempt(
        currentPuzzle,
        activeLanguage,
        playerCode
      );

      setDailyProgress((prev) => {
        if (prev.status !== 'playing') return prev;
        const nextGuesses = [...prev.guesses, evaluated];
        const won = evaluated.isCorrect;
        const lost = !won && nextGuesses.length >= MAX_GUESSES;
        const nextStatus = won ? 'won' : lost ? 'lost' : 'playing';

        if (nextStatus !== 'playing') {
          setStats((s) => {
            if (s.lastCompletedDate === prev.dateKey) return s;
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
              lastCompletedDate: prev.dateKey,
              guessDistribution: nextDist,
            };
          });
        }

        return {
          ...prev,
          language: activeLanguage,
          guesses: nextGuesses,
          lastCode: playerCode,
          status: nextStatus,
          completedAt:
            nextStatus !== 'playing' ? new Date().toISOString() : undefined,
        };
      });
    },
    [activeLanguage, currentPuzzle, dailyProgress.status]
  );

  return {
    dateKey,
    dailyNumber,
    currentPuzzle,
    dailyProgress,
    activeLanguage,
    isLanguageLocked: dailyProgress.guesses.length > 0,
    changeLanguage,
    stats,
    submitAttempt,
    msUntilNextMidnight: getMsUntilNextUtcMidnight(now),
  };
}
