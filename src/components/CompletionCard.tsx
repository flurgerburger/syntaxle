import { useState } from 'react';
import { Check, Clock, Code2, Copy, ListTree, Trophy, XCircle } from 'lucide-react';
import { formatCountdown } from '../engine/daily';
import { generateShareText, MAX_GUESSES } from '../engine/deduction';
import { highlightLine, TOKEN_CLASSES } from '../engine/syntaxHighlight';
import {
  LANGUAGE_META,
  type DailyProgress,
  type Language,
  type PublicDailyPuzzle,
} from '../types/puzzle';

interface CompletionCardProps {
  dailyNumber: number;
  puzzle: PublicDailyPuzzle;
  language: Language;
  progress: DailyProgress;
  msUntilNextMidnight: number;
}

export function CompletionCard({
  dailyNumber,
  puzzle,
  language,
  progress,
  msUntilNextMidnight,
}: CompletionCardProps) {
  const [copied, setCopied] = useState(false);

  if (progress.status === 'playing') return null;

  const won = progress.status === 'won';
  const langMeta = LANGUAGE_META[language];
  const testCaseCount = puzzle.testCases?.length ?? 1;
  const shareText = generateShareText(dailyNumber, language, progress, MAX_GUESSES);
  const solutionLines = progress.referenceSolution ?? [];
  const explanation = progress.executionTrace ?? [];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section className="space-y-4 rounded-xl border border-[#27272F] bg-[#16161B] p-5">
      {/* Result Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#27272F] pb-4">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
              won
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                : 'border-[#E11D48]/40 bg-[#E11D48]/15 text-[#FB7185]'
            }`}
          >
            {won ? <Trophy className="h-4.5 w-4.5" /> : <XCircle className="h-4.5 w-4.5" />}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-[#F4F4F6]">
                {won
                  ? `Solved in ${progress.guesses.length}/${MAX_GUESSES}!`
                  : 'Out of attempts'}
              </h2>
              {won && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <Check className="h-3 w-3" />
                  {testCaseCount > 1
                    ? `All ${testCaseCount} test cases passed`
                    : 'All test cases passed'}
                </span>
              )}
            </div>
            <p className="text-xs text-[#9CA3AF]">
              Daily #{dailyNumber} · {puzzle.title} ({langMeta.runtime})
            </p>
          </div>
        </div>

        {/* Live Countdown to Next UTC Midnight */}
        <div className="flex items-center gap-2 rounded-lg border border-[#27272F] bg-[#0F0F12] px-3 py-1.5">
          <Clock className="h-3.5 w-3.5 text-[#FB7185]" />
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-[#9CA3AF]">
              Next Puzzle (UTC)
            </div>
            <div className="font-mono text-xs font-semibold text-[#F4F4F6]">
              {formatCountdown(msUntilNextMidnight)}
            </div>
          </div>
        </div>
      </div>

      {/* Reference Formatted Code (returned by server only on game end) */}
      {solutionLines.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
            <Code2 className="h-3.5 w-3.5 text-emerald-400" />
            Reference Solution
          </div>
          <div className="overflow-x-auto rounded-lg border border-[#27272F] bg-[#0F0F12] p-3 font-mono text-xs leading-6">
            {solutionLines.map((line, idx) => {
              const tokens = highlightLine(line, language);
              return (
                <div key={idx} className="flex items-center">
                  <span className="mr-3 w-4 select-none text-right text-[11px] text-[#3A3A46]">
                    {idx + 1}
                  </span>
                  <pre className="whitespace-pre">
                    {tokens.map((t, tIdx) => (
                      <span key={tIdx} className={TOKEN_CLASSES[t.type]}>
                        {t.text}
                      </span>
                    ))}
                  </pre>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Step-by-Step Execution Trace */}
      {explanation.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
            <ListTree className="h-3.5 w-3.5 text-[#FB7185]" />
            Step-by-Step Execution Trace
          </div>
          <ol className="space-y-2">
            {explanation.map((item) => (
              <li
                key={item.step}
                className="flex items-start gap-2.5 rounded-lg border border-[#27272F] bg-[#0F0F12] px-3.5 py-2.5 text-xs leading-relaxed text-[#F4F4F6]"
              >
                <span className="mt-0.5 shrink-0 rounded bg-[#27272F] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#FB7185]">
                  {item.step}
                </span>
                <span>{item.detail}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Anti-Spoiler Share Box */}
      <div className="flex flex-col gap-3 border-t border-[#27272F] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <pre className="overflow-x-auto rounded-lg border border-[#27272F] bg-[#0F0F12] px-3 py-2 font-mono text-xs leading-5 text-[#F4F4F6]">
          {shareText}
        </pre>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#E11D48] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#BE123C]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy Result
            </>
          )}
        </button>
      </div>
    </section>
  );
}
