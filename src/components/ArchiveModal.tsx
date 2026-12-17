import { useState } from 'react';
import { CheckCircle2, Circle, X, XCircle } from 'lucide-react';
import { MAX_GUESSES } from '../engine/deduction';
import { getProgressKey } from '../hooks/useSyntaxleState';
import {
  LANGUAGE_META,
  type Difficulty,
  type Language,
  type Puzzle,
  type PuzzleProgress,
} from '../types/puzzle';

interface ArchiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  puzzles: Puzzle[];
  selectedLanguage: Language;
  currentPuzzleId: string;
  progressByKey: Record<string, PuzzleProgress>;
  onSelectPuzzle: (puzzleId: string) => void;
}

export function ArchiveModal({
  isOpen,
  onClose,
  puzzles,
  selectedLanguage,
  currentPuzzleId,
  progressByKey,
  onSelectPuzzle,
}: ArchiveModalProps) {
  const [diffFilter, setDiffFilter] = useState<'all' | Difficulty>('all');

  if (!isOpen) return null;

  const filtered = puzzles.filter(
    (p) => diffFilter === 'all' || p.difficulty === diffFilter
  );
  const langMeta = LANGUAGE_META[selectedLanguage];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#27272F] bg-[#16161B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#27272F] px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-[#F4F4F6]">
              Puzzle Archive ({langMeta.label})
            </h2>
            <p className="text-xs text-[#9CA3AF]">
              All {puzzles.length} puzzles are playable in {langMeta.runtime}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#9CA3AF] transition hover:bg-[#27272F] hover:text-[#F4F4F6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Difficulty Filter */}
        <div className="flex items-center gap-2 border-b border-[#27272F] bg-[#0F0F12] px-5 py-3">
          <div className="flex items-center gap-1 rounded-lg border border-[#27272F] bg-[#0B0B0D] p-0.5 text-xs">
            {(['all', 'Easy', 'Medium', 'Hard'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDiffFilter(d)}
                className={`rounded-md px-2.5 py-1 font-medium transition ${
                  diffFilter === d
                    ? 'bg-[#E11D48] text-white'
                    : 'text-[#9CA3AF] hover:text-[#F4F4F6]'
                }`}
              >
                {d === 'all' ? 'All Tiers' : d}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {filtered.map((p) => {
            const prog = progressByKey[getProgressKey(p.id, selectedLanguage)];
            const isCurrent = p.id === currentPuzzleId;
            const variant = p.variants[selectedLanguage];

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onSelectPuzzle(p.id);
                  onClose();
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition ${
                  isCurrent
                    ? 'border-[#E11D48]/60 bg-[#E11D48]/10'
                    : 'border-[#27272F] bg-[#0F0F12] hover:border-[#3A3A46]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold text-[#9CA3AF]">
                    #{p.number}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[#F4F4F6]">
                        {p.title}
                      </span>
                      <span className="rounded border border-[#27272F] bg-[#16161B] px-1.5 py-0.5 text-[10px] font-medium text-[#9CA3AF]">
                        {p.difficulty}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-[#9CA3AF]">
                      {variant.solutionLines.length}{' '}
                      {variant.solutionLines.length === 1 ? 'line' : 'lines'} ·
                      Output: <code className="text-emerald-300">{p.expectedOutput}</code>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-xs">
                  {prog?.status === 'won' ? (
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      {prog.guesses.length}/{MAX_GUESSES}
                    </span>
                  ) : prog?.status === 'lost' ? (
                    <span className="inline-flex items-center gap-1 font-medium text-[#FB7185]">
                      <XCircle className="h-4 w-4" />
                      X/{MAX_GUESSES}
                    </span>
                  ) : prog && prog.guesses.length > 0 ? (
                    <span className="font-mono text-amber-300">
                      {prog.guesses.length}/{MAX_GUESSES}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#3A3A46]">
                      <Circle className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
