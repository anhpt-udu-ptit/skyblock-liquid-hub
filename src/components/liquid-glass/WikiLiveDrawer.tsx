import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Loader2, Sparkles, TrendingUp, X } from 'lucide-react';
import { fetchWikiSummary, formatCoins, type BazaarProduct, type WikiSummary } from '../../lib/hypixelApi';
import { LiquidGlassButton } from './LiquidGlassButton';
import { LiquidGlassBadge } from './LiquidGlassBadge';

export interface WikiDrawerTarget {
  title: string;
  itemId?: string;
  tier?: string;
  category?: string;
  npcSellPrice?: number | null;
}

interface WikiLiveDrawerProps {
  target: WikiDrawerTarget | null;
  bazaar: Record<string, BazaarProduct>;
  onClose: () => void;
}

export function WikiLiveDrawer({ target, bazaar, onClose }: WikiLiveDrawerProps) {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<WikiSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!target) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setSummary(null);

    fetchWikiSummary(target.title)
      .then((res) => {
        if (!cancelled) setSummary(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Không tải được dữ liệu từ Wiki');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [target]);

  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, onClose]);

  const bzKey = target?.itemId || target?.title.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
  const bzProd = bzKey ? bazaar[bzKey] : undefined;

  return (
    <AnimatePresence>
      {target && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="liquid-glass-surface relative z-10 flex h-full w-full max-w-lg flex-col p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {target.tier && (
                    <LiquidGlassBadge
                      label={target.tier}
                      tone={(target.tier as any) || 'INFO'}
                    />
                  )}
                  {target.category && <LiquidGlassBadge label={target.category} tone="INFO" />}
                </div>
                <h2 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">{target.title}</h2>
                {target.itemId && (
                  <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-zinc-400">ID: {target.itemId}</p>
                )}
              </div>
              <LiquidGlassButton size="sm" variant="ghost" onClick={onClose} aria-label="Đóng">
                <X className="h-4 w-4" />
              </LiquidGlassButton>
            </div>

            <div className="mt-5 flex-1 space-y-5 overflow-y-auto pr-1">
              {(bzProd || target.npcSellPrice != null) && (
                <div className="grid grid-cols-2 gap-3">
                  {bzProd && (
                    <>
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 dark:border-emerald-400/25 dark:bg-emerald-500/10 p-3">
                        <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-300">
                          <TrendingUp className="h-3.5 w-3.5" /> Bazaar Mua Ngay
                        </div>
                        <div className="mt-1 font-mono text-lg font-semibold text-slate-900 dark:text-white">
                          {formatCoins(bzProd.buyPrice)}
                        </div>
                      </div>
                      <div className="rounded-xl border border-sky-200 bg-sky-50 dark:border-sky-400/25 dark:bg-sky-500/10 p-3">
                        <div className="text-xs text-sky-700 dark:text-sky-300">Bazaar Bán Ngay</div>
                        <div className="mt-1 font-mono text-lg font-semibold text-slate-900 dark:text-white">
                          {formatCoins(bzProd.sellPrice)}
                        </div>
                      </div>
                    </>
                  )}
                  {target.npcSellPrice != null && (
                    <div className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-white/5 p-3">
                      <span className="text-xs text-slate-500 dark:text-zinc-400">Giá bán NPC: </span>
                      <span className="font-mono text-sm font-semibold text-amber-700 dark:text-amber-300">
                        {formatCoins(target.npcSellPrice)} coins
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div className="rounded-2xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] p-4">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                  <Sparkles className="h-3.5 w-3.5" /> Dữ liệu trực tiếp từ Hypixel SkyBlock Wiki
                </div>

                {loading && (
                  <div className="flex items-center gap-2 py-8 text-sm text-slate-500 dark:text-zinc-400">
                    <Loader2 className="h-4 w-4 animate-spin text-sky-600 dark:text-sky-400" />
                    Đang tải nội dung trực tiếp từ Wiki...
                  </div>
                )}

                {error && <p className="text-sm text-rose-600 dark:text-rose-300">{error}</p>}

                {summary && (
                  <div className="space-y-4">
                    {summary.thumbnail && (
                      <div className="flex justify-center rounded-xl bg-slate-200/70 dark:bg-black/30 p-3">
                        <img
                          src={summary.thumbnail}
                          alt={summary.title}
                          className="max-h-36 object-contain"
                        />
                      </div>
                    )}
                    <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-zinc-200">
                      {summary.extract}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-200 dark:border-white/10 pt-4">
              <a
                href={
                  summary?.url ||
                  `https://hypixelskyblock.minecraft.wiki/w/${encodeURIComponent(
                    target.title.replace(/ /g, '_')
                  )}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <LiquidGlassButton variant="primary" className="w-full">
                  <span>Mở trang gốc trên Hypixel SkyBlock Wiki</span>
                  <ExternalLink className="h-4 w-4" />
                </LiquidGlassButton>
              </a>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
