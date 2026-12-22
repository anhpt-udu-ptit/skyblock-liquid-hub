import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Compass, Search, X } from 'lucide-react';
import { WikiAssetIcon } from '../WikiAssetIcon';
import type { AssetMap } from '../../lib/assetMap';
import type { TabId } from './LiquidGlassNavbar';
import type { WikiDrawerTarget } from './WikiLiveDrawer';

export interface SearchableEntry {
  id: string;
  title: string;
  subtitle: string;
  group: 'feature' | 'island' | 'roadmap' | 'quest' | 'recipe' | 'event' | 'wiki' | 'item';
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
  feature: 'Tính năng',
  island: 'Đảo',
  roadmap: 'Roadmap',
  quest: 'Nhiệm vụ',
  recipe: 'Công thức',
  event: 'Sự kiện',
  wiki: 'Wiki',
  item: 'Vật phẩm',
};

const FILTER_CHIPS: Array<{ id: 'ALL' | SearchableEntry['group']; label: string }> = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'feature', label: 'Tính năng' },
  { id: 'item', label: 'Vật phẩm' },
  { id: 'wiki', label: 'Wiki & NPC' },
  { id: 'recipe', label: 'Công thức' },
  { id: 'island', label: 'Đảo' },
  { id: 'quest', label: 'Nhiệm vụ' },
  { id: 'roadmap', label: 'Roadmap' },
];

export function CommandSearchModal({
  open,
  onClose,
  entries,
  assetMap,
  onNavigateTab,
  onOpenWiki,
}: CommandSearchModalProps) {
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'ALL' | SearchableEntry['group']>('ALL');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setGroupFilter('ALL');
      setActiveIndex(0);
    }
  }, [open]);

  const featureShortcuts = useMemo(
    () => entries.filter((e) => e.group === 'feature'),
    [entries]
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q && groupFilter === 'ALL') return [];
    const matched: SearchableEntry[] = [];
    for (const item of entries) {
      if (groupFilter !== 'ALL' && item.group !== groupFilter) continue;
      if (
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
      ) {
        matched.push(item);
        if (matched.length >= 32) break;
      }
    }
    return matched;
  }, [entries, query, groupFilter]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, groupFilter]);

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

  const showLauncher = !query.trim() && groupFilter === 'ALL';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[10vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/45 dark:bg-black/75 backdrop-blur-sm"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Tìm kiếm nhanh và lối tắt chức năng"
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -10 }}
            transition={{ duration: 0.15 }}
            className="liquid-glass-surface relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200/90 shadow-2xl dark:border-slate-700/80"
          >
            <div className="flex items-center gap-3 border-b border-slate-200 dark:border-white/10 px-5 py-3.5">
              <Search className="h-5 w-5 shrink-0 text-sky-600 dark:text-sky-300" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm nhanh tính năng, vật phẩm Wiki, NPC, công thức, đảo, sự kiện..."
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

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-slate-200/80 bg-slate-50/70 px-4 py-2 dark:border-white/10 dark:bg-white/[0.02]">
              {FILTER_CHIPS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setGroupFilter(chip.id)}
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    groupFilter === chip.id
                      ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                      : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-white/10'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <div className="max-h-[58vh] overflow-y-auto p-3">
              {showLauncher ? (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-1.5 px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    <Compass className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                    <span>Lối tắt chức năng nhanh (1-click)</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {featureShortcuts.map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => selectEntry(entry)}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white/80 px-3 py-2.5 text-left transition-colors hover:border-sky-400 hover:bg-sky-50/60 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-sky-400/50 dark:hover:bg-sky-500/10 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
                            {entry.title}
                          </div>
                          <div className="truncate text-[10px] text-slate-500 dark:text-zinc-400">
                            {entry.subtitle}
                          </div>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      </button>
                    ))}
                  </div>
                  <p className="px-2 pt-1 text-[11px] text-slate-400 dark:text-zinc-500">
                    Gõ bất kỳ từ khóa nào (vd: <strong>Hyperion</strong>, <strong>Carpenter</strong>, <strong>Redstone</strong>) để tra cứu nhanh 19,000+ mục Wiki &amp; vật phẩm.
                  </p>
                </div>
              ) : results.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500 dark:text-zinc-400">
                  Không tìm thấy kết quả phù hợp cho &ldquo;{query}&rdquo;.
                </div>
              ) : (
                results.map((entry, idx) => (
                  <button
                    key={entry.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => selectEntry(entry)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      idx === activeIndex
                        ? 'bg-sky-50 text-sky-950 dark:bg-sky-500/20 dark:text-white'
                        : 'hover:bg-slate-100/80 dark:hover:bg-white/5 text-slate-800 dark:text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <WikiAssetIcon assetMap={assetMap} name={entry.title} size="sm" rounded="lg" />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold">{entry.title}</div>
                        <div className="truncate text-xs text-slate-500 dark:text-zinc-400">
                          {entry.subtitle}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-white/15 dark:bg-white/5 dark:text-zinc-300">
                      {GROUP_LABELS[entry.group]}
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
