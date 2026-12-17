import { useState } from 'react';
import { ArrowRight, Check, Code2, Copy, ListTree, Trophy, XCircle } from 'lucide-react';
import { generateShareText, MAX_GUESSES } from '../engine/deduction';
import { highlightLine, TOKEN_CLASSES } from '../engine/syntaxHighlight';
import { LANGUAGE_META, type Language, type Puzzle, type PuzzleProgress } from '../types/puzzle';

interface CompletionCardProps {
  puzzle: Puzzle;
  language: Language;
  progress: PuzzleProgress;
  onNextPuzzle: () => void;
}

export function CompletionCard({
  puzzle,
  language,
  progress,
  onNextPuzzle,
}: CompletionCardProps) {
  const [copied, setCopied] = useState(false);

  if (progress.status === 'playing') return null;

  const won = progress.status === 'won';
  const variant = puzzle.variants[language];
  const langMeta = LANGUAGE_META[language];
  const shareText = generateShareText(puzzle, language, progress, MAX_GUESSES);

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
            <h2 className="text-base font-bold text-[#F4F4F6]">
              {won
                ? `Solved in ${progress.guesses.length}/${MAX_GUESSES}!`
                : 'Out of attempts'}
            </h2>
            <p className="text-xs text-[#9CA3AF]">
              {puzzle.title} · {langMeta.runtime} ({puzzle.difficulty})
            </p>
          </div>
        </div>
      </div>

      {/* Reference Formatted Code */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
          <Code2 className="h-3.5 w-3.5 text-emerald-400" />
          Reference Solution
        </div>
        <div className="overflow-x-auto rounded-lg border border-[#27272F] bg-[#0F0F12] p-3 font-mono text-xs leading-6">
          {variant.solutionLines.map((line, idx) => {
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

      {/* Step-by-Step Execution Trace */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
          <ListTree className="h-3.5 w-3.5 text-[#FB7185]" />
          Step-by-Step Execution Trace
        </div>
        <ol className="space-y-2">
          {variant.explanation.map((item) => (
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

      {/* Anti-Spoiler Share Box & Next Puzzle */}
      <div className="flex flex-col gap-3 border-t border-[#27272F] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <pre className="overflow-x-auto rounded-lg border border-[#27272F] bg-[#0F0F12] px-3 py-2 font-mono text-xs leading-5 text-[#F4F4F6]">
          {shareText}
        </pre>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#3A3A46] bg-[#0F0F12] px-3.5 py-2 text-xs font-semibold text-[#F4F4F6] transition hover:border-[#E11D48] hover:text-white"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Result
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onNextPuzzle}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E11D48] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#BE123C]"
          >
            Next Puzzle
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
