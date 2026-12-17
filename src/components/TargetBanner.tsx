import { BookOpen, ShieldAlert, Target, TerminalSquare } from 'lucide-react';
import { LANGUAGE_META, type Language, type Puzzle } from '../types/puzzle';

interface TargetBannerProps {
  puzzle: Puzzle;
  language: Language;
}

const DIFFICULTY_BADGE: Record<Puzzle['difficulty'], string> = {
  Easy: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  Medium: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  Hard: 'border-[#E11D48]/40 bg-[#E11D48]/15 text-rose-300',
};

export function TargetBanner({ puzzle, language }: TargetBannerProps) {
  const langMeta = LANGUAGE_META[language];
  const variant = puzzle.variants[language];

  return (
    <section className="overflow-hidden rounded-xl border border-[#27272F] bg-[#16161B]">
      {/* Meta Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272F] bg-[#0F0F12] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold ${langMeta.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${langMeta.dotClass}`} />
            {langMeta.runtime}
          </span>
          <span
            className={`rounded-md border px-2 py-0.5 text-xs font-medium ${DIFFICULTY_BADGE[puzzle.difficulty]}`}
          >
            {puzzle.difficulty}
          </span>
          {puzzle.constraint && (
            <span className="inline-flex items-center gap-1 rounded-md border border-[#3A3A46] bg-[#16161B] px-2 py-0.5 text-[11px] font-medium text-[#9CA3AF]">
              <ShieldAlert className="h-3 w-3 text-[#FB7185]" />
              {puzzle.constraint}
            </span>
          )}
        </div>

        <span className="font-mono text-xs text-[#9CA3AF]">
          {variant.solutionLines.length}{' '}
          {variant.solutionLines.length === 1 ? 'line' : 'lines'} expected
        </span>
      </div>

      {/* Goal, Context & Expected Output */}
      <div className="space-y-3 p-4">
        <div className="flex items-start gap-2.5">
          <Target className="mt-0.5 h-4 w-4 shrink-0 text-[#FB7185]" />
          <p className="text-sm leading-relaxed text-[#F4F4F6]">
            {puzzle.goal}
          </p>
        </div>

        {variant.contextCode && (
          <div className="rounded-lg border border-[#27272F] bg-[#0F0F12] px-3.5 py-2.5">
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Given Context
            </div>
            <pre className="overflow-x-auto font-mono text-xs leading-5 text-[#F4F4F6]">
              {variant.contextCode}
            </pre>
          </div>
        )}

        {variant.apiNote && (
          <div className="flex items-center gap-2 rounded-lg border border-[#27272F] bg-[#0F0F12] px-3.5 py-2 text-xs text-[#9CA3AF]">
            <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#FB7185]" />
            <span>
              <strong className="font-medium text-[#F4F4F6]">Convention:</strong>{' '}
              {variant.apiNote}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 rounded-lg border border-[#27272F] bg-[#0F0F12] px-3.5 py-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9CA3AF]">
            <TerminalSquare className="h-3.5 w-3.5 text-emerald-400" />
            Expected Output
          </span>
          <code className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-300">
            {puzzle.expectedOutput}
          </code>
        </div>
      </div>
    </section>
  );
}
