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
      return 'border-slate-800/80 bg-slate-900/60 text-slate-600 line-through decoration-slate-700 hover:border-slate-700 hover:text-slate-400';
    default:
      return 'border-slate-700/90 bg-[#0B0F17] text-slate-300 hover:border-cyan-500/60 hover:bg-slate-800';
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
    <section className="space-y-3 rounded-xl border border-slate-800 bg-[#111827] p-4 shadow-lg shadow-black/20">
      {/* Header + Filter Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-300">
            Language Hint Bank
          </span>
          <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-slate-400">
            {hintBank.length} tokens
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B0F17] p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition ${
              filter === 'all'
                ? 'bg-slate-800 text-slate-100'
                : 'text-slate-400 hover:text-slate-200'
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
                ? 'bg-slate-800 text-slate-100'
                : 'text-slate-400 hover:text-slate-200'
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
                ? 'bg-slate-800 text-slate-100'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <EyeOff className="h-3 w-3" />
            Hide
          </button>
        </div>
      </div>

      {filter === 'hidden' ? (
        <p className="py-2 text-center text-xs text-slate-500">
          Hint bank hidden — type your code directly above!
        </p>
      ) : filter === 'found' && grouped.length === 0 ? (
        <p className="py-2 text-center text-xs text-slate-500">
          No 🟩 or 🟨 tokens discovered yet. Submit a guess to reveal clues!
        </p>
      ) : (
        <div className="space-y-3">
          {grouped.map((group) => (
            <div key={group.category} className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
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
