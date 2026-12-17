import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, MapPin, Search, Skull, UserCheck } from 'lucide-react';
import { CURATED_MOBS } from '../data/curatedMobsItems';
import { ISLANDS } from '../data/islands';
import { formatCoins, type BazaarProduct } from '../lib/hypixelApi';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { CustomSelect } from '../components/liquid-glass/CustomSelect';
import { WikiAssetIcon } from '../components/WikiAssetIcon';
import type { AssetMap } from '../lib/assetMap';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';
import type { TabId } from '../components/liquid-glass/LiquidGlassNavbar';

export interface WikiIndexEntry {
  id: number;
  title: string;
  kind: string;
  categories: string[];
}

export interface HypixelItemEntry {
  id: string;
  name: string;
  tier: string;
  category: string;
  npc_sell_price: number | null;
  soulbound: string | null;
  museum: boolean;
}

interface EncyclopediaViewProps {
  wikiIndex: WikiIndexEntry[];
  hypixelItems: HypixelItemEntry[];
  bazaar: Record<string, BazaarProduct>;
  assetMap: AssetMap;
  onOpenWiki: (target: WikiDrawerTarget) => void;
  onNavigateTab: (tab: TabId) => void;
}

const PAGE_SIZE = 36;

export function EncyclopediaView({
  wikiIndex,
  hypixelItems,
  bazaar,
  assetMap,
  onOpenWiki,
  onNavigateTab,
}: EncyclopediaViewProps) {
  const [mode, setMode] = useState<'curated-mobs' | 'npcs' | 'all-items' | 'all-wiki'>('curated-mobs');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const allCuratedNpcs = useMemo(() => {
    const curated = ISLANDS.flatMap((isl) =>
      isl.npcs.map((npc) => ({
        ...npc,
        islandId: isl.id,
        islandName: isl.name,
        curated: true,
      }))
    );

    const seen = new Set<string>();
    for (const c of curated) {
      seen.add(c.name.toLowerCase());
      seen.add(c.wikiTitle.toLowerCase());
    }

    const wikiNpcs = wikiIndex
      .filter(
        (w) =>
          w.categories.includes('Non-player characters') ||
          w.categories.includes('Merchants')
      )
      .filter((w) => !seen.has(w.title.toLowerCase()))
      .map((w) => ({
        name: w.title,
        role: w.categories.join(', '),
        coords: '',
        services: 'Bấm để xem thông tin chi tiết và vị trí trực tiếp từ Hypixel SkyBlock Wiki.',
        f2pNote: undefined as string | undefined,
        wikiTitle: w.title,
        islandId: 'wiki-other',
        islandName: w.categories.includes('Merchants') ? 'Merchant (Wiki)' : 'Wiki NPC',
        curated: false,
      }));

    return [...curated, ...wikiNpcs];
  }, [wikiIndex]);

  const filteredNpcs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allCuratedNpcs.filter((n) => {
      if (categoryFilter !== 'ALL' && n.islandId !== categoryFilter) return false;
      if (!q) return true;
      return (
        n.name.toLowerCase().includes(q) ||
        n.role.toLowerCase().includes(q) ||
        n.services.toLowerCase().includes(q) ||
        n.islandName.toLowerCase().includes(q)
      );
    });
  }, [allCuratedNpcs, query, categoryFilter]);

  const filteredMobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CURATED_MOBS.filter((m) => {
      if (categoryFilter !== 'ALL' && m.islandId !== categoryFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.islandName.toLowerCase().includes(q) ||
        m.drops.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [query, categoryFilter]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return hypixelItems.filter((item) => {
      if (categoryFilter !== 'ALL' && item.tier !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [hypixelItems, query, categoryFilter]);

  const filteredWiki = useMemo(() => {
    const q = query.trim().toLowerCase();
    return wikiIndex.filter((w) => {
      if (categoryFilter !== 'ALL' && !w.categories.includes(categoryFilter)) return false;
      if (!q) return true;
      return w.title.toLowerCase().includes(q);
    });
  }, [wikiIndex, query, categoryFilter]);

  const totalItemsCount =
    mode === 'npcs'
      ? filteredNpcs.length
      : mode === 'all-items'
      ? filteredItems.length
      : mode === 'all-wiki'
      ? filteredWiki.length
      : 0;
  const totalPages = Math.max(1, Math.ceil(totalItemsCount / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pagedNpcs = useMemo(
    () => filteredNpcs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredNpcs, safePage]
  );

  const pagedItems = useMemo(
    () => filteredItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredItems, safePage]
  );

  const pagedWiki = useMemo(
    () => filteredWiki.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredWiki, safePage]
  );

  const switchMode = (next: typeof mode) => {
    setMode(next);
    setCategoryFilter('ALL');
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <LiquidGlassCard variant="elevated" className="p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Kho Tra Cứu Quái, NPC, Vật Phẩm & Toàn Bộ Wiki
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-300">
              Tra cứu quái/NPC có tọa độ chính xác hoặc duyệt toàn bộ{' '}
              {hypixelItems.length.toLocaleString()} vật phẩm &{' '}
              {wikiIndex.length.toLocaleString()} trang Wiki.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <LiquidGlassButton
              size="sm"
              variant={mode === 'curated-mobs' ? 'primary' : 'secondary'}
              active={mode === 'curated-mobs'}
              onClick={() => switchMode('curated-mobs')}
            >
              <Skull className="h-3.5 w-3.5" />
              <span>Quái & Boss</span>
            </LiquidGlassButton>
            <LiquidGlassButton
              size="sm"
              variant={mode === 'npcs' ? 'primary' : 'secondary'}
              active={mode === 'npcs'}
              onClick={() => switchMode('npcs')}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Danh bạ NPC ({allCuratedNpcs.length})</span>
            </LiquidGlassButton>
            <LiquidGlassButton
              size="sm"
              variant={mode === 'all-items' ? 'primary' : 'secondary'}
              active={mode === 'all-items'}
              onClick={() => switchMode('all-items')}
            >
              <span>Items ({hypixelItems.length})</span>
            </LiquidGlassButton>
            <LiquidGlassButton
              size="sm"
              variant={mode === 'all-wiki' ? 'primary' : 'secondary'}
              active={mode === 'all-wiki'}
              onClick={() => switchMode('all-wiki')}
            >
              <span>Toàn bộ Wiki ({wikiIndex.length})</span>
            </LiquidGlassButton>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-8">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-400" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm tên quái, NPC, vật phẩm, vị trí, đồ rơi..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/30 dark:text-white dark:placeholder-zinc-400"
            />
          </div>

          <div className="sm:col-span-4">
            {(mode === 'curated-mobs' || mode === 'npcs') && (
              <CustomSelect
                value={categoryFilter}
                onChange={(v) => {
                  setCategoryFilter(v);
                  setPage(1);
                }}
                options={[
                  { value: 'ALL', label: 'Mọi đảo' },
                  ...ISLANDS.map((isl) => ({ value: isl.id, label: isl.name })),
                  ...(mode === 'npcs' ? [{ value: 'wiki-other', label: 'NPC khác từ Wiki' }] : []),
                ]}
              />
            )}

            {mode === 'all-items' && (
              <CustomSelect
                value={categoryFilter}
                onChange={(v) => {
                  setCategoryFilter(v);
                  setPage(1);
                }}
                options={[
                  { value: 'ALL', label: 'Mọi độ hiếm' },
                  ...['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC', 'SPECIAL'].map(
                    (t) => ({ value: t, label: t })
                  ),
                ]}
              />
            )}

            {mode === 'all-wiki' && (
              <CustomSelect
                value={categoryFilter}
                onChange={(v) => {
                  setCategoryFilter(v);
                  setPage(1);
                }}
                options={[
                  { value: 'ALL', label: 'Mọi danh mục Wiki' },
                  ...[
                    'Mobs',
                    'Bosses',
                    'Non-player characters',
                    'Merchants',
                    'Items',
                    'Weapons',
                    'Armor',
                    'Accessories',
                    'Minions',
                    'Locations',
                    'Events',
                    'Collections',
                  ].map((c) => ({ value: c, label: c })),
                ]}
              />
            )}
          </div>
        </div>
      </LiquidGlassCard>

      {mode === 'curated-mobs' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredMobs.map((mob) => (
            <LiquidGlassCard key={mob.id} variant="interactive" className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <WikiAssetIcon assetMap={assetMap} name={mob.wikiTitle} size="md" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{mob.name}</h3>
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-sky-700 dark:text-sky-300">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>
                        {mob.islandName} • <code className="text-amber-700 dark:text-amber-200">{mob.coords}</code>
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <LiquidGlassButton size="sm" variant="ghost" onClick={() => onNavigateTab('map')}>
                    Map
                  </LiquidGlassButton>
                  <LiquidGlassButton
                    size="sm"
                    variant="secondary"
                    onClick={() => onOpenWiki({ title: mob.wikiTitle, category: 'Mob' })}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </LiquidGlassButton>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <LiquidGlassBadge label={`HP: ${mob.hp}`} tone="COMMON" />
                <LiquidGlassBadge label={`DMG: ${mob.damage}`} tone="SPECIAL" />
              </div>

              <div className="mt-3 text-xs text-slate-600 dark:text-zinc-300">
                <span className="font-semibold text-slate-800 dark:text-zinc-200">Vật phẩm rơi: </span>
                {mob.drops.join(' • ')}
              </div>

              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200">
                💡 {mob.f2pTip}
              </div>
            </LiquidGlassCard>
          ))}
        </div>
      )}

      {mode === 'npcs' && (
        pagedNpcs.length === 0 ? (
          <LiquidGlassCard className="p-6 text-center text-sm text-slate-500 dark:text-zinc-400">
            Không tìm thấy NPC nào khớp bộ lọc hiện tại.
          </LiquidGlassCard>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {pagedNpcs.map((npc) => (
              <LiquidGlassCard
                key={`${npc.islandId}-${npc.name}`}
                variant="interactive"
                onClick={() => onOpenWiki({ title: npc.wikiTitle, category: 'NPC' })}
                className="cursor-pointer p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <WikiAssetIcon assetMap={assetMap} name={npc.wikiTitle} size="sm" rounded="lg" />
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white">{npc.name}</h3>
                      <div className="text-xs text-sky-700 dark:text-sky-300">{npc.role}</div>
                    </div>
                  </div>
                  <LiquidGlassBadge label={npc.islandName} tone="INFO" />
                </div>
                {npc.coords && (
                  <div className="mt-2 font-mono text-[11px] text-amber-700 dark:text-amber-200">📍 {npc.coords}</div>
                )}
                <p className="mt-2 text-xs text-slate-600 dark:text-zinc-300">{npc.services}</p>
                {npc.f2pNote && (
                  <p className="mt-2 text-[11px] text-emerald-700 dark:text-emerald-300">💡 {npc.f2pNote}</p>
                )}
              </LiquidGlassCard>
            ))}
          </div>
        )
      )}

      {mode === 'all-items' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pagedItems.map((item) => {
            const bz = bazaar[item.id];
            return (
              <LiquidGlassCard
                key={item.id}
                variant="interactive"
                onClick={() =>
                  onOpenWiki({
                    title: item.name,
                    itemId: item.id,
                    tier: item.tier,
                    category: item.category,
                    npcSellPrice: item.npc_sell_price,
                  })
                }
                className="cursor-pointer p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <WikiAssetIcon assetMap={assetMap} name={item.name} size="sm" rounded="lg" />
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-slate-900 dark:text-white">{item.name}</h3>
                      <p className="truncate font-mono text-[11px] text-slate-500 dark:text-zinc-400">{item.id}</p>
                    </div>
                  </div>
                  <LiquidGlassBadge label={item.tier} tone={(item.tier as any) || 'COMMON'} />
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-600 dark:text-zinc-300">
                  <span>{item.category}</span>
                  {bz ? (
                    <span className="font-mono text-emerald-700 dark:text-emerald-300">
                      BZ: {formatCoins(bz.buyPrice)}
                    </span>
                  ) : item.npc_sell_price ? (
                    <span className="font-mono text-amber-700 dark:text-amber-300">
                      NPC: {formatCoins(item.npc_sell_price)}
                    </span>
                  ) : (
                    <span className="text-slate-400 dark:text-zinc-500">Xem Wiki →</span>
                  )}
                </div>
              </LiquidGlassCard>
            );
          })}
        </div>
      )}

      {mode === 'all-wiki' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pagedWiki.map((w) => (
            <LiquidGlassCard
              key={`${w.id}-${w.title}`}
              variant="interactive"
              onClick={() => onOpenWiki({ title: w.title, category: w.categories[0] })}
              className="cursor-pointer p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <WikiAssetIcon assetMap={assetMap} name={w.title} size="sm" rounded="lg" />
                  <h3 className="truncate font-semibold text-slate-900 dark:text-white">{w.title}</h3>
                </div>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-300" />
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {w.categories.map((c) => (
                  <LiquidGlassBadge key={c} label={c} tone="INFO" />
                ))}
              </div>
            </LiquidGlassCard>
          ))}
        </div>
      )}

      {(mode === 'npcs' || mode === 'all-items' || mode === 'all-wiki') && totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <LiquidGlassButton
            size="sm"
            variant="secondary"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Trước</span>
          </LiquidGlassButton>
          <span className="font-mono text-xs text-slate-600 dark:text-zinc-300">
            Trang {safePage} / {totalPages}
          </span>
          <LiquidGlassButton
            size="sm"
            variant="secondary"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            <span>Sau</span>
            <ChevronRight className="h-4 w-4" />
          </LiquidGlassButton>
        </div>
      )}
    </div>
  );
}
