import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  LayoutGrid,
  List,
  Lock,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { CustomSelect } from '../components/liquid-glass/CustomSelect';
import { WikiAssetIcon } from '../components/WikiAssetIcon';
import { WikiLinkedText } from '../components/WikiLinkedText';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';
import type { AssetMap } from '../lib/assetMap';
import { formatCoins, type BazaarProduct } from '../lib/hypixelApi';
import type { SyncedPlayerProfile } from '../lib/playerApi';
import { levelsFromProfile } from '../lib/itemRequirements';
import type { NavTarget } from '../lib/navigation';
import {
  TIER_CATEGORIES,
  TIER_CONTEXTS,
  TIER_LIST_ITEMS,
  TIER_META,
  TIER_ORDER,
  TIER_STAGES,
  type TierCategory,
  type TierContext,
  type TierListItem,
  type TierRank,
  type TierStage,
} from '../data/tierList';
import {
  checkTierItemEligibility,
  filterAndGroupTierList,
} from '../lib/tierListEngine';

interface TierListViewProps {
  assetMap: AssetMap;
  bazaar: Record<string, BazaarProduct>;
  syncedProfile: SyncedPlayerProfile | null;
  onOpenWiki: (target: WikiDrawerTarget) => void;
  onNavigateTab: (tab: NavTarget) => void;
}

const CATEGORY_SHORT_MAP: Record<TierCategory, string> = {
  weapons: 'Vũ khí',
  armor: 'Giáp',
  equipment: 'Trang bị',
  pets: 'Pet',
  arrows: 'Mũi tên',
  tools: 'Công cụ',
  utility: 'Hỗ trợ',
};

const RARITY_TONE_MAP: Record<
  TierListItem['rarity'],
  'COMMON' | 'UNCOMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'MYTHIC' | 'DIVINE' | 'SPECIAL'
> = {
  COMMON: 'COMMON',
  UNCOMMON: 'UNCOMMON',
  RARE: 'RARE',
  EPIC: 'EPIC',
  LEGENDARY: 'LEGENDARY',
  MYTHIC: 'MYTHIC',
  DIVINE: 'DIVINE',
  SPECIAL: 'SPECIAL',
};

