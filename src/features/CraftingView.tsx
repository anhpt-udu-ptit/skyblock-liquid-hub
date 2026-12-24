import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CheckCircle2,
  ChevronRight,
  Circle,
  ExternalLink,
  Flame,
  Hammer,
  Search,
  Swords,
} from 'lucide-react';
import { CRAFTING_RECIPES, resolveRecipeSlotTarget } from '../data/recipes';
import { GEAR_BRANCHES, GEAR_ROADMAP, type GearBranch } from '../data/gearRoadmap';
import { formatCoins, type BazaarProduct } from '../lib/hypixelApi';
import { RANK_CONFIGS, type PlayerRank } from '../lib/rankConfig';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { CustomSelect } from '../components/liquid-glass/CustomSelect';
import { WikiAssetIcon } from '../components/WikiAssetIcon';
import { WikiLinkedText } from '../components/WikiLinkedText';
import type { AssetMap } from '../lib/assetMap';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';

interface CraftingViewProps {
  bazaar: Record<string, BazaarProduct>;
  assetMap: AssetMap;
  selectedRank: PlayerRank;
  onOpenWiki: (target: WikiDrawerTarget) => void;
}

const GEAR_ROADMAP_STORAGE_KEY = 'skyblock_liquid_hub_gear_roadmap_v1';
const VALID_GEAR_IDS = new Set(GEAR_ROADMAP.map((g) => g.id));

