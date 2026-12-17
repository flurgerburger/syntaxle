import { useState } from 'react';
import { Eye, EyeOff, Filter } from 'lucide-react';
import {
  TOKEN_CATEGORY_LABELS,
  type BankTokenStatus,
  type TokenCategory,
  type WordBankToken,
} from '../types/puzzle';

interface WordBankProps {
  hintBank: WordBankToken[];
  tokenStatuses: Map<string, BankTokenStatus>;
  onInsertToken: (token: string) => void;
}

type BankFilter = 'all' | 'found' | 'hidden';

const CATEGORY_ORDER: TokenCategory[] = [
  'keywords',
  'identifiers',
  'operators',
  'literals',
  'delimiters',
];

function chipClasses(status: BankTokenStatus): string {
  switch (status) {
    case 'exact':
      return 'border-emerald-500/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30';
    case 'present':
      return 'border-amber-500/60 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30';
    case 'absent':
      return 'border-[#27272F] bg-[#0F0F12]/60 text-[#3A3A46] line-through decoration-[#3A3A46] hover:border-[#3A3A46] hover:text-[#9CA3AF]';
    default:
      return 'border-[#27272F] bg-[#0F0F12] text-[#F4F4F6] hover:border-[#E11D48]/60 hover:bg-[#16161B]';
  }
}

export function WordBank({
  hintBank,
  tokenStatuses,
  onInsertToken,
}: WordBankProps) {
  const [filter, setFilter] = useState<BankFilter>('all');

  const foundCount = hintBank.filter((t) => {
    const s = tokenStatuses.get(t.text);
    return s === 'exact' || s === 'present';
  }).length;

  const visibleTokens =
    filter === 'hidden'
      ? []
      : filter === 'found'
        ? hintBank.filter((t) => {
            const s = tokenStatuses.get(t.text);
            return s === 'exact' || s === 'present';
          })
        : hintBank;

  const grouped = CATEGORY_ORDER.map((cat) => ({
    category: cat,
    label: TOKEN_CATEGORY_LABELS[cat],
    tokens: visibleTokens.filter((t) => t.category === cat),
  })).filter((g) => g.tokens.length > 0);

  return (
    <section className="space-y-3 rounded-xl border border-[#27272F] bg-[#16161B] p-4">
      {/* Header + Filter Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272F] pb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#F4F4F6]">
            Language Hint Bank
          </span>
          <span className="rounded border border-[#27272F] bg-[#0F0F12] px-1.5 py-0.5 font-mono text-[11px] text-[#9CA3AF]">
            {hintBank.length} tokens
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[#27272F] bg-[#0F0F12] p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition ${
              filter === 'all'
                ? 'bg-[#E11D48] text-white'
                : 'text-[#9CA3AF] hover:text-[#F4F4F6]'
            }`}
          >
            <Eye className="h-3 w-3" />
            Show All
          </button>
          <button
            type="button"
            onClick={() => setFilter('found')}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition ${
              filter === 'found'
                ? 'bg-[#E11D48] text-white'
                : 'text-[#9CA3AF] hover:text-[#F4F4F6]'
            }`}
          >
            <Filter className="h-3 w-3" />
            Found ({foundCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('hidden')}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition ${
              filter === 'hidden'
                ? 'bg-[#E11D48] text-white'
                : 'text-[#9CA3AF] hover:text-[#F4F4F6]'
            }`}
          >
            <EyeOff className="h-3 w-3" />
            Hide
          </button>
        </div>
      </div>

      {filter === 'hidden' ? (
        <p className="py-2 text-center text-xs text-[#9CA3AF]">
          Hint bank hidden — code purely from memory!
        </p>
      ) : filter === 'found' && grouped.length === 0 ? (
        <p className="py-2 text-center text-xs text-[#9CA3AF]">
          No 🟩 or 🟨 tokens discovered yet. Submit an attempt to reveal clues!
        </p>
      ) : (
        <div className="space-y-3">
          {grouped.map((group) => (
            <div key={group.category} className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                {group.label}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {group.tokens.map((item) => {
                  const status = tokenStatuses.get(item.text) ?? 'unused';
                  return (
                    <button
                      key={`${group.category}-${item.text}`}
                      type="button"
                      onClick={() => onInsertToken(item.text)}
                      className={`rounded-md border px-2 py-1 font-mono text-xs font-medium transition active:scale-95 ${chipClasses(
                        status
                      )}`}
                    >
                      {item.text}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
