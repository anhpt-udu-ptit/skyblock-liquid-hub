import type { SubNavItem } from '../lib/navigation';

interface SectionSubNavProps {
  items: SubNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  ariaLabel?: string;
}

export function SectionSubNav({
  items,
  activeId,
  onSelect,
  ariaLabel = 'Điều hướng mục con',
}: SectionSubNavProps) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="mb-4 inline-flex max-w-full items-center gap-0.5 sm:gap-1 overflow-x-auto no-scrollbar rounded-2xl border border-slate-200 bg-white/85 p-1 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-[#11141c]/85"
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
            className={`shrink-0 whitespace-nowrap rounded-xl px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
              active
                ? 'bg-sky-600 text-white shadow-sm dark:bg-sky-500/25 dark:text-sky-100'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-white/[0.08] dark:hover:text-white'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
