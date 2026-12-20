import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { WikiAssetIcon } from '../WikiAssetIcon';
import type { AssetMap } from '../../lib/assetMap';
import type { TabId } from './LiquidGlassNavbar';
import type { WikiDrawerTarget } from './WikiLiveDrawer';

export interface SearchableEntry {
  id: string;
  title: string;
  subtitle: string;
  group: 'island' | 'roadmap' | 'quest' | 'recipe' | 'event' | 'wiki' | 'item';
  tab?: TabId;
  wikiTarget?: WikiDrawerTarget;
}

interface CommandSearchModalProps {
  open: boolean;
  onClose: () => void;
  entries: SearchableEntry[];
  assetMap: AssetMap;
  onNavigateTab: (tab: TabId) => void;
  onOpenWiki: (target: WikiDrawerTarget) => void;
}

const GROUP_LABELS: Record<SearchableEntry['group'], string> = {
  island: 'Đảo',
  roadmap: 'Roadmap',
  quest: 'Nhiệm vụ',
  recipe: 'Công thức',
  event: 'Sự kiện',
  wiki: 'Wiki',
  item: 'Vật phẩm',
};

export function CommandSearchModal({
  open,
  onClose,
  entries,
  assetMap,
  onNavigateTab,
  onOpenWiki,
}: CommandSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 14);
    const matched: SearchableEntry[] = [];
    for (const item of entries) {
      if (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
      ) {
        matched.push(item);
        if (matched.length >= 28) break;
      }
    }
    return matched;
  }, [entries, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const selectEntry = (entry: SearchableEntry) => {
    if (entry.wikiTarget) {
      onOpenWiki(entry.wikiTarget);
    } else if (entry.tab) {
      onNavigateTab(entry.tab);
    }
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (results.length > 0) setActiveIndex((i) => (i + 1) % results.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (results.length > 0) setActiveIndex((i) => (i - 1 + results.length) % results.length);
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        selectEntry(results[activeIndex]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, results, activeIndex]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Tìm kiếm nhanh"
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ duration: 0.16 }}
            className="liquid-glass-surface relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-slate-200 dark:border-white/10 px-5 py-4">
              <Search className="h-5 w-5 text-sky-600 dark:text-sky-300" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm nhanh đảo, NPC, quái, vật phẩm Wiki, công thức, sự kiện..."
                className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 dark:text-white dark:placeholder-zinc-400 outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng tìm kiếm"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[56vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500 dark:text-zinc-400">
                  Không tìm thấy kết quả phù hợp với “{query}”.
                </div>
              ) : (
                <div className="space-y-1">
                  {results.map((entry, idx) => (
                    <button
                      key={entry.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => selectEntry(entry)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        idx === activeIndex
                          ? 'bg-sky-50 ring-1 ring-sky-300/70 dark:bg-sky-500/15 dark:ring-sky-400/40'
                          : 'hover:bg-slate-100 dark:hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <WikiAssetIcon assetMap={assetMap} name={entry.title} size="sm" rounded="lg" />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-slate-900 dark:text-white">
                            {entry.title}
                          </div>
                          <div className="truncate text-xs text-slate-500 dark:text-zinc-400">{entry.subtitle}</div>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-medium tracking-wide text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300">
                        {GROUP_LABELS[entry.group]}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-slate-200/80 px-5 py-2 text-[11px] text-slate-500 dark:border-white/10 dark:text-zinc-400">
              <span>↑↓ Di chuyển • Enter Mở • Esc Đóng</span>
              <span className="font-mono">{results.length} kết quả</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
