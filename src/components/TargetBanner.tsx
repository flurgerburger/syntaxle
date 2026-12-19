import { useEffect, useState } from 'react';
import { BookOpen, FlaskConical, ShieldAlert, Target, TerminalSquare } from 'lucide-react';
import { LANGUAGE_META, type PublicDailyPuzzle, type PuzzleTestCase } from '../types/puzzle';

interface TargetBannerProps {
  puzzle: PublicDailyPuzzle;
}

export function TargetBanner({ puzzle }: TargetBannerProps) {
  const langMeta = LANGUAGE_META[puzzle.language];
  const cases: PuzzleTestCase[] =
    puzzle.testCases && puzzle.testCases.length > 0
      ? puzzle.testCases
      : [
          {
            label: 'Case 1',
            givenContext: puzzle.givenContext,
            expectedOutput: puzzle.expectedOutput,
          },
        ];

  const [activeCaseIdx, setActiveCaseIdx] = useState(0);

  useEffect(() => {
    setActiveCaseIdx(0);
  }, [puzzle.id, puzzle.language]);

  const safeIdx = Math.min(activeCaseIdx, cases.length - 1);
  const currentCase = cases[safeIdx];
  const activeContext = currentCase?.givenContext ?? puzzle.givenContext;
  const activeOutput = currentCase?.expectedOutput ?? puzzle.expectedOutput;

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
          {puzzle.constraint && (
            <span className="inline-flex items-center gap-1 rounded-md border border-[#3A3A46] bg-[#16161B] px-2 py-0.5 text-[11px] font-medium text-[#9CA3AF]">
              <ShieldAlert className="h-3 w-3 text-[#FB7185]" />
              {puzzle.constraint}
            </span>
          )}
        </div>

        <span className="font-mono text-xs text-[#9CA3AF]">
          {puzzle.expectedLineCount}{' '}
          {puzzle.expectedLineCount === 1 ? 'line' : 'lines'} expected
        </span>
      </div>

      {/* Goal, Context, API Convention & Expected Output */}
      <div className="space-y-3 p-4">
        <div className="flex items-start gap-2.5">
          <Target className="mt-0.5 h-4 w-4 shrink-0 text-[#FB7185]" />
          <p className="text-sm leading-relaxed text-[#F4F4F6]">
            {puzzle.goal}
          </p>
        </div>

        {cases.length > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#27272F] bg-[#0F0F12] px-3 py-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#9CA3AF]">
              <FlaskConical className="h-3.5 w-3.5 text-[#FB7185]" />
              Test Cases
            </span>
            <div className="flex flex-wrap items-center gap-1">
              {cases.map((tc, idx) => (
                <button
                  key={`${tc.label ?? idx}-${idx}`}
                  type="button"
                  onClick={() => setActiveCaseIdx(idx)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                    safeIdx === idx
                      ? 'bg-[#E11D48] text-white'
                      : 'bg-[#16161B] text-[#9CA3AF] hover:text-[#F4F4F6]'
                  }`}
                >
                  {tc.label || `Case ${idx + 1}`}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeContext && (
          <div className="rounded-lg border border-[#27272F] bg-[#0F0F12] px-3.5 py-2.5">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                Given Context
              </span>
              {currentCase?.note && (
                <span className="text-[11px] text-[#9CA3AF]">
                  {currentCase.note}
                </span>
              )}
            </div>
            <pre className="overflow-x-auto font-mono text-xs leading-5 text-[#F4F4F6]">
              {activeContext}
            </pre>
          </div>
        )}

        {puzzle.apiConvention && (
          <div className="flex items-center gap-2 rounded-lg border border-[#27272F] bg-[#0F0F12] px-3.5 py-2 text-xs text-[#9CA3AF]">
            <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#FB7185]" />
            <span>
              <strong className="font-medium text-[#F4F4F6]">Convention:</strong>{' '}
              {puzzle.apiConvention}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 rounded-lg border border-[#27272F] bg-[#0F0F12] px-3.5 py-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9CA3AF]">
            <TerminalSquare className="h-3.5 w-3.5 text-emerald-400" />
            Expected Output
          </span>
          <code className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-300">
            {activeOutput}
          </code>
        </div>
      </div>
    </section>
  );
}
