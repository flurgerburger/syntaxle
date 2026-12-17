import { useEffect, useMemo, useRef } from 'react';
import { AlertTriangle, CheckCircle2, Eraser, Send } from 'lucide-react';
import { MAX_GUESSES } from '../engine/deduction';
import { checkCodeSyntax } from '../engine/syntaxCheck';
import type {
  GuessAttempt,
  Language,
  RoundStatus,
  TileStatus,
} from '../types/puzzle';

interface CodeEditorBoardProps {
  puzzleId: string;
  language: Language;
  code: string;
  guesses: GuessAttempt[];
  status: RoundStatus;
  onChangeCode: (val: string) => void;
  onClear: () => void;
  onSubmit: () => void;
}

function gutterBadgeClass(status: TileStatus): string {
  if (status === 'exact') {
    return 'bg-emerald-500/25 border-emerald-500/70 text-emerald-300';
  }
  if (status === 'present') {
    return 'bg-amber-500/25 border-amber-500/70 text-amber-300';
  }
  return 'bg-[#16161B] border-[#27272F] text-[#9CA3AF]';
}

function gutterEmoji(status: TileStatus): string {
  if (status === 'exact') return '🟩';
  if (status === 'present') return '🟨';
  return '⬜';
}

export function CodeEditorBoard({
  puzzleId,
  language,
  code,
  guesses,
  status,
  onChangeCode,
  onClear,
  onSubmit,
}: CodeEditorBoardProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (status === 'playing') {
      textareaRef.current?.focus();
    }
  }, [puzzleId, language, status]);

  const lines = code.split(/\r?\n/);
  const displayLineCount = Math.max(4, lines.length);
  const lastAttempt = guesses[guesses.length - 1];

  const liveSyntaxErrors = useMemo(
    () => (code.trim() ? checkCodeSyntax(code, language) : new Map<number, string>()),
    [code, language]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (status === 'playing' && code.trim()) {
        onSubmit();
      }
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = code.slice(0, start) + '  ' + code.slice(end);
      onChangeCode(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  return (
    <section className="space-y-3 rounded-xl border border-[#27272F] bg-[#16161B] p-4">
      {/* Editor Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#F4F4F6]">
            Multi-Line Code Editor
          </span>
          <span className="rounded border border-[#27272F] bg-[#0F0F12] px-2 py-0.5 font-mono text-[11px] text-[#9CA3AF]">
            {guesses.length}/{MAX_GUESSES} attempts
          </span>
        </div>

        {status === 'playing' && (
          <div className="flex items-center gap-2">
            {code.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onClear();
                  textareaRef.current?.focus();
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#27272F] bg-[#0F0F12] px-2.5 py-1.5 text-xs font-medium text-[#9CA3AF] transition hover:border-[#3A3A46] hover:text-[#F4F4F6]"
              >
                <Eraser className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
            <button
              type="button"
              onClick={onSubmit}
              disabled={!code.trim()}
              title="Submit Attempt (Ctrl+Enter)"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E11D48] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#BE123C] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Submit Attempt</span>
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Numbered Multi-Line Editor with Gutter Feedback */}
      <div className="overflow-hidden rounded-lg border border-[#27272F] bg-[#0F0F12]">
        <div className="flex">
          {/* Left Gutter: Line Numbers + Wordle Status + Syntax Warning */}
          <div className="flex shrink-0 select-none flex-col border-r border-[#27272F] bg-[#0B0B0D]/70 py-3 pl-2.5 pr-2 font-mono text-xs leading-6">
            {Array.from({ length: displayLineCount }, (_, idx) => {
              const lineNum = idx + 1;
              const feedbackLine = lastAttempt?.lines[idx];
              const hasText = (lines[idx] ?? '').trim().length > 0;
              const liveErr = liveSyntaxErrors.get(lineNum);

              return (
                <div
                  key={lineNum}
                  className="flex h-6 items-center justify-end gap-1.5"
                >
                  {liveErr ? (
                    <span title={liveErr} className="text-amber-400">
                      <AlertTriangle className="h-3 w-3" />
                    </span>
                  ) : feedbackLine && hasText ? (
                    <span
                      title={
                        feedbackLine.status === 'exact'
                          ? 'Line matches target logic'
                          : feedbackLine.status === 'present'
                            ? 'Contains target tokens (check order/syntax)'
                            : 'Not part of target logic'
                      }
                      className={`inline-block h-3 w-3 rounded-[3px] border ${gutterBadgeClass(
                        feedbackLine.status
                      )}`}
                    />
                  ) : (
                    <span className="inline-block h-3 w-3" />
                  )}
                  <span
                    className={`w-4 text-right ${
                      hasText ? 'text-[#9CA3AF]' : 'text-[#3A3A46]'
                    }`}
                  >
                    {lineNum}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Code Textarea */}
          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => onChangeCode(e.target.value)}
            onKeyDown={handleKeyDown}
            readOnly={status !== 'playing'}
            rows={displayLineCount}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            placeholder={`Write your ${language} solution here...\nPress Ctrl+Enter (or Submit Attempt) to check.`}
            className="w-full resize-none bg-transparent px-3.5 py-3 font-mono text-[13.5px] leading-6 text-[#F4F4F6] placeholder-[#3A3A46] outline-none"
          />
        </div>

        {/* Live Syntax Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#27272F] bg-[#0B0B0D]/60 px-3 py-1.5 text-[11px]">
          {liveSyntaxErrors.size > 0 ? (
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>
                Line {Array.from(liveSyntaxErrors.keys())[0]}:{' '}
                {Array.from(liveSyntaxErrors.values())[0]}
              </span>
            </span>
          ) : code.trim() ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>Syntax looks clean</span>
            </span>
          ) : (
            <span className="text-[#9CA3AF]">
              Tab indents · Ctrl+Enter submits
            </span>
          )}

          {lastAttempt && (
            <span className="font-mono text-[#9CA3AF]">
              Last check:{' '}
              {lastAttempt.lines
                .filter((l) => l.text.trim().length > 0)
                .map((l) => gutterEmoji(l.status))
                .join(' ')}
            </span>
          )}
        </div>
      </div>

      {/* Compact Attempt History */}
      {guesses.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
            Attempt History
          </div>
          <div className="space-y-1.5">
            {guesses.map((attempt, idx) => {
              const nonEmptyLines = attempt.lines.filter(
                (l) => l.text.trim().length > 0
              );
              return (
                <div
                  key={idx}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                    attempt.isCorrect
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-[#27272F] bg-[#0F0F12]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[11px] text-[#9CA3AF]">
                      #{idx + 1}
                    </span>
                    <span className="font-mono tracking-wider">
                      {nonEmptyLines.map((l) => gutterEmoji(l.status)).join('')}
                    </span>
                    {attempt.syntaxErrorCount > 0 && (
                      <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
                        {attempt.syntaxErrorCount} syntax{' '}
                        {attempt.syntaxErrorCount === 1 ? 'issue' : 'issues'}
                      </span>
                    )}
                  </div>

                  {status === 'playing' && (
                    <button
                      type="button"
                      onClick={() => onChangeCode(attempt.code)}
                      className="text-[11px] font-medium text-[#FB7185] transition hover:text-[#E11D48]"
                    >
                      Load in editor
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
