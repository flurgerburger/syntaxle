import {
  Archive,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import type { Puzzle } from '../types/puzzle';

interface TopBarProps {
  puzzle: Puzzle;
  onPrev: () => void;
  onNext: () => void;
  onOpenArchive: () => void;
  onOpenStats: () => void;
  onOpenHelp: () => void;
  onReset: () => void;
  canReset: boolean;
}

export function TopBar({
  puzzle,
  onPrev,
  onNext,
  onOpenArchive,
  onOpenStats,
  onOpenHelp,
  onReset,
  canReset,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0B0F17]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
            <Terminal className="h-4 w-4" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold tracking-tight text-slate-100">
              Syntaxle
            </span>
            <span className="hidden text-xs font-medium text-slate-500 sm:inline">
              Daily Code Puzzle
            </span>
          </div>
        </div>

        {/* Center Puzzle Switcher */}
        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 p-0.5">
          <button
            type="button"
            onClick={onPrev}
            title="Previous puzzle (←)"
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenArchive}
            className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:bg-slate-800"
          >
            <span className="font-mono text-emerald-400">#{puzzle.number}</span>
            <span className="hidden max-w-[140px] truncate sm:inline">
              {puzzle.title}
            </span>
          </button>
          <button
            type="button"
            onClick={onNext}
            title="Next puzzle (→)"
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onReset}
            disabled={!canReset}
            title="Reset current puzzle"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenArchive}
            title="Puzzle Archive & Filter"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
          >
            <Archive className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenStats}
            title="Statistics"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
          >
            <BarChart3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenHelp}
            title="How to Play & Shortcuts (?)"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
