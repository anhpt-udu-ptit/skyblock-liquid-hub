import type { KeyboardEvent, ReactNode } from 'react';
import { ChevronRight, Home } from 'lucide-react';
import type { SubNavItem } from '../lib/navigation';

interface SectionSubNavProps {
  items: SubNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  ariaLabel?: string;
  groupLabel?: string;
  onBackHome?: () => void;
  contextSlot?: ReactNode;
}

const BADGE_CLASSES: Record<string, string> = {
  AI: 'bg-violet-100 text-violet-700 dark:bg-violet-500/25 dark:text-violet-200',
  Hot: 'bg-amber-100 text-amber-800 dark:bg-amber-500/25 dark:text-amber-200',
  Live: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/25 dark:text-emerald-200',
};

export function SectionSubNav({
  items,
  activeId,
  onSelect,
  ariaLabel = 'Điều hướng mục con',
  groupLabel,
  onBackHome,
  contextSlot,
}: SectionSubNavProps) {
  const activeItem = items.find((i) => i.id === activeId) ?? items[0];

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const idx = items.findIndex((i) => i.id === activeId);
    if (idx < 0) return;
    const nextIdx =
      e.key === 'ArrowRight' ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length;
    onSelect(items[nextIdx].id);
  };

  return (
    <div className="mb-4 space-y-2">
      {(groupLabel || activeItem?.desc || contextSlot) && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0 text-slate-500 dark:text-zinc-400">
            {onBackHome && (
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex items-center gap-1 font-medium hover:text-sky-600 dark:hover:text-sky-300 cursor-pointer"
              >
                <Home className="h-3.5 w-3.5" />
                <span>Tổng Quan</span>
              </button>
            )}
            {onBackHome && groupLabel && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
            {groupLabel && (
              <span className="font-semibold text-slate-800 dark:text-zinc-100">{groupLabel}</span>
            )}
            {activeItem?.desc && (
              <span className="hidden md:inline truncate text-slate-500 dark:text-zinc-400">
                — {activeItem.desc}
              </span>
            )}
          </div>
          {contextSlot && <div className="flex items-center gap-2 shrink-0">{contextSlot}</div>}
        </div>
      )}

      <div
        role="tablist"
        aria-label={ariaLabel}
        onKeyDown={handleKeyDown}
        className="flex max-w-full items-center gap-1 overflow-x-auto no-scrollbar rounded-2xl border border-slate-200/90 bg-white/90 p-1 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-[#101520]/90"
      >
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelect(item.id)}
              className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-sky-600 text-white shadow-sm dark:bg-sky-500/25 dark:text-sky-100'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-white/[0.08] dark:hover:text-white'
              }`}
            >
              <span>{item.label}</span>
              {item.badge && (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold leading-none ${
                    active
                      ? 'bg-white/20 text-white dark:bg-sky-300/20 dark:text-sky-100'
                      : BADGE_CLASSES[item.badge] || 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