export function TierListView({
  assetMap,
  bazaar,
  syncedProfile,
  onOpenWiki,
  onNavigateTab,
}: TierListViewProps) {
  const [category, setCategory] = useState<TierCategory | 'all'>('all');
  const [context, setContext] = useState<TierContext>('all');
  const [tierFilter, setTierFilter] = useState<TierRank | 'all'>('all');
  const [stage, setStage] = useState<TierStage | 'all'>('all');
  const [query, setQuery] = useState('');
  const [onlyEligible, setOnlyEligible] = useState(false);
  const [viewMode, setViewMode] = useState<'board' | 'table'>('board');
  const [selectedItem, setSelectedItem] = useState<TierListItem | null>(null);

  const playerLevels = useMemo(
    () => levelsFromProfile(syncedProfile),
    [syncedProfile]
  );

  const result = useMemo(
    () =>
      filterAndGroupTierList(
        TIER_LIST_ITEMS,
        { category, context, tier: tierFilter, stage, query, onlyEligible },
        playerLevels
      ),
    [category, context, tierFilter, stage, query, onlyEligible, playerLevels]
  );

  const hasActiveFilter =
    category !== 'all' ||
    context !== 'all' ||
    tierFilter !== 'all' ||
    stage !== 'all' ||
    query.trim().length > 0 ||
    onlyEligible;

  const resetFilters = () => {
    setCategory('all');
    setContext('all');
    setTierFilter('all');
    setStage('all');
    setQuery('');
    setOnlyEligible(false);
  };

  const sPlusPlusPlusCount = result.countsByTier['S+++'];

  const openWikiForItem = (item: TierListItem) => {
    onOpenWiki({
      title: item.wikiTitle,
      itemId: item.bazaarId,
      tier: item.rarity,
      category: CATEGORY_SHORT_MAP[item.category],
    });
  };

  const renderDetailContent = (item: TierListItem) => {
    const meta = TIER_META[item.tier];
    const elig = checkTierItemEligibility(item, playerLevels);
    const bz = item.bazaarId ? bazaar[item.bazaarId] : undefined;

    return (
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <WikiAssetIcon assetMap={assetMap} name={item.wikiTitle} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-extrabold tracking-wide ${meta.badgeClass}`}
              >
                {item.tier}
              </span>
              <LiquidGlassBadge label={item.rarity} tone={RARITY_TONE_MAP[item.rarity]} />
              <LiquidGlassBadge label={CATEGORY_SHORT_MAP[item.category]} tone="INFO" />
            </div>
            <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
              {item.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {item.stage === 'Early'
                ? 'Đầu game'
                : item.stage === 'Mid'
                ? 'Giữa game'
                : item.stage === 'Late'
                ? 'Cuối game'
                : 'Hậu kỳ (Endgame)'}{' '}
              • {meta.tagline}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedItem(null)}
            aria-label="Đóng chi tiết"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-white/[0.04]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Giá tham khảo
            </div>
            <div className="mt-0.5 font-mono text-sm font-bold text-amber-700 dark:text-amber-300">
              {bz ? `${formatCoins(bz.buyPrice)} (BZ Live)` : item.priceEstimate}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-white/[0.04]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Yêu cầu cấp độ
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-zinc-100">
              {elig.eligible ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Lock className="h-3.5 w-3.5 shrink-0 text-rose-500 dark:text-rose-400" />
              )}
              <span className="truncate">{item.requirement.label}</span>
            </div>
          </div>
        </div>

        {!elig.eligible && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-200">
            <div className="font-semibold">
              {syncedProfile
                ? `Hồ sơ ${syncedProfile.username} chưa đủ cấp:`
                : 'Theo cấp độ mặc định, bạn còn thiếu:'}
            </div>
            <ul className="mt-1 list-disc pl-4 space-y-0.5">
              {elig.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="space-y-2.5 text-xs leading-relaxed text-slate-700 dark:text-zinc-300">
          <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
            <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Chỉ số nổi bật
            </div>
            <div className="font-medium text-slate-900 dark:text-zinc-100">{item.keyStats}</div>
          </div>

          <div className="rounded-xl border border-sky-200 bg-sky-50/70 px-3 py-2.5 dark:border-sky-400/20 dark:bg-sky-500/10">
            <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
              Vì sao xếp bậc {item.tier}?
            </div>
            <div>{item.whyTier}</div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
            <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Cách kiếm (bấm chữ xanh xem chi tiết)
            </div>
            <WikiLinkedText text={item.howToGet} onOpenWiki={onOpenWiki} />
          </div>

          {item.recommendedEnchants && (
            <div className="rounded-xl border border-violet-200 bg-violet-50/60 px-3 py-2.5 dark:border-violet-400/20 dark:bg-violet-500/10">
              <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-violet-800 dark:text-violet-300">
                Enchant / Reforge / Held Item khuyên dùng
              </div>
              <WikiLinkedText text={item.recommendedEnchants} onOpenWiki={onOpenWiki} />
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <LiquidGlassButton
            size="sm"
            variant="primary"
            className="flex-1 justify-center"
            onClick={() => openWikiForItem(item)}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Xem Wiki &amp; Công thức</span>
          </LiquidGlassButton>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <LiquidGlassCard variant="elevated" className="p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <LiquidGlassBadge label="Meta Tier S+++ → F" tone="SPECIAL" />
              <LiquidGlassBadge
                label={`${TIER_LIST_ITEMS.length} mục đã xếp hạng`}
                tone="DIVINE"
              />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl flex items-center gap-2.5">
              <Trophy className="h-7 w-7 shrink-0 text-amber-500" />
              <span>Bảng Xếp Hạng Vật Phẩm SkyBlock</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-300">
              Đánh giá từ <strong>S+++</strong> (đỉnh meta) xuống <strong>F</strong> (lỗi thời) cho
              vũ khí, giáp, trang bị 4 món, thú cưng (Pet), mũi tên Jax, công cụ và vật phẩm hỗ trợ.
              Bấm vào từng món để xem cách kiếm, chỉ số &amp; Enchant tối ưu.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:w-[390px] shrink-0">
            <div className="rounded-2xl border border-slate-200 bg-white/80 p-3 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                Đang hiển thị
              </div>
              <div className="mt-0.5 font-display text-xl font-bold text-slate-900 dark:text-white">
                {result.filtered.length}
              </div>
            </div>
            <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-3 dark:border-rose-500/25 dark:bg-rose-500/10">
              <div className="text-[11px] font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1">
                <Sparkles className="h-3 w-3" /> S+++ Meta
              </div>
              <div className="mt-0.5 font-display text-xl font-bold text-rose-700 dark:text-rose-200">
                {sPlusPlusPlusCount}
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3 dark:border-emerald-500/25 dark:bg-emerald-500/10">
              <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                Đủ cấp dùng
              </div>
              <div className="mt-0.5 font-display text-xl font-bold text-emerald-700 dark:text-emerald-200">
                {result.eligibleCount}
              </div>
            </div>
          </div>
        </div>

        {!syncedProfile && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2 text-xs text-sky-900 dark:border-sky-400/25 dark:bg-sky-500/10 dark:text-sky-200">
            <span className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 shrink-0" />
              Đồng bộ tài khoản Minecraft (IGN) để lọc chính xác những món bạn <strong>đã đủ cấp sử dụng</strong>.
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('profile')}
              className="rounded-lg border border-sky-300 bg-white px-2.5 py-1 font-semibold text-sky-700 hover:bg-sky-100 dark:border-sky-400/40 dark:bg-sky-500/20 dark:text-sky-100 cursor-pointer"
            >
              Đồng bộ IGN
            </button>
          </div>
        )}
      </LiquidGlassCard>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {TIER_CATEGORIES.map((cat) => {
          const active = category === cat.id;
          const count = result.countsByCategory[cat.id] ?? 0;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'border-sky-500 bg-sky-600 text-white shadow-sm dark:border-sky-400 dark:bg-sky-500'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:text-sky-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-sky-400/40'
              }`}
            >
              <span>{cat.shortLabel}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-zinc-300'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <LiquidGlassCard className="p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-12 xl:items-center">
          <div className="relative xl:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên món, enchant, cách kiếm..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-white/15 dark:bg-[#161a24] dark:text-white dark:placeholder:text-zinc-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Xóa từ khóa"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <CustomSelect
            value={tierFilter}
            onChange={setTierFilter}
            className="xl:col-span-2"
            options={[
              { value: 'all', label: 'Tất cả Tier (S+++ → F)' },
              ...TIER_ORDER.map((t) => ({ value: t, label: `Tier ${t}` })),
            ]}
          />

          <CustomSelect
            value={context}
            onChange={setContext}
            className="xl:col-span-2"
            options={TIER_CONTEXTS.map((c) => ({ value: c.id, label: c.label }))}
          />

          <CustomSelect
            value={stage}
            onChange={setStage}
            className="xl:col-span-2"
            options={TIER_STAGES.map((s) => ({ value: s.id, label: s.label }))}
          />

          <div className="flex items-center gap-2 xl:col-span-2 xl:justify-end">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/10 dark:bg-white/[0.05]">
              <button
                type="button"
                onClick={() => setViewMode('board')}
                title="Chế độ Bảng Tier (S+++ → F)"
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'board'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-sky-500/25 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Tier</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                title="Chế độ Bảng Chi Tiết"
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-sky-500/25 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>Bảng</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3 dark:border-white/10">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-zinc-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyEligible}
              onChange={(e) => setOnlyEligible(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <span>
              Chỉ hiện đồ đủ cấp dùng
              {syncedProfile ? ` (${syncedProfile.username})` : ' (theo mức mặc định)'}
            </span>
          </label>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-sky-300 hover:text-sky-700 dark:border-white/15 dark:bg-white/[0.05] dark:text-zinc-200 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Đặt lại lọc</span>
            </button>
          )}
        </div>
      </LiquidGlassCard>

      {/* Main Content */}
      {result.filtered.length === 0 ? (
        <LiquidGlassCard className="p-10 text-center space-y-3">
          <div className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Không tìm thấy vật phẩm khớp bộ lọc
          </div>
          <p className="text-sm text-slate-600 dark:text-zinc-400">
            Thử đổi danh mục, hoạt động, tắt lọc cấp độ hoặc xóa từ khóa tìm kiếm.
          </p>
          <LiquidGlassButton size="sm" variant="primary" onClick={resetFilters}>
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Đặt lại bộ lọc</span>
          </LiquidGlassButton>
        </LiquidGlassCard>
      ) : viewMode === 'board' ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          {/* Tier Rows */}
          <div className={`space-y-3 ${selectedItem ? 'xl:col-span-8' : 'xl:col-span-12'}`}>
            {result.groupedByTier.map((group) => {
              const meta = TIER_META[group.tier];
              return (
                <div
                  key={group.tier}
                  className={`flex flex-col sm:flex-row overflow-hidden rounded-2xl border bg-white/90 shadow-sm dark:bg-[#141923]/95 ${meta.rowBorderClass}`}
                >
                  {/* Tier Rail */}
                  <div
                    className={`flex sm:flex-col items-center justify-between sm:justify-center gap-1 px-4 py-2.5 sm:py-4 sm:w-[116px] shrink-0 text-center ${meta.railClass}`}
                  >
                    <div className="font-display text-2xl sm:text-[26px] font-black tracking-tight leading-none">
                      {meta.label}
                    </div>
                    <div className="text-[10px] font-semibold opacity-90 sm:mt-1">
                      {group.items.length} món
                    </div>
                    <div className="hidden sm:block text-[10px] leading-tight opacity-85 mt-0.5">
                      {meta.tagline}
                    </div>
                  </div>

                  {/* Items Grid */}
                  <div className="flex-1 p-2.5 sm:p-3 grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                    {group.items.map((item) => {
                      const elig = checkTierItemEligibility(item, playerLevels);
                      const isSelected = selectedItem?.id === item.id;
                      const bz = item.bazaarId ? bazaar[item.bazaarId] : undefined;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedItem(item)}
                          className={`group flex flex-col justify-between gap-2 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-400/40 dark:border-sky-400 dark:bg-sky-500/15'
                              : 'border-slate-200/90 bg-slate-50/70 hover:border-sky-300 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-sky-400/50 dark:hover:bg-white/[0.07]'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            <WikiAssetIcon assetMap={assetMap} name={item.wikiTitle} size="sm" />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight line-clamp-2">
                                {item.name}
                              </div>
                              <div className="mt-0.5 text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                                {CATEGORY_SHORT_MAP[item.category]} • {item.stage}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-1 text-[10px]">
                            <span className="truncate font-mono font-semibold text-amber-700 dark:text-amber-300">
                              {bz ? formatCoins(bz.buyPrice) : item.priceEstimate.replace(' coins', '')}
                            </span>
                            {syncedProfile && (
                              <span
                                title={elig.eligible ? 'Đủ cấp dùng' : elig.reasons.join(', ')}
                                className={`shrink-0 rounded px-1.5 py-0.5 font-bold ${
                                  elig.eligible
                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                    : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                                }`}
                              >
                                {elig.eligible ? 'Đủ' : 'Thiếu'}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Sticky Detail Panel */}
          {selectedItem && (
            <div className="hidden xl:block xl:col-span-4">
              <LiquidGlassCard variant="elevated" className="sticky top-24 p-5">
                {renderDetailContent(selectedItem)}
              </LiquidGlassCard>
            </div>
          )}
        </div>
      ) : (
        /* Detailed Table Mode */
        <LiquidGlassCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-400">
                <tr>
                  <th className="px-3.5 py-3">Tier</th>
                  <th className="px-3.5 py-3">Vật phẩm</th>
                  <th className="px-3.5 py-3">Danh mục</th>
                  <th className="px-3.5 py-3">Chỉ số &amp; Lý do xếp bậc</th>
                  <th className="px-3.5 py-3">Giá tham khảo</th>
                  <th className="px-3.5 py-3">Yêu cầu</th>
                  <th className="px-3.5 py-3 text-right">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-white/10">
                {result.filtered.map((item) => {
                  const meta = TIER_META[item.tier];
                  const elig = checkTierItemEligibility(item, playerLevels);
                  const bz = item.bazaarId ? bazaar[item.bazaarId] : undefined;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      className="transition-colors hover:bg-sky-50/60 dark:hover:bg-white/[0.04] cursor-pointer"
                    >
                      <td className="px-3.5 py-3 align-top">
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-extrabold ${meta.badgeClass}`}
                        >
                          {item.tier}
                        </span>
                      </td>
                      <td className="px-3.5 py-3 align-top">
                        <div className="flex items-center gap-2.5">
                          <WikiAssetIcon assetMap={assetMap} name={item.wikiTitle} size="sm" />
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 dark:text-white">
                              {item.name}
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                              {item.rarity} • {item.stage}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3.5 py-3 align-top text-slate-700 dark:text-zinc-300">
                        {CATEGORY_SHORT_MAP[item.category]}
                      </td>
                      <td className="px-3.5 py-3 align-top max-w-[340px]">
                        <div className="font-medium text-slate-900 dark:text-zinc-100">
                          {item.keyStats}
                        </div>
                        <div className="mt-0.5 text-slate-600 dark:text-zinc-400">
                          {item.whyTier}
                        </div>
                      </td>
                      <td className="px-3.5 py-3 align-top font-mono font-semibold text-amber-700 dark:text-amber-300 whitespace-nowrap">
                        {bz ? `${formatCoins(bz.buyPrice)} (BZ)` : item.priceEstimate}
                      </td>
                      <td className="px-3.5 py-3 align-top">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            elig.eligible
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-rose-600 dark:text-rose-300'
                          }`}
                        >
                          {elig.eligible ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <Lock className="h-3.5 w-3.5 shrink-0" />
                          )}
                          <span>{item.requirement.label}</span>
                        </span>
                      </td>
                      <td className="px-3.5 py-3 align-top text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openWikiForItem(item);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-sky-700 hover:border-sky-400 dark:border-white/15 dark:bg-white/[0.06] dark:text-sky-300 cursor-pointer"
                        >
                          <span>Wiki</span>
                          <ExternalLink className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </LiquidGlassCard>
      )}

      {/* Mobile / Tablet Modal Drawer (or Table Mode Detail Modal) */}
      {selectedItem && (
        <div
          className={`${viewMode === 'board' ? 'xl:hidden' : ''} fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 p-3 backdrop-blur-sm`}
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-white/15 dark:bg-[#131722]"
            onClick={(e) => e.stopPropagation()}
          >
            {renderDetailContent(selectedItem)}
          </div>
        </div>
      )}
    </div>
  );
}
