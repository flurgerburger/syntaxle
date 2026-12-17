import { useCallback, useEffect, useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import { CodeEditorBoard } from './components/CodeEditorBoard';
import { CompletionCard } from './components/CompletionCard';
import { HelpModal, StatsModal } from './components/StatsAndRulesModal';
import { TargetBanner } from './components/TargetBanner';
import { TopBar } from './components/TopBar';
import { WordBank } from './components/WordBank';
import { computeWordBankStatuses } from './engine/deduction';
import { appendTokenToCode } from './engine/tokenizer';
import { useSyntaxleState } from './hooks/useSyntaxleState';
import { LANGUAGE_META, type Language } from './types/puzzle';

export function App() {
  const {
    dateKey,
    dailyNumber,
    currentPuzzle,
    dailyProgress,
    activeLanguage,
    isLanguageLocked,
    changeLanguage,
    stats,
    submitAttempt,
    isLoading,
    isSubmitting,
    apiError,
    msUntilNextMidnight,
  } = useSyntaxleState();

  const activeKey = `${dateKey}:${activeLanguage}`;
  const [draftsByKey, setDraftsByKey] = useState<Record<string, string>>({});
  const code = draftsByKey[activeKey] ?? dailyProgress.lastCode ?? '';
  const setCode = useCallback(
    (updater: string | ((prev: string) => string)) => {
      setDraftsByKey((prev) => {
        const current = prev[activeKey] ?? dailyProgress.lastCode ?? '';
        const nextVal =
          typeof updater === 'function' ? updater(current) : updater;
        return { ...prev, [activeKey]: nextVal };
      });
    },
    [activeKey, dailyProgress.lastCode]
  );

  const [statsOpen, setStatsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const tokenStatuses = useMemo(
    () => computeWordBankStatuses(dailyProgress.guesses),
    [dailyProgress.guesses]
  );

  const handleInsertToken = useCallback(
    (token: string) => {
      if (dailyProgress.status !== 'playing') return;
      setCode((prev) => appendTokenToCode(prev, token));
    },
    [dailyProgress.status, setCode]
  );

  const handleSubmit = useCallback(() => {
    if (dailyProgress.status !== 'playing' || !code.trim() || isSubmitting) return;
    void submitAttempt(code);
  }, [code, dailyProgress.status, isSubmitting, submitAttempt]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setStatsOpen(false);
        setHelpOpen(false);
        return;
      }

      const tag = (e.target as HTMLElement | null)?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';
      if (isTyping || statsOpen || helpOpen) return;

      if (e.key === '?') {
        e.preventDefault();
        setHelpOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [helpOpen, statsOpen]);

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4F6]">
      <TopBar
        dailyNumber={dailyNumber}
        dateKey={dateKey}
        onOpenStats={() => setStatsOpen(true)}
        onOpenHelp={() => setHelpOpen(true)}
      />

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-6">
        {/* Title + Persistent Language Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-lg font-bold tracking-tight text-[#F4F4F6]">
            #{dailyNumber} · {currentPuzzle ? currentPuzzle.title : 'Loading…'}
          </h1>

          <div className="flex items-center gap-2">
            {isLanguageLocked && (
              <span
                title="Language is locked once today's round has started"
                className="inline-flex items-center gap-1 text-[11px] text-[#9CA3AF]"
              >
                <Lock className="h-3 w-3" />
              </span>
            )}
            <div className="flex rounded-lg border border-[#27272F] bg-[#16161B] p-0.5 text-xs">
              {(['python', 'javascript', 'csharp', 'cpp'] as const).map(
                (lang: Language) => (
                  <button
                    key={lang}
                    type="button"
                    disabled={isLanguageLocked && activeLanguage !== lang}
                    onClick={() => changeLanguage(lang)}
                    className={`rounded-md px-2.5 py-1 font-medium transition ${
                      activeLanguage === lang
                        ? 'bg-[#E11D48] text-white'
                        : isLanguageLocked
                          ? 'cursor-not-allowed text-[#3A3A46]'
                          : 'text-[#9CA3AF] hover:text-[#F4F4F6]'
                    }`}
                  >
                    {LANGUAGE_META[lang].label}
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        {apiError && (
          <div className="rounded-xl border border-[#E11D48]/50 bg-[#E11D48]/10 px-4 py-3 text-xs text-rose-200">
            {apiError}
          </div>
        )}

        {isLoading && !currentPuzzle ? (
          <div className="rounded-xl border border-[#27272F] bg-[#16161B] p-8 text-center text-xs text-[#9CA3AF]">
            Loading today’s Syntaxle puzzle…
          </div>
        ) : (
          currentPuzzle && (
            <>
              <TargetBanner key={`banner-${activeKey}`} puzzle={currentPuzzle} />

              <CodeEditorBoard
                key={`editor-${activeKey}`}
                puzzleId={currentPuzzle.id}
                language={activeLanguage}
                code={code}
                guesses={dailyProgress.guesses}
                status={dailyProgress.status}
                isSubmitting={isSubmitting}
                onChangeCode={setCode}
                onClear={() => setCode('')}
                onSubmit={handleSubmit}
              />

              {dailyProgress.status === 'playing' && (
                <WordBank
                  key={`bank-${activeKey}`}
                  hintBank={currentPuzzle.hintBank}
                  tokenStatuses={tokenStatuses}
                  onInsertToken={handleInsertToken}
                />
              )}

              <CompletionCard
                key={`complete-${activeKey}`}
                dailyNumber={dailyNumber}
                puzzle={currentPuzzle}
                language={activeLanguage}
                progress={dailyProgress}
                msUntilNextMidnight={msUntilNextMidnight}
              />
            </>
          )
        )}
      </main>

      <StatsModal
        isOpen={statsOpen}
        onClose={() => setStatsOpen(false)}
        stats={stats}
      />

      <HelpModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}

export default App;