export function CraftingView({ bazaar, assetMap, selectedRank, onOpenWiki }: CraftingViewProps) {
  const [subTab, setSubTab] = useState<'recipes' | 'gear-roadmap'>('recipes');
  const [selectedId, setSelectedId] = useState(CRAFTING_RECIPES[0].id);
  const [query, setQuery] = useState('');
  const [stationFilter, setStationFilter] = useState<'ALL' | '3x3 Crafting Table' | 'Dwarven Forge'>('ALL');
  const [tierFilter, setTierFilter] = useState<string>('ALL');
  const [catFilter, setCatFilter] = useState<string>('ALL');

  // Gear Roadmap states
  const [branchFilter, setBranchFilter] = useState<'ALL' | GearBranch>('ALL');
  const [gearTypeFilter, setGearTypeFilter] = useState<string>('ALL');
  const [gearSort, setGearSort] = useState<'levelAsc' | 'levelDesc'>('levelAsc');
  const [ownedGearIds, setOwnedGearIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(GEAR_ROADMAP_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return new Set(parsed.map(String).filter((id) => VALID_GEAR_IDS.has(id)));
        }
      }
    } catch {
      // ignore
    }
    return new Set();
  });

  useEffect(() => {
    try {
      localStorage.setItem(GEAR_ROADMAP_STORAGE_KEY, JSON.stringify(Array.from(ownedGearIds)));
    } catch {
      // ignore
    }
  }, [ownedGearIds]);

  const toggleOwnedGear = (id: string) => {
    setOwnedGearIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const rankCfg = RANK_CONFIGS[selectedRank];

  const filteredGear = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GEAR_ROADMAP.filter((g) => {
      if (branchFilter !== 'ALL' && g.branch !== branchFilter) return false;
      if (gearTypeFilter !== 'ALL' && g.itemType !== gearTypeFilter) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.stage.toLowerCase().includes(q) ||
        g.requirement.toLowerCase().includes(q) ||
        g.craftOrObtain.toLowerCase().includes(q)
      );
    }).sort((a, b) =>
      gearSort === 'levelAsc' ? a.levelRank - b.levelRank : b.levelRank - a.levelRank
    );
  }, [branchFilter, gearTypeFilter, gearSort, query]);

  const filteredRecipes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CRAFTING_RECIPES.filter((r) => {
      if (stationFilter !== 'ALL' && r.station !== stationFilter) return false;
      if (tierFilter !== 'ALL' && r.tierTag !== tierFilter) return false;
      if (catFilter !== 'ALL' && r.category !== catFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.collectionReq.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [query, stationFilter, tierFilter, catFilter]);

  const selected = useMemo(
    () =>
      filteredRecipes.find((r) => r.id === selectedId) ??
      filteredRecipes[0] ??
      CRAFTING_RECIPES[0],
    [filteredRecipes, selectedId]
  );

  const totalCraftCost = useMemo(() => {
    let sum = 0;
    let hasKnownPrice = false;
    for (const ing of selected.ingredients) {
      if (ing.bazaarId && bazaar[ing.bazaarId]) {
        sum += bazaar[ing.bazaarId].buyPrice * ing.count;
        hasKnownPrice = true;
      }
    }
    return hasKnownPrice ? sum : null;
  }, [selected, bazaar]);

  const outputBzPrice =
    selected.outputItemId && bazaar[selected.outputItemId]
      ? bazaar[selected.outputItemId].buyPrice
      : null;

  const craftDiff =
    totalCraftCost != null && outputBzPrice != null ? outputBzPrice - totalCraftCost : null;

  return (
    <div className="space-y-5">
      <LiquidGlassCard variant="elevated" className="p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Chế Tạo & Roadmap Vũ Khí / Trang Bị
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-400">
              {CRAFTING_RECIPES.length} công thức 3×3 & Forge + Lộ trình nâng cấp trang bị theo từng cấp độ cho Rank{' '}
              <strong className="text-sky-700 dark:text-sky-300">{rankCfg.label}</strong>.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <LiquidGlassButton
              size="sm"
              variant={subTab === 'recipes' ? 'primary' : 'secondary'}
              active={subTab === 'recipes'}
              onClick={() => setSubTab('recipes')}
            >
              <Hammer className="h-3.5 w-3.5" />
              <span>Công Thức (3×3 & Forge)</span>
            </LiquidGlassButton>
            <LiquidGlassButton
              size="sm"
              variant={subTab === 'gear-roadmap' ? 'primary' : 'secondary'}
              active={subTab === 'gear-roadmap'}
              onClick={() => setSubTab('gear-roadmap')}
            >
              <Swords className="h-3.5 w-3.5" />
              <span>Roadmap Vũ Khí & Trang Bị</span>
            </LiquidGlassButton>
          </div>
        </div>

        {subTab === 'recipes' ? (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(['ALL', '3x3 Crafting Table', 'Dwarven Forge'] as const).map((st) => (
                <LiquidGlassButton
                  key={st}
                  size="sm"
                  variant={stationFilter === st ? 'primary' : 'secondary'}
                  active={stationFilter === st}
                  onClick={() => setStationFilter(st)}
                >
                  {st === 'ALL' ? 'Tất cả trạm' : st === '3x3 Crafting Table' ? 'Bàn 3×3' : 'Forge'}
                </LiquidGlassButton>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="relative sm:col-span-6">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm tên công thức, nguyên liệu hoặc Collection..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/30 dark:text-white dark:placeholder-zinc-400"
                />
              </div>
              <div className="sm:col-span-3">
                <CustomSelect
                  value={tierFilter}
                  onChange={setTierFilter}
                  options={[
                    { value: 'ALL', label: 'Mọi giai đoạn' },
                    { value: 'Early / F2P', label: 'Early / F2P' },
                    { value: 'Mid Game', label: 'Mid Game' },
                    { value: 'Late / Endgame', label: 'Cuối game / Hậu kỳ' },
                  ]}
                />
              </div>
              <div className="sm:col-span-3">
                <CustomSelect
                  value={catFilter}
                  onChange={setCatFilter}
                  options={[
                    { value: 'ALL', label: 'Mọi loại đồ' },
                    { value: 'Weapon', label: 'Vũ khí (Weapon)' },
                    { value: 'Armor', label: 'Giáp (Armor)' },
                    { value: 'Tool & Minion', label: 'Công cụ & Minion' },
                    { value: 'Accessory & Utility', label: 'Phụ kiện & Tiện ích' },
                    { value: 'Forge', label: 'Đồ Forge' },
                  ]}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="relative sm:col-span-4">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm vũ khí, giáp, công cụ (vd: Juju, Hyperion, Divan)..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/30 dark:text-white dark:placeholder-zinc-400"
              />
            </div>
            <div className="sm:col-span-3">
              <CustomSelect
                value={branchFilter}
                onChange={setBranchFilter}
                options={[
                  { value: 'ALL', label: 'Tất cả 6 nhánh nghề' },
                  ...GEAR_BRANCHES.map((b) => ({ value: b.id, label: b.label })),
                ]}
              />
            </div>
            <div className="sm:col-span-2">
              <CustomSelect
                value={gearTypeFilter}
                onChange={setGearTypeFilter}
                options={[
                  { value: 'ALL', label: 'Mọi loại' },
                  { value: 'Vũ khí', label: 'Vũ khí' },
                  { value: 'Giáp', label: 'Giáp' },
                  { value: 'Công cụ', label: 'Công cụ' },
                ]}
              />
            </div>
            <div className="sm:col-span-3">
              <CustomSelect
                value={gearSort}
                onChange={setGearSort}
                options={[
                  { value: 'levelAsc', label: 'Sắp xếp cấp độ: Thấp → Cao' },
                  { value: 'levelDesc', label: 'Sắp xếp cấp độ: Cao → Thấp' },
                ]}
              />
            </div>
          </div>
        )}
      </LiquidGlassCard>

      {subTab === 'gear-roadmap' ? (
        <div className="space-y-4">
          <LiquidGlassCard className="flex flex-wrap items-center justify-between gap-2 p-4 text-xs">
            <span className="text-slate-700 dark:text-zinc-200">
              <strong className="text-sky-700 dark:text-sky-300">
                Đã sở hữu / chế tạo {ownedGearIds.size}/{GEAR_ROADMAP.length} trang bị
              </strong>{' '}
              • {rankCfg.quickCraft ? 'Rank của bạn đã mở Quick Craft giúp chế tạo nhanh hơn.' : 'Gợi ý: Non-Rank nên dùng Personal Compactor 4000 khi gom nguyên liệu.'}
            </span>
            <button
              type="button"
              onClick={() => setGearSort((s) => (s === 'levelAsc' ? 'levelDesc' : 'levelAsc'))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-white/5 dark:text-zinc-200 cursor-pointer"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-sky-600 dark:text-sky-300" />
              <span>{gearSort === 'levelAsc' ? 'Đang xếp: Thấp → Cao' : 'Đang xếp: Cao → Thấp'}</span>
            </button>
          </LiquidGlassCard>

          {filteredGear.length === 0 ? (
            <LiquidGlassCard className="p-6 text-center text-sm text-slate-500 dark:text-zinc-400">
              Không tìm thấy trang bị nào khớp bộ lọc hiện tại.
            </LiquidGlassCard>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredGear.map((g) => {
                const owned = ownedGearIds.has(g.id);
                const bz = g.bazaarId ? bazaar[g.bazaarId] : undefined;
                return (
                  <LiquidGlassCard
                    key={g.id}
                    className={`flex flex-col justify-between p-5 transition-all ${
                      owned
                        ? 'border-emerald-300 bg-emerald-50/70 opacity-85 dark:border-emerald-400/25 dark:bg-emerald-500/[0.06]'
                        : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => toggleOwnedGear(g.id)}
                          className="flex flex-1 items-start gap-3 text-left cursor-pointer"
                        >
                          {owned ? (
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-400 dark:text-zinc-400" />
                          )}
                          <WikiAssetIcon assetMap={assetMap} name={g.wikiTitle} size="md" />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <LiquidGlassBadge label={g.stage} tone="INFO" />
                              <LiquidGlassBadge label={g.tier} tone={g.tier} />
                              <LiquidGlassBadge label={g.itemType} tone="COMMON" />
                            </div>
                            <h3
                              className={`mt-1.5 font-display text-base font-bold ${
                                owned ? 'line-through text-slate-400 dark:text-zinc-400' : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {g.name}
                            </h3>
                          </div>
                        </button>

                        <LiquidGlassButton
                          size="sm"
                          variant="ghost"
                          onClick={() => onOpenWiki({ title: g.wikiTitle, tier: g.tier })}
                          aria-label={`Mở Wiki ${g.name}`}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </LiquidGlassButton>
                      </div>

                      <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-zinc-300">
                        <div>
                          <strong className="text-amber-700 dark:text-amber-300">• Yêu cầu:</strong> {g.requirement}
                        </div>
                        <div>
                          <strong className="text-slate-900 dark:text-white">• Cách chế tạo / kiếm:</strong>{' '}
                          <WikiLinkedText text={g.craftOrObtain} onOpenWiki={onOpenWiki} />
                        </div>
                        {bz && (
                          <div className="font-mono text-emerald-700 dark:text-emerald-300">
                            • Nguyên liệu ({g.bazaarId}): {formatCoins(bz.buyPrice)} coins/cái
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-[11px] text-emerald-900 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200">
                      💡 <WikiLinkedText text={g.allRankTip} onOpenWiki={onOpenWiki} />
                    </div>
                  </LiquidGlassCard>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recipe List */}
        <div className="max-h-[580px] space-y-2 overflow-y-auto pr-1 lg:col-span-4">
          {filteredRecipes.length === 0 ? (
            <LiquidGlassCard className="p-5 text-center text-sm text-slate-500 dark:text-zinc-400">
              Không tìm thấy công thức khớp bộ lọc.
            </LiquidGlassCard>
          ) : (
            filteredRecipes.map((r) => {
              const active = r.id === selected.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedId(r.id)}
                  className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-sky-500 bg-sky-50 text-slate-900 dark:border-sky-400/60 dark:bg-sky-500/20 dark:text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300 dark:border-white/10 dark:bg-[#141821]/70 dark:text-zinc-300 dark:hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <WikiAssetIcon assetMap={assetMap} name={r.wikiTitle} size="sm" rounded="lg" />
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-sm">{r.name}</div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-400">
                        <span>{r.tierTag}</span>
                        <span>•</span>
                        <span className="truncate">{r.collectionReq}</span>
                      </div>
                    </div>
                  </div>
                  {r.station === 'Dwarven Forge' ? (
                    <Flame className="h-4 w-4 shrink-0 text-amber-500 dark:text-amber-400" />
                  ) : (
                    <Hammer className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-300" />
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Recipe Viewer */}
        <LiquidGlassCard variant="elevated" className="p-6 lg:col-span-8">
          {filteredRecipes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-2">
              <Hammer className="h-8 w-8 text-slate-400 dark:text-zinc-500" />
              <div className="font-display text-lg font-bold text-slate-800 dark:text-zinc-100">
                Không tìm thấy công thức phù hợp
              </div>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Thử đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc trạm chế tạo / giai đoạn / danh mục.
              </p>
            </div>
          ) : (
          <>
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-white/10">
            <div className="flex items-center gap-3.5">
              <WikiAssetIcon assetMap={assetMap} name={selected.wikiTitle} size="lg" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <LiquidGlassBadge label={selected.station} tone="INFO" />
                  <LiquidGlassBadge
                    label={selected.tierTag}
                    tone={selected.tierTag === 'Early / F2P' ? 'F2P' : selected.tierTag === 'Mid Game' ? 'EPIC' : 'LEGENDARY'}
                  />
                  <LiquidGlassBadge label={selected.collectionReq} tone="COMMON" />
                </div>
                <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {selected.name}
                </h2>
              </div>
            </div>
            <LiquidGlassButton
              size="sm"
              variant="secondary"
              onClick={() =>
                onOpenWiki({ title: selected.wikiTitle, itemId: selected.outputItemId })
              }
            >
              <span>Xem trên Wiki</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </LiquidGlassButton>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {selected.grid ? (
              <div>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Lưới Crafting Table 3×3
                </div>
                <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-slate-100 p-3 dark:border-white/15 dark:bg-black/40">
                  {selected.grid.map((slot, idx) => {
                    const slotTarget = resolveRecipeSlotTarget(slot, selected.ingredients);
                    const slotContent = slot ? (
                      <>
                        <WikiAssetIcon
                          assetMap={assetMap}
                          name={slot.label}
                          size="sm"
                          rounded="md"
                          className="border-0 bg-transparent p-0"
                        />
                        <span className="mt-0.5 line-clamp-1 text-[10px] font-medium leading-tight">
                          {slot.label}
                        </span>
                        <span className="font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                          ×{slot.count}
                        </span>
                      </>
                    ) : (
                      <span className="text-[10px]">—</span>
                    );

                    if (slotTarget) {
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => onOpenWiki(slotTarget)}
                          title={`Xem cách kiếm ${slotTarget.title}`}
                          className="flex aspect-square flex-col items-center justify-center rounded-xl border border-sky-300 bg-white p-1.5 text-center text-slate-900 transition-colors hover:border-sky-500 hover:bg-sky-50/70 dark:border-sky-400/35 dark:bg-sky-500/10 dark:text-white dark:hover:border-sky-300/60 dark:hover:bg-sky-500/20 cursor-pointer"
                        >
                          {slotContent}
                        </button>
                      );
                    }

                    return (
                      <div
                        key={idx}
                        className="flex aspect-square flex-col items-center justify-center rounded-xl border border-slate-200/70 bg-slate-50 p-1.5 text-center text-slate-400 dark:border-white/5 dark:bg-white/[0.02] dark:text-zinc-600"
                      >
                        {slotContent}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex flex-col justify-center rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-400/25 dark:bg-amber-500/10">
                <div className="flex items-center gap-2 text-sm font-semibold text-amber-800 dark:text-amber-300">
                  <Flame className="h-5 w-5" /> Dwarven Forge
                </div>
                <p className="mt-2 text-sm text-slate-700 dark:text-zinc-200">
                  Thời gian đúc: <strong className="text-slate-900 dark:text-white">{selected.forgeTime}</strong>
                </p>
                <p className="mt-2 text-xs text-slate-600 dark:text-zinc-300">
                  Vị trí: The Forge (0, 148, -69) tại Dwarven Mines.
                </p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  <span>Tổng nguyên liệu cần gom</span>
                  <span className="text-[10px] font-normal normal-case tracking-normal text-sky-700 dark:text-sky-300">
                    Nhấn vào vật phẩm để xem nơi kiếm
                  </span>
                </div>
                <div className="space-y-2">
                  {selected.ingredients.map((ing) => {
                    const price =
                      ing.bazaarId && bazaar[ing.bazaarId]
                        ? bazaar[ing.bazaarId].buyPrice * ing.count
                        : null;
                    return (
                      <button
                        key={ing.name}
                        type="button"
                        onClick={() => onOpenWiki({ title: ing.name, itemId: ing.bazaarId })}
                        title={`Xem chi tiết nơi kiếm ${ing.name}`}
                        className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-sm transition-colors hover:border-sky-400 hover:bg-sky-50/70 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-sky-400/40 dark:hover:bg-sky-500/10 cursor-pointer"
                      >
                        <span className="flex items-center gap-2 text-slate-900 dark:text-white">
                          <WikiAssetIcon assetMap={assetMap} name={ing.name} size="xs" rounded="md" />
                          <span>
                            <strong className="font-mono text-sky-700 dark:text-sky-300">{ing.count}×</strong>{' '}
                            {ing.name}
                          </span>
                        </span>
                        <span className="flex items-center gap-1.5 font-mono text-xs text-amber-700 dark:text-amber-300">
                          <span>{price != null ? `${formatCoins(price)} coins` : 'Tự farm / AH'}</span>
                          <ChevronRight className="h-3.5 w-3.5 text-slate-400 dark:text-zinc-500" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {totalCraftCost != null && (
                <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 space-y-1.5 dark:border-sky-400/25 dark:bg-sky-500/10">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-sky-800 dark:text-sky-200">Chi phí nguyên liệu (BZ):</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {formatCoins(totalCraftCost)} coins
                    </span>
                  </div>
                  {outputBzPrice != null && (
                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-zinc-300">
                      <span>Giá mua thẳng thành phẩm:</span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-300">
                        {formatCoins(outputBzPrice)} coins
                      </span>
                    </div>
                  )}
                  {craftDiff != null && (
                    <div className="flex items-center justify-between border-t border-sky-200 pt-1.5 text-xs dark:border-white/10">
                      <span className="text-slate-600 dark:text-zinc-300">So sánh tự Craft:</span>
                      <span
                        className={`font-mono font-semibold ${
                          craftDiff >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {craftDiff >= 0
                          ? `Rẻ hơn ${formatCoins(craftDiff)} coins`
                          : `Đắt hơn ${formatCoins(Math.abs(craftDiff))} coins`}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200">
                💡 Mẹo chế tạo: <WikiLinkedText text={selected.f2pNote} onOpenWiki={onOpenWiki} />
              </div>
            </div>
          </div>
          </>
          )}
        </LiquidGlassCard>
        </div>
      )}
    </div>
  );
}
