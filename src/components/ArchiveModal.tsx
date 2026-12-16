import { useState } from 'react';
import { CheckCircle2, Circle, X, XCircle } from 'lucide-react';
import { MAX_GUESSES } from '../engine/deduction';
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
  currentPuzzleId: string;
  progressById: Record<string, PuzzleProgress>;
  onSelectPuzzle: (puzzleId: string) => void;
}

export function ArchiveModal({
  isOpen,
  onClose,
  puzzles,
  currentPuzzleId,
  progressById,
  onSelectPuzzle,
}: ArchiveModalProps) {
  const [diffFilter, setDiffFilter] = useState<'all' | Difficulty>('all');
  const [langFilter, setLangFilter] = useState<'all' | Language>('all');

  if (!isOpen) return null;

  const filtered = puzzles.filter((p) => {
    if (diffFilter !== 'all' && p.difficulty !== diffFilter) return false;
    if (langFilter !== 'all' && p.language !== langFilter) return false;
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#111827] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-100">
              Puzzle Archive
            </h2>
            <p className="text-xs text-slate-400">
              Filter by difficulty tier or language
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-800/80 bg-[#0F1522] px-5 py-3">
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B0F17] p-0.5 text-xs">
            {(['all', 'Easy', 'Medium', 'Hard'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDiffFilter(d)}
                className={`rounded-md px-2.5 py-1 font-medium transition ${
                  diffFilter === d
                    ? 'bg-slate-800 text-slate-100'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {d === 'all' ? 'All Tiers' : d}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#0B0F17] p-0.5 text-xs">
            {(['all', 'python', 'javascript', 'csharp', 'cpp'] as const).map(
              (l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLangFilter(l)}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    langFilter === l
                      ? 'bg-slate-800 text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {l === 'all' ? 'All Langs' : LANGUAGE_META[l].label}
                </button>
              )
            )}
          </div>
        </div>

        {/* List */}
        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {filtered.map((p) => {
            const prog = progressById[p.id];
            const isCurrent = p.id === currentPuzzleId;
            const langMeta = LANGUAGE_META[p.language];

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
                    ? 'border-cyan-500/50 bg-cyan-500/10'
                    : 'border-slate-800 bg-[#0B0F17]/70 hover:border-slate-700 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold text-slate-400">
                    #{p.number}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-100">
                        {p.title}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${langMeta.badgeClass}`}
                      >
                        {langMeta.short}
                      </span>
                      <span className="rounded border border-slate-700 bg-slate-800/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                        {p.difficulty}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {p.runtime} · {p.solutionTokens.length} tokens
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
                    <span className="inline-flex items-center gap-1 font-medium text-rose-400">
                      <XCircle className="h-4 w-4" />
                      X/{MAX_GUESSES}
                    </span>
                  ) : prog && prog.guesses.length > 0 ? (
                    <span className="font-mono text-amber-300">
                      {prog.guesses.length}/{MAX_GUESSES}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-slate-600">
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
