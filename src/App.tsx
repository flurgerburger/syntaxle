import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArchiveModal } from './components/ArchiveModal';
import { CodeEditorBoard } from './components/CodeEditorBoard';
import { CompletionCard } from './components/CompletionCard';
import { HelpModal, StatsModal } from './components/StatsAndRulesModal';
import { TargetBanner } from './components/TargetBanner';
import { TopBar } from './components/TopBar';
import { WordBank } from './components/WordBank';
import { buildHintBank } from './data/languageHints';
import { computeWordBankStatuses } from './engine/deduction';
import { appendTokenToCode } from './engine/tokenizer';
import { useSyntaxleState } from './hooks/useSyntaxleState';
import {
  LANGUAGE_META,
  type Difficulty,
  type Language,
} from './types/puzzle';

export function App() {
  const {
    puzzles,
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
  } = useSyntaxleState();

  const activeKey = `${currentPuzzle.id}:${selectedLanguage}`;
  const [draftsByKey, setDraftsByKey] = useState<Record<string, string>>({});
  const code = draftsByKey[activeKey] ?? currentProgress.lastCode ?? '';
  const setCode = useCallback(
    (updater: string | ((prev: string) => string)) => {
      setDraftsByKey((prev) => {
        const current = prev[activeKey] ?? currentProgress.lastCode ?? '';
        const nextVal =
          typeof updater === 'function' ? updater(current) : updater;
        return { ...prev, [activeKey]: nextVal };
      });
    },
    [activeKey, currentProgress.lastCode]
  );

  const [archiveOpen, setArchiveOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const hintBank = useMemo(
    () => buildHintBank(currentPuzzle, selectedLanguage),
    [currentPuzzle, selectedLanguage]
  );

  const tokenStatuses = useMemo(
    () => computeWordBankStatuses(currentProgress.guesses),
    [currentProgress.guesses]
  );

  const handleInsertToken = useCallback(
    (token: string) => {
      if (currentProgress.status !== 'playing') return;
      setCode((prev) => appendTokenToCode(prev, token));
    },
    [currentProgress.status]
  );

  const handleSubmit = useCallback(() => {
    if (currentProgress.status !== 'playing' || !code.trim()) return;
    submitAttempt(code);
  }, [code, currentProgress.status, submitAttempt]);

  // Global keyboard shortcuts (when not typing in textarea)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setArchiveOpen(false);
        setStatsOpen(false);
        setHelpOpen(false);
        return;
      }

      const tag = (e.target as HTMLElement | null)?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';
      if (isTyping || archiveOpen || statsOpen || helpOpen) return;

      if (e.key === '?') {
        e.preventDefault();
        setHelpOpen(true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [archiveOpen, goToNext, goToPrev, helpOpen, statsOpen]);

  const jumpToDifficulty = (diff: Difficulty) => {
    if (currentPuzzle.difficulty === diff) return;
    const match = puzzles.find((p) => p.difficulty === diff);
    if (match) selectPuzzle(match.id);
  };

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4F6]">
      <TopBar
        puzzle={currentPuzzle}
        onPrev={goToPrev}
        onNext={goToNext}
        onOpenArchive={() => setArchiveOpen(true)}
        onOpenStats={() => setStatsOpen(true)}
        onOpenHelp={() => setHelpOpen(true)}
        onReset={() => {
          resetPuzzle(currentPuzzle.id, selectedLanguage);
          setCode('');
        }}
        canReset={currentProgress.guesses.length > 0}
      />

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-6">
        {/* Title + Difficulty & Persistent Language Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-lg font-bold tracking-tight text-[#F4F4F6]">
            #{currentPuzzle.number} · {currentPuzzle.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2">
            {/* Difficulty Switcher */}
            <div className="flex rounded-lg border border-[#27272F] bg-[#16161B] p-0.5 text-xs">
              {(['Easy', 'Medium', 'Hard'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => jumpToDifficulty(diff)}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    currentPuzzle.difficulty === diff
                      ? 'bg-[#E11D48] text-white'
                      : 'text-[#9CA3AF] hover:text-[#F4F4F6]'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>

            {/* Persistent Language Selector */}
            <div className="flex rounded-lg border border-[#27272F] bg-[#16161B] p-0.5 text-xs">
              {(['python', 'javascript', 'csharp', 'cpp'] as const).map(
                (lang: Language) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setSelectedLanguage(lang)}
                    className={`rounded-md px-2.5 py-1 font-medium transition ${
                      selectedLanguage === lang
                        ? 'bg-[#E11D48] text-white'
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

        {/* Target Output / Objective Banner */}
        <TargetBanner
          key={`banner-${activeKey}`}
          puzzle={currentPuzzle}
          language={selectedLanguage}
        />

        {/* Numbered Multi-Line Code Editor */}
        <CodeEditorBoard
          key={`editor-${activeKey}`}
          puzzleId={currentPuzzle.id}
          language={selectedLanguage}
          code={code}
          guesses={currentProgress.guesses}
          status={currentProgress.status}
          onChangeCode={setCode}
          onClear={() => setCode('')}
          onSubmit={handleSubmit}
        />

        {/* Language Hint Bank (while playing) */}
        {currentProgress.status === 'playing' && (
          <WordBank
            key={`bank-${activeKey}`}
            hintBank={hintBank}
            tokenStatuses={tokenStatuses}
            onInsertToken={handleInsertToken}
          />
        )}

        {/* Post-Round Reveal Card */}
        <CompletionCard
          key={`complete-${activeKey}`}
          puzzle={currentPuzzle}
          language={selectedLanguage}
          progress={currentProgress}
          onNextPuzzle={goToNext}
        />
      </main>

      <ArchiveModal
        isOpen={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        puzzles={puzzles}
        selectedLanguage={selectedLanguage}
        currentPuzzleId={currentPuzzle.id}
        progressByKey={progressByKey}
        onSelectPuzzle={selectPuzzle}
      />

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
