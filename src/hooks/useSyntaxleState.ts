import { useCallback, useEffect, useState } from 'react';
import { getMsUntilNextUtcMidnight, getUtcDateKey } from '../engine/daily';
import { MAX_GUESSES } from '../engine/deduction';
import type {
  DailyProgress,
  GuessAttempt,
  Language,
  PlayerStats,
  PublicDailyPuzzle,
  TraceStep,
} from '../types/puzzle';

const STORAGE_KEY_STATS = 'syntaxle_daily_stats_v1';
const STORAGE_KEY_LANG = 'syntaxle_daily_lang_v1';
const STORAGE_KEY_CLIENT_ID = 'syntaxle_client_id_v1';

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

function getOrCreateClientId(): string {
  try {
    const existing = localStorage.getItem(STORAGE_KEY_CLIENT_ID);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `c_${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem(STORAGE_KEY_CLIENT_ID, generated);
    return generated;
  } catch {
    return 'browser-anon';
  }
}

export function useSyntaxleState() {
  const [now, setNow] = useState<Date>(() => new Date());
  const dateKey = getUtcDateKey(now);

  const [selectedLanguage, setSelectedLanguage] = useState<Language>(() => {
    const saved = safeReadStorage<Language>(STORAGE_KEY_LANG, 'python');
    return ['python', 'javascript', 'csharp', 'cpp'].includes(saved)
      ? saved
      : 'python';
  });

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
      dailyNumber: 1,
      puzzleId: '',
      language: selectedLanguage,
      guesses: [],
      lastCode: '',
      status: 'playing',
    };
  });

  const [puzzle, setPuzzle] = useState<PublicDailyPuzzle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [stats, setStats] = useState<PlayerStats>(() =>
    safeReadStorage<PlayerStats>(STORAGE_KEY_STATS, DEFAULT_STATS)
  );

  const activeLanguage: Language =
    dailyProgress.guesses.length > 0 ? dailyProgress.language : selectedLanguage;

  // Fetch public daily puzzle metadata from /api/daily
  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setApiError(null);

    fetch(`/api/daily?lang=${encodeURIComponent(activeLanguage)}`)
      .then(async (res) => {
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          throw new Error(errBody.error || `Failed to load daily puzzle (${res.status})`);
        }
        return (await res.json()) as PublicDailyPuzzle;
      })
      .then((data) => {
        if (cancelled) return;
        setPuzzle(data);
        setDailyProgress((prev) => ({
          ...prev,
          dailyNumber: data.puzzleNumber,
          puzzleId: data.id,
        }));
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setApiError(err instanceof Error ? err.message : 'Failed to load daily puzzle');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [dateKey, activeLanguage]);

  // Tick every second for UTC midnight rollover and countdown timer
  useEffect(() => {
    const id = window.setInterval(() => {
      const currentNow = new Date();
      setNow(currentNow);
      const nextKey = getUtcDateKey(currentNow);
      if (nextKey !== dailyProgress.dateKey) {
        const saved = safeReadStorage<DailyProgress | null>(
          dailyStorageKey(nextKey),
          null
        );
        setDailyProgress(
          saved && saved.dateKey === nextKey
            ? saved
            : {
                dateKey: nextKey,
                dailyNumber: dailyProgress.dailyNumber + 1,
                puzzleId: '',
                language: selectedLanguage,
                guesses: [],
                lastCode: '',
                status: 'playing',
              }
        );
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [dailyProgress.dailyNumber, dailyProgress.dateKey, selectedLanguage]);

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

  const changeLanguage = useCallback(
    (lang: Language) => {
      if (dailyProgress.guesses.length > 0) return;
      setSelectedLanguage(lang);
      setDailyProgress((prev) => ({ ...prev, language: lang }));
    },
    [dailyProgress.guesses.length]
  );

  const submitAttempt = useCallback(
    async (playerCode: string) => {
      if (
        dailyProgress.status !== 'playing' ||
        !playerCode.trim() ||
        isSubmitting ||
        !puzzle
      ) {
        return;
      }

      setIsSubmitting(true);
      setApiError(null);
      const attemptNumber = dailyProgress.guesses.length + 1;

      try {
        const res = await fetch('/api/guess', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            dateKey: puzzle.dateKey,
            language: activeLanguage,
            code: playerCode,
            attemptNumber,
            clientId: getOrCreateClientId(),
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `Submission failed (${res.status})`);
        }

        const evaluated: GuessAttempt = {
          code: playerCode,
          lines: data.lines,
          tokenStatuses: data.tokenStatuses,
          syntaxErrorCount: data.syntaxErrorCount,
          isCorrect: Boolean(data.isSolved),
        };

        const isSolved = Boolean(data.isSolved);
        const isGameOver = Boolean(data.isGameOver);
        const nextStatus = isSolved
          ? 'won'
          : isGameOver || attemptNumber >= MAX_GUESSES
            ? 'lost'
            : 'playing';

        setDailyProgress((prev) => {
          if (prev.status !== 'playing') return prev;
          const nextGuesses = [...prev.guesses, evaluated];

          if (nextStatus !== 'playing') {
            setStats((s) => {
              if (s.lastCompletedDate === prev.dateKey) return s;
              const nextStreak = isSolved ? s.currentStreak + 1 : 0;
              const nextDist = { ...s.guessDistribution };
              if (isSolved) {
                nextDist[nextGuesses.length] =
                  (nextDist[nextGuesses.length] ?? 0) + 1;
              }
              return {
                played: s.played + 1,
                won: s.won + (isSolved ? 1 : 0),
                currentStreak: nextStreak,
                maxStreak: Math.max(s.maxStreak, nextStreak),
                lastCompletedDate: prev.dateKey,
                guessDistribution: nextDist,
              };
            });
          }

          return {
            ...prev,
            dailyNumber: puzzle.puzzleNumber,
            puzzleId: puzzle.id,
            language: activeLanguage,
            guesses: nextGuesses,
            lastCode: playerCode,
            status: nextStatus,
            completedAt:
              nextStatus !== 'playing' ? new Date().toISOString() : undefined,
            referenceSolution: data.referenceSolution as string[] | undefined,
            executionTrace: data.executionTrace as TraceStep[] | undefined,
          };
        });
      } catch (err: unknown) {
        setApiError(
          err instanceof Error ? err.message : 'Failed to grade submission'
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      activeLanguage,
      dailyProgress.guesses.length,
      dailyProgress.status,
      isSubmitting,
      puzzle,
    ]
  );

  return {
    dateKey,
    dailyNumber: puzzle?.puzzleNumber ?? dailyProgress.dailyNumber,
    currentPuzzle: puzzle,
    dailyProgress,
    activeLanguage,
    isLanguageLocked: dailyProgress.guesses.length > 0,
    changeLanguage,
    stats,
    submitAttempt,
    isLoading,
    isSubmitting,
    apiError,
    msUntilNextMidnight: getMsUntilNextUtcMidnight(now),
  };
}
