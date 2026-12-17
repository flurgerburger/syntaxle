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
    <header className="sticky top-0 z-30 border-b border-[#27272F] bg-[#0B0B0D]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E11D48]/40 bg-[#E11D48]/15 text-[#FB7185]">
            <Terminal className="h-4 w-4" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold tracking-tight text-[#F4F4F6]">
              Syntaxle
            </span>
            <span className="hidden text-xs font-medium text-[#9CA3AF] sm:inline">
              Code Puzzle
            </span>
          </div>
        </div>

        {/* Center Puzzle Switcher */}
        <div className="flex items-center gap-1 rounded-lg border border-[#27272F] bg-[#16161B] p-0.5">
          <button
            type="button"
            onClick={onPrev}
            title="Previous puzzle (←)"
            className="rounded-md p-1.5 text-[#9CA3AF] transition hover:bg-[#27272F] hover:text-[#F4F4F6]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenArchive}
            className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-[#F4F4F6] transition hover:bg-[#27272F]"
          >
            <span className="font-mono text-[#FB7185]">#{puzzle.number}</span>
            <span className="hidden max-w-[140px] truncate sm:inline">
              {puzzle.title}
            </span>
          </button>
          <button
            type="button"
            onClick={onNext}
            title="Next puzzle (→)"
            className="rounded-md p-1.5 text-[#9CA3AF] transition hover:bg-[#27272F] hover:text-[#F4F4F6]"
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
            className="rounded-lg p-2 text-[#9CA3AF] transition hover:bg-[#16161B] hover:text-[#F4F4F6] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenArchive}
            title="Puzzle Archive"
            className="rounded-lg p-2 text-[#9CA3AF] transition hover:bg-[#16161B] hover:text-[#F4F4F6]"
          >
            <Archive className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenStats}
            title="Statistics"
            className="rounded-lg p-2 text-[#9CA3AF] transition hover:bg-[#16161B] hover:text-[#F4F4F6]"
          >
            <BarChart3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenHelp}
            title="How to Play (?)"
            className="rounded-lg p-2 text-[#9CA3AF] transition hover:bg-[#16161B] hover:text-[#F4F4F6]"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
