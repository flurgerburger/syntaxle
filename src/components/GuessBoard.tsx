import { useEffect, useRef } from 'react';
import { Eraser, Send } from 'lucide-react';
import { MAX_GUESSES } from '../engine/deduction';
import type { GuessRow, RoundStatus, TileStatus } from '../types/puzzle';

interface GuessBoardProps {
  puzzleId: string;
  slotCount: number;
  guesses: GuessRow[];
  typedCode: string;
  typedTokens: string[];
  status: RoundStatus;
  onChangeTypedCode: (val: string) => void;
  onRemoveTokenAt: (index: number) => void;
  onClear: () => void;
  onSubmit: () => void;
}

function evaluatedSlotClass(status: TileStatus): string {
  if (status === 'exact') {
    return 'border-emerald-500/70 bg-emerald-500/20 text-emerald-200';
  }
  if (status === 'present') {
    return 'border-amber-500/70 bg-amber-500/20 text-amber-200';
  }
  return 'border-slate-700/80 bg-slate-800/60 text-slate-400';
}

export function GuessBoard({
  puzzleId,
  slotCount,
  guesses,
  typedCode,
  typedTokens,
  status,
  onChangeTypedCode,
  onRemoveTokenAt,
  onClear,
  onSubmit,
}: GuessBoardProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (status === 'playing') {
      inputRef.current?.focus();
    }
  }, [puzzleId, status]);

  const rows = Array.from({ length: MAX_GUESSES }, (_, i) => i);
  const isExactLength = typedTokens.length === slotCount;
  const isOverflow = typedTokens.length > slotCount;
  const canSubmit = status === 'playing' && isExactLength;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canSubmit) onSubmit();
  };

  return (
    <section className="space-y-3 rounded-xl border border-slate-800 bg-[#111827] p-4 shadow-lg shadow-black/20">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span className="font-medium text-slate-300">Code Token Board</span>
        <span className="font-mono">
          {guesses.length}/{MAX_GUESSES} attempts
        </span>
      </div>

      {/* Type-First Input Bar */}
      {status === 'playing' && (
        <form onSubmit={handleFormSubmit} className="space-y-1.5">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={typedCode}
              onChange={(e) => onChangeTypedCode(e.target.value)}
              placeholder={`Type ${slotCount} tokens of code (whitespace ignored)…`}
              spellCheck={false}
              autoComplete="off"
              className="flex-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2.5 font-mono text-sm text-slate-100 placeholder-slate-600 outline-none transition focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/40"
            />
            {typedCode.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onClear();
                  inputRef.current?.focus();
                }}
                title="Clear input"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-700"
              >
                <Eraser className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="submit"
              disabled={!canSubmit}
              title="Submit guess (Enter)"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <span>Submit</span>
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex items-center justify-between px-0.5 text-[11px]">
            <span className="text-slate-500">
              Type directly or click any Hint Bank token below to insert.
            </span>
            <span
              className={`font-mono font-medium ${
                isExactLength
                  ? 'text-emerald-400'
                  : isOverflow
                    ? 'text-rose-400'
                    : 'text-slate-400'
              }`}
            >
              {typedTokens.length}/{slotCount} tokens
              {isOverflow ? ' (too many)' : ''}
            </span>
          </div>
        </form>
      )}

      {/* 6 Guess Rows */}
      <div className="space-y-2">
        {rows.map((rowIdx) => {
          const pastGuess = guesses[rowIdx];
          const isActiveRow =
            status === 'playing' && rowIdx === guesses.length;

          if (pastGuess) {
            return (
              <div
                key={rowIdx}
                className="flex items-center gap-2 rounded-lg border border-slate-800/70 bg-[#0B0F17]/70 p-2"
              >
                <span className="w-5 shrink-0 text-center font-mono text-[11px] text-slate-500">
                  {rowIdx + 1}
                </span>
                <div className="flex flex-1 flex-wrap gap-1.5">
                  {pastGuess.slots.map((slot, sIdx) => (
                    <span
                      key={sIdx}
                      className={`rounded-md border px-2 py-1 font-mono text-xs font-semibold ${evaluatedSlotClass(
                        slot.status
                      )}`}
                    >
                      {slot.token}
                    </span>
                  ))}
                </div>
              </div>
            );
          }

          if (isActiveRow) {
            return (
              <div
                key={rowIdx}
                className={`flex items-center gap-2 rounded-lg border p-2 ring-1 ${
                  isOverflow
                    ? 'border-rose-500/50 bg-[#0B0F17] ring-rose-500/20'
                    : 'border-cyan-500/40 bg-[#0B0F17] ring-cyan-500/20'
                }`}
              >
                <span className="w-5 shrink-0 text-center font-mono text-[11px] font-bold text-cyan-400">
                  {rowIdx + 1}
                </span>
                <div className="flex flex-1 flex-wrap gap-1.5">
                  {Array.from({ length: slotCount }, (_, sIdx) => {
                    const token = typedTokens[sIdx];
                    return (
                      <button
                        key={sIdx}
                        type="button"
                        disabled={!token}
                        onClick={() => {
                          if (token) onRemoveTokenAt(sIdx);
                          inputRef.current?.focus();
                        }}
                        title={
                          token
                            ? 'Click to remove this token'
                            : `Slot ${sIdx + 1}`
                        }
                        className={`min-w-[2.1rem] rounded-md border px-2 py-1 font-mono text-xs transition ${
                          token
                            ? 'border-cyan-400/60 bg-cyan-500/15 font-semibold text-cyan-100 hover:border-rose-400/70 hover:bg-rose-500/15 hover:text-rose-200'
                            : 'cursor-default border-dashed border-slate-700 bg-slate-900/50 text-slate-600'
                        }`}
                      >
                        {token ?? sIdx + 1}
                      </button>
                    );
                  })}
                  {isOverflow &&
                    typedTokens.slice(slotCount).map((extra, eIdx) => (
                      <button
                        key={`extra-${eIdx}`}
                        type="button"
                        onClick={() => onRemoveTokenAt(slotCount + eIdx)}
                        title="Overflow token — click to remove"
                        className="rounded-md border border-rose-500/60 bg-rose-500/15 px-2 py-1 font-mono text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                      >
                        {extra}
                      </button>
                    ))}
                </div>
              </div>
            );
          }

          return (
            <div
              key={rowIdx}
              className="flex items-center gap-2 rounded-lg border border-slate-800/40 bg-[#0B0F17]/30 p-2 opacity-50"
            >
              <span className="w-5 shrink-0 text-center font-mono text-[11px] text-slate-600">
                {rowIdx + 1}
              </span>
              <div className="flex flex-1 flex-wrap gap-1.5">
                {Array.from({ length: slotCount }, (_, sIdx) => (
                  <span
                    key={sIdx}
                    className="min-w-[2.1rem] rounded-md border border-slate-800/70 bg-slate-900/30 px-2 py-1 text-center font-mono text-xs text-slate-700"
                  >
                    ·
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
