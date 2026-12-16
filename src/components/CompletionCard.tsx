import { useState } from 'react';
import { ArrowRight, Check, Code2, Copy, ListTree, Trophy, XCircle } from 'lucide-react';
import { generateShareText, MAX_GUESSES } from '../engine/deduction';
import { highlightLine, TOKEN_CLASSES } from '../engine/syntaxHighlight';
import type { Puzzle, PuzzleProgress } from '../types/puzzle';

interface CompletionCardProps {
  puzzle: Puzzle;
  progress: PuzzleProgress;
  onNextPuzzle: () => void;
}

export function CompletionCard({
  puzzle,
  progress,
  onNextPuzzle,
}: CompletionCardProps) {
  const [copied, setCopied] = useState(false);

  if (progress.status === 'playing') return null;

  const won = progress.status === 'won';
  const shareText = generateShareText(puzzle, progress, MAX_GUESSES);
  const codeLines = puzzle.formattedCode.split('\n');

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
    <section className="space-y-4 rounded-xl border border-slate-800 bg-[#111827] p-5 shadow-xl shadow-black/30">
      {/* Result Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
              won
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                : 'border-rose-500/40 bg-rose-500/15 text-rose-400'
            }`}
          >
            {won ? <Trophy className="h-4.5 w-4.5" /> : <XCircle className="h-4.5 w-4.5" />}
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">
              {won
                ? `Reconstructed in ${progress.guesses.length}/${MAX_GUESSES}!`
                : 'Out of attempts'}
            </h2>
            <p className="text-xs text-slate-400">
              {puzzle.title} · {puzzle.runtime} ({puzzle.difficulty})
            </p>
          </div>
        </div>
      </div>

      {/* Reference Formatted Code */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <Code2 className="h-3.5 w-3.5 text-emerald-400" />
          Reference Solution
        </div>
        <div className="overflow-x-auto rounded-lg border border-slate-800 bg-[#0B0F17] p-3 font-mono text-xs leading-6">
          {codeLines.map((line, idx) => {
            const tokens = highlightLine(line, puzzle.language);
            return (
              <div key={idx} className="flex items-center">
                <span className="mr-3 w-4 select-none text-right text-[11px] text-slate-600">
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
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <ListTree className="h-3.5 w-3.5 text-cyan-400" />
          Step-by-Step Execution Trace
        </div>
        <ol className="space-y-2">
          {puzzle.explanation.map((item) => (
            <li
              key={item.step}
              className="flex items-start gap-2.5 rounded-lg border border-slate-800/80 bg-[#0B0F17]/80 px-3.5 py-2.5 text-xs leading-relaxed text-slate-300"
            >
              <span className="mt-0.5 shrink-0 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-cyan-300">
                {item.step}
              </span>
              <span>{item.detail}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Anti-Spoiler Share Box & Next Puzzle */}
      <div className="flex flex-col gap-3 border-t border-slate-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-xs leading-5 text-slate-300">
          {shareText}
        </pre>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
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

          <button
            type="button"
            onClick={onNextPuzzle}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-white"
          >
            Next Puzzle
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
