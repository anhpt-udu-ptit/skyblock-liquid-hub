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
  AI: 'bg-violet-100 text-violet-800 dark:bg-violet-500/25 dark:text-violet-200',
  Hot: 'bg-amber-100 text-amber-900 dark:bg-amber-500/25 dark:text-amber-200',
  Live: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/25 dark:text-emerald-200',
  New: 'bg-sky-100 text-sky-800 dark:bg-sky-500/25 dark:text-sky-200',
  Mới: 'bg-sky-100 text-sky-800 dark:bg-sky-500/25 dark:text-sky-200',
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
  const activeItem = items.find((i) => i.id === activeId);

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
    <div className="mb-5 space-y-2.5">
      {(groupLabel || contextSlot) && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0 text-slate-600 dark:text-slate-400">
            {onBackHome && (
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex items-center gap-1 font-medium hover:text-sky-700 dark:hover:text-sky-300 cursor-pointer"
              >
                <Home className="h-3.5 w-3.5" />
                <span>Tổng Quan</span>
              </button>
            )}
            {onBackHome && groupLabel && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
            {groupLabel && (
              <span className="font-bold text-slate-900 dark:text-slate-100">{groupLabel}</span>
            )}
            {activeItem?.desc && (
              <span className="hidden md:inline text-slate-500 dark:text-slate-400 truncate max-w-xl">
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
        className="m3-surface-1 flex max-w-full items-center gap-1 overflow-x-auto no-scrollbar rounded-2xl p-1"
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
              className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl px-3.5 py-2 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-sky-600 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white'
              }`}
            >
              <span>{item.label}</span>
              {item.badge && (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold leading-none ${
                    active
                      ? 'bg-white/25 text-white dark:bg-slate-950/25 dark:text-slate-950'
                      : BADGE_CLASSES[item.badge] || 'bg-slate-100 text-slate-800'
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
