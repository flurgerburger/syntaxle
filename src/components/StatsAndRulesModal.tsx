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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-[#111827] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <h2 className="text-base font-bold text-slate-100">Statistics</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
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
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Guess Distribution
            </h3>
            <div className="space-y-1.5">
              {[1, 2, 3, 4, 5, 6].map((n) => {
                const count = stats.guessDistribution[n] ?? 0;
                const widthPct = Math.max(8, Math.round((count / maxDist) * 100));
                return (
                  <div key={n} className="flex items-center gap-2 text-xs">
                    <span className="w-3 font-mono text-slate-400">{n}</span>
                    <div className="flex-1">
                      <div
                        style={{ width: `${count === 0 ? 6 : widthPct}%` }}
                        className={`flex h-5 items-center justify-end rounded px-2 font-mono text-[11px] font-semibold ${
                          count > 0
                            ? 'bg-emerald-500/80 text-slate-950'
                            : 'bg-slate-800 text-slate-500'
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
    <div className="rounded-xl border border-slate-800 bg-[#0B0F17] py-3">
      <div className="font-mono text-xl font-bold text-slate-100">{value}</div>
      <div className="mt-0.5 text-[11px] text-slate-400">{label}</div>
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-800 bg-[#111827] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <h2 className="text-base font-bold text-slate-100">
            How to Play Syntaxle
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-xs leading-relaxed text-slate-300">
          <p>
            Type your code directly into the input bar to match the target goal
            and expected output in{' '}
            <strong className="text-slate-100">6 attempts</strong>. Whitespace
            and line breaks are ignored—only the ordered sequence of tokens
            matters.
          </p>

          <div className="space-y-2 rounded-xl border border-slate-800 bg-[#0B0F17] p-3.5">
            <h3 className="font-semibold text-slate-100">
              Token & Hint Bank Feedback
            </h3>
            <ul className="space-y-1.5 pl-1">
              <li>
                <span className="font-mono text-emerald-300">🟩 Green</span> —
                Exact token in the exact slot.
              </li>
              <li>
                <span className="font-mono text-amber-300">🟨 Yellow</span> —
                Token appears elsewhere in the hidden code (duplicate-safe).
              </li>
              <li>
                <span className="font-mono text-slate-400">⬜ Gray</span> —
                Guessed and confirmed not in the hidden code.
              </li>
            </ul>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-800 bg-[#0B0F17] p-3.5">
            <h3 className="font-semibold text-slate-100">Difficulty Tiers</h3>
            <ul className="space-y-1 text-slate-400">
              <li>
                <strong className="text-emerald-300">Easy:</strong> 6–7 token
                basics with a compact word bank.
              </li>
              <li>
                <strong className="text-amber-300">Medium:</strong> 10–11 token
                control flow & logic with tricky distractors.
              </li>
              <li>
                <strong className="text-rose-300">Hard:</strong> 12–14 token
                language semantics & edge cases.
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-slate-200">Keyboard Shortcuts</h3>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <Shortcut keys="Enter" desc="Submit full row" />
              <Shortcut keys="Backspace" desc="Remove last token" />
              <Shortcut keys="← / →" desc="Prev / Next puzzle" />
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
    <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B0F17] px-2.5 py-1.5">
      <span className="text-slate-400">{desc}</span>
      <kbd className="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-200">
        {keys}
      </kbd>
    </div>
  );
}
