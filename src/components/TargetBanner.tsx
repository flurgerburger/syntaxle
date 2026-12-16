import { Target, TerminalSquare } from 'lucide-react';
import { LANGUAGE_META, type Puzzle } from '../types/puzzle';

interface TargetBannerProps {
  puzzle: Puzzle;
}

const DIFFICULTY_BADGE: Record<Puzzle['difficulty'], string> = {
  Easy: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  Medium: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  Hard: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
};

export function TargetBanner({ puzzle }: TargetBannerProps) {
  const langMeta = LANGUAGE_META[puzzle.language];

  return (
    <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#111827] shadow-lg shadow-black/25">
      {/* Top Meta Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 bg-[#0F1522] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold ${langMeta.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${langMeta.dotClass}`} />
            {puzzle.runtime}
          </span>
          <span
            className={`rounded-md border px-2 py-0.5 text-xs font-medium ${DIFFICULTY_BADGE[puzzle.difficulty]}`}
          >
            {puzzle.difficulty}
          </span>
        </div>

        <span className="font-mono text-xs text-slate-400">
          {puzzle.solutionTokens.length} token slots
        </span>
      </div>

      {/* Goal & Expected Output */}
      <div className="space-y-3 p-4">
        <div className="flex items-start gap-2.5">
          <Target className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
          <p className="text-sm leading-relaxed text-slate-200">
            {puzzle.goal}
          </p>
        </div>

        {puzzle.contextCode && (
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2">
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Given Context
            </div>
            <pre className="overflow-x-auto font-mono text-xs text-slate-300">
              {puzzle.contextCode}
            </pre>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#0B0F17]/90 px-3.5 py-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <TerminalSquare className="h-3.5 w-3.5 text-emerald-400" />
            Expected Output / Result
          </span>
          <code className="rounded bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-300">
            {puzzle.expectedOutput}
          </code>
        </div>
      </div>
    </section>
  );
}
