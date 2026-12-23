import { X } from 'lucide-react';
import type { PlayerStats } from '../types/puzzle';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: PlayerStats;
}

export function StatsModal({ isOpen, onClose, stats }: StatsModalProps) {
  if (!isOpen) return null;

  const winRate =
    stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;
  const maxDist = Math.max(1, ...Object.values(stats.guessDistribution));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-[#27272F] bg-[#16161B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#27272F] px-5 py-4">
          <h2 className="text-base font-bold text-[#F4F4F6]">Statistics</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#9CA3AF] transition hover:bg-[#27272F] hover:text-[#F4F4F6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 p-5">
          <div className="grid grid-cols-4 gap-2 text-center">
            <StatBox label="Played" value={stats.played} />
            <StatBox label="Win %" value={`${winRate}%`} />
            <StatBox label="Streak" value={stats.currentStreak} />
            <StatBox label="Max" value={stats.maxStreak} />
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Guess Distribution
            </h3>
            <div className="space-y-1.5">
              {[1, 2, 3, 4, 5, 6].map((n) => {
                const count = stats.guessDistribution[n] ?? 0;
                const widthPct = Math.max(8, Math.round((count / maxDist) * 100));
                return (
                  <div key={n} className="flex items-center gap-2 text-xs">
                    <span className="w-3 font-mono text-[#9CA3AF]">{n}</span>
                    <div className="flex-1">
                      <div
                        style={{ width: `${count === 0 ? 6 : widthPct}%` }}
                        className={`flex h-5 items-center justify-end rounded px-2 font-mono text-[11px] font-semibold ${
                          count > 0
                            ? 'bg-[#E11D48] text-white'
                            : 'bg-[#0F0F12] text-[#3A3A46]'
                        }`}
                      >
                        {count}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl border border-[#27272F] bg-[#0F0F12] py-3">
      <div className="font-mono text-xl font-bold text-[#F4F4F6]">{value}</div>
      <div className="mt-0.5 text-[11px] text-[#9CA3AF]">{label}</div>
    </div>
  );
}

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HelpModal({ isOpen, onClose }: HelpModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#27272F] bg-[#16161B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#27272F] px-5 py-4">
          <h2 className="text-base font-bold text-[#F4F4F6]">
            How to Play Syntaxle
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#9CA3AF] transition hover:bg-[#27272F] hover:text-[#F4F4F6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-xs leading-relaxed text-[#9CA3AF]">
          <p>
            Write the code in the{' '}
            <strong className="text-[#F4F4F6]">numbered multi-line editor</strong>{' '}
            to satisfy the goal and expected output within{' '}
            <strong className="text-[#F4F4F6]">6 attempts</strong>. Extra
            spaces and blank lines are ignored, and a new puzzle drops daily at{' '}
            <strong className="text-[#F4F4F6]">00:00 UTC</strong>.
          </p>

          <div className="space-y-2 rounded-xl border border-[#27272F] bg-[#0F0F12] p-3.5">
            <h3 className="font-semibold text-[#F4F4F6]">
              Line Gutter &amp; Hint Bank Colors
            </h3>
            <ul className="space-y-1.5 pl-1">
              <li>
                <span className="font-mono text-emerald-300">🟩 Green</span> —
                Line (or token) matches the right logic in the right position.
              </li>
              <li>
                <span className="font-mono text-sky-300">🟦 Blue</span>{' '}
                <em>(Gutter)</em> — Right tokens/order for this line, but too
                many or too few tokens.
              </li>
              <li>
                <span className="font-mono text-amber-300">🟨 Yellow</span> —
                Contains valid target tokens, but wrong order, missing piece, or
                syntax error.
              </li>
              <li>
                <span className="font-mono text-[#9CA3AF]">⬜ Gray</span> — Not
                part of the target solution (or already given in context).
              </li>
            </ul>
          </div>

          <div className="space-y-2 rounded-xl border border-[#27272F] bg-[#0F0F12] p-3.5">
            <h3 className="font-semibold text-[#F4F4F6]">
              Editor &amp; Smart Grading
            </h3>
            <ul className="space-y-1.5 pl-1">
              <li>
                <strong className="text-[#F4F4F6]">Language Lock:</strong> Pick
                Python, JavaScript, C#, or C++ before your first guess — it
                locks once you submit.
              </li>
              <li>
                <strong className="text-[#F4F4F6]">Assist Modes:</strong>{' '}
                Switch between <em>Inline + Gutter</em>, <em>Gutter Only</em>,
                or <em>Minimal</em> highlights in the editor header.
              </li>
              <li>
                <strong className="text-[#F4F4F6]">Flexible Syntax:</strong>{' '}
                Consistent local variable renames (e.g.{' '}
                <code className="font-mono text-[#F4F4F6]">i</code> vs{' '}
                <code className="font-mono text-[#F4F4F6]">x</code>) and
                equivalent forms (
                <code className="font-mono text-[#F4F4F6]">cnt++</code> vs{' '}
                <code className="font-mono text-[#F4F4F6]">cnt += 1</code>) are
                accepted.
              </li>
              <li>
                <strong className="text-[#F4F4F6]">
                  Context, Test Cases &amp; Live Checks:
                </strong>{' '}
                Switch between <em>Test Cases</em> in the prompt banner (when
                available) to inspect different inputs and expected outputs.
                Don&apos;t re-type lines from <em>Given Context</em>. Amber{' '}
                <code className="font-mono text-amber-300">⚠</code> warnings
                flag missing <code className="font-mono text-[#F4F4F6]">:</code>
                , <code className="font-mono text-[#F4F4F6]">;</code>, or
                unclosed brackets/quotes.
              </li>
              <li>
                <strong className="text-[#F4F4F6]">Hint Bank &amp; Reveal:</strong>{' '}
                Click tokens in the Language Hint Bank (filterable by{' '}
                <em>Show All</em> / <em>Found</em> / <em>Hide</em>) to insert
                them. Solving or finishing reveals the reference solution,
                execution trace, and shareable grid.
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-[#F4F4F6]">Keyboard Shortcuts</h3>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <Shortcut keys="Ctrl + Enter" desc="Submit attempt" />
              <Shortcut keys="Tab" desc="Indent 2 spaces" />
              <Shortcut keys="?" desc="Toggle help" />
              <Shortcut keys="Esc" desc="Close modals" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Shortcut({ keys, desc }: { keys: string; desc: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-[#27272F] bg-[#0F0F12] px-2.5 py-1.5">
      <span className="text-[#9CA3AF]">{desc}</span>
      <kbd className="rounded border border-[#3A3A46] bg-[#16161B] px-1.5 py-0.5 font-mono text-[10px] text-[#F4F4F6]">
        {keys}
      </kbd>
    </div>
  );
}
