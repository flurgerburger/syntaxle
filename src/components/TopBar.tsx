import { BarChart3, Calendar, HelpCircle, Terminal } from 'lucide-react';

interface TopBarProps {
  dailyNumber: number;
  dateKey: string;
  onOpenStats: () => void;
  onOpenHelp: () => void;
}

export function TopBar({
  dailyNumber,
  dateKey,
  onOpenStats,
  onOpenHelp,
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
              Daily Code Puzzle
            </span>
          </div>
        </div>

        {/* Center Daily Badge */}
        <div className="flex items-center gap-2 rounded-lg border border-[#27272F] bg-[#16161B] px-3 py-1 text-xs">
          <Calendar className="h-3.5 w-3.5 text-[#FB7185]" />
          <span className="font-mono font-semibold text-[#F4F4F6]">
            Daily #{dailyNumber}
          </span>
          <span className="hidden font-mono text-[11px] text-[#9CA3AF] sm:inline">
            · {dateKey} UTC
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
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
