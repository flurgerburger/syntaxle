import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArchiveModal } from './components/ArchiveModal';
import { CompletionCard } from './components/CompletionCard';
import { GuessBoard } from './components/GuessBoard';
import { HelpModal, StatsModal } from './components/StatsAndRulesModal';
import { TargetBanner } from './components/TargetBanner';
import { TopBar } from './components/TopBar';
import { WordBank } from './components/WordBank';
import { buildHintBank } from './data/languageHints';
import { computeWordBankStatuses } from './engine/deduction';
import { appendTokenToCode, tokenizeCodeInput } from './engine/tokenizer';
import { useSyntaxleState } from './hooks/useSyntaxleState';
import {
  LANGUAGE_META,
  type Difficulty,
  type Language,
} from './types/puzzle';

export function App() {
  const {
    puzzles,
    currentPuzzle,
    currentProgress,
    progressById,
    stats,
    submitGuess,
    resetPuzzle,
    selectPuzzle,
    goToPrev,
    goToNext,
  } = useSyntaxleState();

  const slotCount = currentPuzzle.solutionTokens.length;
  const [typedCode, setTypedCode] = useState('');
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  // Reset typed code when switching puzzles
  useEffect(() => {
    setTypedCode('');
  }, [currentPuzzle.id]);

  const typedTokens = useMemo(
    () => tokenizeCodeInput(typedCode),
    [typedCode]
  );

  const hintBank = useMemo(
    () => buildHintBank(currentPuzzle),
    [currentPuzzle]
  );

  const tokenStatuses = useMemo(
    () => computeWordBankStatuses(currentProgress.guesses),
    [currentProgress.guesses]
  );

  const handleInsertToken = useCallback(
    (token: string) => {
      if (currentProgress.status !== 'playing') return;
      setTypedCode((prev) => appendTokenToCode(prev, token));
    },
    [currentProgress.status]
  );

  const handleRemoveTokenAt = useCallback(
    (index: number) => {
      const next = [...typedTokens];
      next.splice(index, 1);
      // Reconstruct clean spacing from remaining tokens
      let rebuilt = '';
      for (const tok of next) {
        rebuilt = appendTokenToCode(rebuilt, tok);
      }
      setTypedCode(rebuilt);
    },
    [typedTokens]
  );

  const handleSubmit = useCallback(() => {
    if (
      currentProgress.status !== 'playing' ||
      typedTokens.length !== slotCount
    ) {
      return;
    }
    submitGuess(typedTokens);
    setTypedCode('');
  }, [currentProgress.status, slotCount, submitGuess, typedTokens]);

  // Global keyboard shortcuts (when not typing in the code input)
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
    const match =
      puzzles.find(
        (p) => p.difficulty === diff && p.language === currentPuzzle.language
      ) ?? puzzles.find((p) => p.difficulty === diff);
    if (match) selectPuzzle(match.id);
  };

  const jumpToLanguage = (lang: Language) => {
    if (currentPuzzle.language === lang) return;
    const match =
      puzzles.find(
        (p) => p.language === lang && p.difficulty === currentPuzzle.difficulty
      ) ?? puzzles.find((p) => p.language === lang);
    if (match) selectPuzzle(match.id);
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100">
      <TopBar
        puzzle={currentPuzzle}
        onPrev={goToPrev}
        onNext={goToNext}
        onOpenArchive={() => setArchiveOpen(true)}
        onOpenStats={() => setStatsOpen(true)}
        onOpenHelp={() => setHelpOpen(true)}
        onReset={() => {
          resetPuzzle(currentPuzzle.id);
          setTypedCode('');
        }}
        canReset={currentProgress.guesses.length > 0}
      />

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-6">
        {/* Title + Difficulty & Language Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-lg font-bold tracking-tight text-slate-100">
            #{currentPuzzle.number} · {currentPuzzle.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2">
            {/* Difficulty Switcher */}
            <div className="flex rounded-lg border border-slate-800 bg-[#111827] p-0.5 text-xs">
              {(['Easy', 'Medium', 'Hard'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => jumpToDifficulty(diff)}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    currentPuzzle.difficulty === diff
                      ? 'bg-slate-800 text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>

            {/* Language Quick Pills */}
            <div className="flex rounded-lg border border-slate-800 bg-[#111827] p-0.5 text-xs">
              {(['python', 'javascript', 'csharp', 'cpp'] as const).map(
                (lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => jumpToLanguage(lang)}
                    className={`rounded-md px-2 py-1 font-mono font-medium transition ${
                      currentPuzzle.language === lang
                        ? 'bg-slate-800 text-slate-100'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {LANGUAGE_META[lang].short}
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        {/* Target Output / Objective Banner */}
        <TargetBanner puzzle={currentPuzzle} />

        {/* Type-First Guess Board */}
        <GuessBoard
          puzzleId={currentPuzzle.id}
          slotCount={slotCount}
          guesses={currentProgress.guesses}
          typedCode={typedCode}
          typedTokens={typedTokens}
          status={currentProgress.status}
          onChangeTypedCode={setTypedCode}
          onRemoveTokenAt={handleRemoveTokenAt}
          onClear={() => setTypedCode('')}
          onSubmit={handleSubmit}
        />

        {/* Language Hint Bank (while playing) */}
        {currentProgress.status === 'playing' && (
          <WordBank
            hintBank={hintBank}
            tokenStatuses={tokenStatuses}
            onInsertToken={handleInsertToken}
          />
        )}

        {/* Post-Round Reveal Card */}
        <CompletionCard
          puzzle={currentPuzzle}
          progress={currentProgress}
          onNextPuzzle={goToNext}
        />
      </main>

      <ArchiveModal
        isOpen={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        puzzles={puzzles}
        currentPuzzleId={currentPuzzle.id}
        progressById={progressById}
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
