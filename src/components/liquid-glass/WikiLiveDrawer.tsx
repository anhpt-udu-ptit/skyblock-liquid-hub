import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Compass, ExternalLink, Hammer, Loader2, Sparkles, TrendingUp, X } from 'lucide-react';
import {
  fetchWikiSummary,
  formatCoins,
  type BazaarProduct,
  type WikiParsedBlock,
  type WikiSummary,
} from '../../lib/hypixelApi';
import { CRAFTING_RECIPES } from '../../data/recipes';
import { findEnchantmentGuide } from '../../data/enchantments';
import { WikiLinkedText } from '../WikiLinkedText';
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
  onSelectTarget?: (target: WikiDrawerTarget) => void;
}

export function WikiLiveDrawer({ target, bazaar, onClose, onSelectTarget }: WikiLiveDrawerProps) {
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

  const enchantGuide = useMemo(
    () => (target ? findEnchantmentGuide(target.title, target.itemId) : null),
    [target]
  );

  const bzKey =
    enchantGuide?.bazaarId ||
    target?.itemId ||
    target?.title.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
  const bzProd = bzKey ? bazaar[bzKey] : undefined;

  const matchedRecipe = useMemo(() => {
    if (!target) return null;
    const tLower = target.title.trim().toLowerCase();
    return (
      CRAFTING_RECIPES.find(
        (r) =>
          (target.itemId && r.outputItemId === target.itemId) ||
          r.wikiTitle.toLowerCase() === tLower ||
          r.name.toLowerCase() === tLower
      ) || null
    );
  }, [target]);

  const renderWikiBlocks = (blocks: WikiParsedBlock[]) => (
    <div className="space-y-3">
      {blocks.map((blk, bIdx) => (
        <div key={bIdx} className="space-y-2">
          {blk.heading && (
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-100">
              {blk.heading}
            </h4>
          )}
          {blk.paragraphs.map((p, pIdx) => (
            <p key={pIdx} className="text-xs leading-relaxed text-slate-700 dark:text-zinc-200">
              {p}
            </p>
          ))}
          {blk.bullets.length > 0 && (
            <ul className="list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-zinc-200">
              {blk.bullets.map((li, lIdx) => (
                <li key={lIdx}>{li}</li>
              ))}
            </ul>
          )}
          {blk.tables.map((tbl, tIdx) => (
            <div
              key={tIdx}
              className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-black/30"
            >
              <table className="w-full text-left text-xs">
                {tbl.headers.some(Boolean) && (
                  <thead className="border-b border-slate-200 bg-slate-100/80 text-[11px] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300">
                    <tr>
                      {tbl.headers.map((h, hIdx) => (
                        <th key={hIdx} className="px-2.5 py-1.5 whitespace-nowrap">
                          {h || '—'}
                        </th>
                      ))}
                    </tr>
                  </thead>
                )}
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {tbl.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-2.5 py-1.5 text-slate-700 dark:text-zinc-200">
                          {cell || '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      ))}
    </div>
  );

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

              {enchantGuide && (
                <div className="rounded-2xl border border-violet-200 bg-violet-50/80 p-4 space-y-2.5 dark:border-violet-400/30 dark:bg-violet-500/10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-800 dark:text-violet-200">
                      <Sparkles className="h-3.5 w-3.5" /> Cách Kiếm Enchantment — {enchantGuide.name}
                    </div>
                    <LiquidGlassBadge label={`${enchantGuide.kind} • Max ${enchantGuide.maxTier}`} tone="EPIC" />
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 text-xs text-slate-700 dark:text-zinc-200 sm:grid-cols-2">
                    <div>
                      <strong>Áp dụng cho:</strong> {enchantGuide.appliesTo}
                    </div>
                    <div>
                      <strong>Yêu cầu:</strong> {enchantGuide.enchantingReq}
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-zinc-200">
                    <strong>Hiệu ứng:</strong> {enchantGuide.effect}
                  </p>
                  <div className="border-t border-violet-200/80 pt-2 dark:border-violet-400/20">
                    <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      Các cách kiếm cụ thể
                    </div>
                    <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700 dark:text-zinc-200">
                      {enchantGuide.howToObtain.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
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

              {summary && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-400/25 dark:bg-emerald-500/[0.08]">
                  <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    <Compass className="h-3.5 w-3.5" /> Cách Kiếm Vật Phẩm (Obtaining)
                  </div>
                  {summary.obtaining.length > 0 ? (
                    renderWikiBlocks(summary.obtaining)
                  ) : (
                    <p className="text-xs text-slate-600 dark:text-zinc-300">
                      Trang Wiki này không có bảng Obtaining riêng. Hãy mở trang gốc bên dưới để xem chi tiết nguồn rơi / cửa hàng.
                    </p>
                  )}
                </div>
              )}

              {matchedRecipe && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-400/25 dark:bg-amber-500/10">
                  <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    <Hammer className="h-3.5 w-3.5" /> Công thức chế tạo nhanh ({matchedRecipe.station})
                  </div>
                  <div className="text-xs text-slate-700 dark:text-zinc-200">
                    <strong>Yêu cầu:</strong> {matchedRecipe.collectionReq}
                    {matchedRecipe.forgeTime ? ` • Thời gian đúc: ${matchedRecipe.forgeTime}` : ''}
                  </div>
                  <ul className="mt-2 space-y-1 text-xs text-slate-700 dark:text-zinc-200">
                    {matchedRecipe.ingredients.map((ing) => (
                      <li key={ing.name}>
                        {onSelectTarget ? (
                          <button
                            type="button"
                            onClick={() => onSelectTarget({ title: ing.name, itemId: ing.bazaarId })}
                            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-left hover:bg-amber-200/60 hover:text-amber-900 dark:hover:bg-amber-400/20 dark:hover:text-amber-200 cursor-pointer"
                          >
                            <span>•</span>
                            <span className="font-mono font-semibold">{ing.count}×</span>
                            <span className="underline decoration-amber-500/40 underline-offset-2">{ing.name}</span>
                          </button>
                        ) : (
                          <span>
                            • <span className="font-mono font-semibold">{ing.count}×</span> {ing.name}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[11px] text-emerald-800 dark:text-emerald-200">
                    💡{' '}
                    {onSelectTarget ? (
                      <WikiLinkedText
                        text={matchedRecipe.f2pNote}
                        onOpenWiki={(t) => onSelectTarget(t)}
                      />
                    ) : (
                      matchedRecipe.f2pNote
                    )}
                  </p>
                </div>
              )}

              {summary && summary.usage.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                  <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                    <BookOpen className="h-3.5 w-3.5" /> Công Dụng & Nâng Cấp (Usage)
                  </div>
                  {renderWikiBlocks(summary.usage)}
                </div>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 border-t border-slate-200 pt-4 sm:grid-cols-2 dark:border-white/10">
              <a
                href={
                  enchantGuide
                    ? `https://hypixelskyblock.minecraft.wiki/w/${encodeURIComponent(
                        enchantGuide.wikiPage
                      )}#${encodeURIComponent(enchantGuide.wikiAnchor)}`
                    : summary?.url ||
                      `https://hypixelskyblock.minecraft.wiki/w/${encodeURIComponent(
                        target.title.replace(/ /g, '_')
                      )}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <LiquidGlassButton variant="primary" className="w-full text-xs">
                  <span>Hypixel SkyBlock Wiki</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </LiquidGlassButton>
              </a>
              <a
                href={
                  summary?.officialWikiUrl ||
                  `https://wiki.hypixel.net/${encodeURIComponent(
                    target.title.replace(/ /g, '_')
                  )}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <LiquidGlassButton variant="secondary" className="w-full text-xs">
                  <span>Official Hypixel Wiki</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </LiquidGlassButton>
              </a>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
