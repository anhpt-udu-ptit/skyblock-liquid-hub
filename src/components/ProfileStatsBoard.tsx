import { useMemo, useRef, useState } from 'react';
import {
  Activity,
  Calculator,
  Info,
  Lightbulb,
  Pickaxe,
  RefreshCw,
  Search,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import {
  computeDerivedCombatMetrics,
  computeProfileStats,
  formatStatValue,
  SKYBLOCK_STATS,
  STAT_CATEGORIES,
  type StatCategoryId,
} from '../data/skyblockStats';
import type { SyncedPlayerProfile } from '../lib/playerApi';
import { LiquidGlassCard } from './liquid-glass/LiquidGlassCard';
import { LiquidGlassBadge } from './liquid-glass/LiquidGlassBadge';
import { WikiLinkedText } from './WikiLinkedText';
import type { WikiDrawerTarget } from './liquid-glass/WikiLiveDrawer';

interface ProfileStatsBoardProps {
  profile: SyncedPlayerProfile | null;
  onOpenWiki?: (target: WikiDrawerTarget) => void;
  onManualRefresh?: () => Promise<void>;
  profileSyncing?: boolean;
}

function categoryIcon(id: StatCategoryId) {
  switch (id) {
    case 'combat':
      return <Swords className="h-3.5 w-3.5" />;
    case 'gathering':
      return <Pickaxe className="h-3.5 w-3.5" />;
    case 'wisdom':
      return <Zap className="h-3.5 w-3.5" />;
    default:
      return <Sparkles className="h-3.5 w-3.5" />;
  }
}

export function ProfileStatsBoard({
  profile,
  onOpenWiki,
  onManualRefresh,
  profileSyncing = false,
}: ProfileStatsBoardProps) {
  const [category, setCategory] = useState<'all' | StatCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatId, setSelectedStatId] = useState<string>('strength');
  const detailRef = useRef<HTMLDivElement | null>(null);

  const computedStats = useMemo(() => computeProfileStats(profile), [profile]);
  const derived = useMemo(() => computeDerivedCombatMetrics(computedStats), [computedStats]);

  const missingExtraData = Boolean(
    profile &&
      profile.tuningSlot === undefined &&
      profile.bestiaryMilestone === undefined &&
      profile.petScore === undefined
  );

  const filteredStats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return computedStats.filter((entry) => {
      if (category !== 'all' && entry.def.category !== category) return false;
      if (!q) return true;
      const d = entry.def;
      return (
        d.name.toLowerCase().includes(q) ||
        d.viName.toLowerCase().includes(q) ||
        d.symbol.includes(q) ||
        d.perPointShort.toLowerCase().includes(q) ||
        d.perPointDetail.toLowerCase().includes(q)
      );
    });
  }, [computedStats, category, searchQuery]);

  const selectedEntry = useMemo(() => {
    return (
      computedStats.find((s) => s.def.id === selectedStatId) ||
      filteredStats[0] ||
      computedStats[0]
    );
  }, [computedStats, filteredStats, selectedStatId]);

  const handleSelectStat = (id: string) => {
    setSelectedStatId(id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.requestAnimationFrame(() => {
        detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<StatCategoryId, number> = {
      combat: 0,
      gathering: 0,
      wisdom: 0,
      misc: 0,
    };
    for (const s of SKYBLOCK_STATS) counts[s.category]++;
    return counts;
  }, []);

  return (
    <LiquidGlassCard className="p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              <Activity className="h-5 w-5 text-sky-600 dark:text-sky-400" />
              <span>Toàn Bộ Bộ Chỉ Số Nhân Vật (/stats)</span>
            </h3>
            <LiquidGlassBadge label={`${SKYBLOCK_STATS.length} Chỉ Số`} tone="INFO" />
            <LiquidGlassBadge
              label={profile ? 'Chỉ số nền Profile' : 'Giá trị mặc định'}
              tone={profile ? 'F2P' : 'LEGENDARY'}
            />
          </div>
          <p className="text-xs text-slate-600 dark:text-zinc-400">
            Bấm vào bất kỳ chỉ số nào để xem chính xác <strong>+1 điểm thêm gì, thêm bao nhiêu</strong>, công thức toán học, ví dụ thực tế và các nguồn cộng dồn từ Profile.
          </p>
        </div>
        {missingExtraData && onManualRefresh && (
          <button
            type="button"
            disabled={profileSyncing}
            onClick={() => {
              void onManualRefresh();
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-60 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${profileSyncing ? 'animate-spin' : ''}`} />
            <span>Làm mới hồ sơ để lấy Tuning/Bestiary/HOTM</span>
          </button>
        )}
      </div>

      {/* Derived Summary Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3 dark:border-white/10 dark:bg-white/[0.04]">
          <div className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
            Effective HP (EHP nền)
          </div>
          <div className="mt-1 font-mono text-lg font-bold tabular-nums text-rose-700 dark:text-rose-300">
            {derived.ehp.toLocaleString('en-US')}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-zinc-400">
            Giảm {derived.physicalReductionPct}% vật lý • {derived.trueReductionPct}% True Dmg
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3 dark:border-white/10 dark:bg-white/[0.04]">
          <div className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
            Max Mana (nền)
          </div>
          <div className="mt-1 font-mono text-lg font-bold tabular-nums text-sky-700 dark:text-sky-300">
            {derived.maxMana.toLocaleString('en-US')}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-zinc-400">
            Hồi tự nhiên +{derived.manaRegenPerSec} Mana/giây
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3 dark:border-white/10 dark:bg-white/[0.04]">
          <div className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
            Hệ số Str × CD
          </div>
          <div className="mt-1 font-mono text-lg font-bold tabular-nums text-amber-700 dark:text-amber-300">
            {derived.strCdMultiplier}×
          </div>
          <div className="text-[10px] text-slate-500 dark:text-zinc-400">
            Tỷ lệ Str:CD = {derived.strToCdRatio !== null ? `${derived.strToCdRatio}:1` : 'N/A'} (lý tưởng 1:1)
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3 dark:border-white/10 dark:bg-white/[0.04]">
          <div className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
            Wisdom trung bình
          </div>
          <div className="mt-1 font-mono text-lg font-bold tabular-nums text-teal-700 dark:text-teal-300">
            +{derived.avgWisdom}%
          </div>
          <div className="text-[10px] text-slate-500 dark:text-zinc-400">
            {profile?.cookieBuffActive ? 'Đã cộng Booster Cookie (+25)' : 'Chưa bật Cookie (+25)'}
          </div>
        </div>
      </div>

      {/* Category Filter & Search */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              category === 'all'
                ? 'border-sky-500 bg-sky-600 text-white dark:border-sky-400 dark:bg-sky-500/25 dark:text-sky-100'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300'
            }`}
          >
            Tất cả ({SKYBLOCK_STATS.length})
          </button>
          {STAT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                category === cat.id
                  ? 'border-sky-500 bg-sky-600 text-white dark:border-sky-400 dark:bg-sky-500/25 dark:text-sky-100'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300'
              }`}
            >
              {categoryIcon(cat.id)}
              <span>
                {cat.label} ({categoryCounts[cat.id]})
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm chỉ số (vd: Strength, Pristine, Speed...)"
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/30 dark:text-white dark:placeholder-zinc-400"
          />
        </div>
      </div>

      {/* Master-Detail Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Stats Grid */}
        <div className="lg:col-span-7">
          {filteredStats.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500 dark:border-white/15 dark:text-zinc-400">
              Không tìm thấy chỉ số nào khớp từ khóa &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:max-h-[760px] lg:overflow-y-auto lg:pr-1">
              {filteredStats.map((entry) => {
                const { def, value, baseOnly } = entry;
                const isActive = selectedEntry.def.id === def.id;
                return (
                  <button
                    key={def.id}
                    type="button"
                    onClick={() => handleSelectStat(def.id)}
                    className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'border-sky-500 bg-sky-50/90 shadow-sm dark:border-sky-400 dark:bg-sky-500/15'
                        : 'border-slate-200 bg-slate-50/70 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-sky-400/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                          <span className={`shrink-0 font-bold ${def.colorClass}`}>{def.symbol}</span>
                          <span className="truncate">{def.name}</span>
                        </div>
                        <div className="truncate text-[11px] text-slate-500 dark:text-zinc-400">
                          {def.viName}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div
                          className={`font-mono text-sm font-bold tabular-nums ${
                            baseOnly
                              ? 'text-slate-600 dark:text-zinc-300'
                              : 'text-sky-700 dark:text-sky-300'
                          }`}
                        >
                          {formatStatValue(value, def.unit)}
                        </div>
                      </div>
                    </div>
                    <div className="mt-1.5 line-clamp-1 text-[10px] text-slate-600 dark:text-zinc-300">
                      {def.perPointShort}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Deep Detail Panel */}
        <div ref={detailRef} className="lg:col-span-5">
          {selectedEntry && (
            <div className="space-y-3.5 rounded-2xl border border-sky-200 bg-sky-50/60 p-4 dark:border-sky-400/25 dark:bg-sky-500/[0.08] lg:sticky lg:top-4">
              {/* Stat Title */}
              <div className="flex items-start justify-between gap-3 border-b border-sky-200/80 pb-3 dark:border-sky-400/20">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-2xl leading-none font-bold ${selectedEntry.def.colorClass}`}>
                      {selectedEntry.def.symbol}
                    </span>
                    <div className="min-w-0">
                      <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        {selectedEntry.def.name}
                      </h4>
                      <div className="text-xs text-slate-600 dark:text-zinc-300">
                        {selectedEntry.def.viName}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-mono text-xl font-bold tabular-nums text-sky-700 dark:text-sky-300">
                    {formatStatValue(selectedEntry.value, selectedEntry.def.unit)}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                    Gốc: {formatStatValue(selectedEntry.def.baseValue, selectedEntry.def.unit)}
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-600 dark:text-zinc-300">
                <strong className="text-slate-800 dark:text-zinc-100">Giới hạn (Cap):</strong>{' '}
                {selectedEntry.def.capLabel}
              </div>

              {/* Per +1 point explanation */}
              <div className="rounded-xl border border-emerald-200 bg-white/85 p-3 dark:border-emerald-400/25 dark:bg-black/30">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  <Info className="h-3.5 w-3.5 shrink-0" />
                  <span>Mỗi +1 {selectedEntry.def.name} thêm gì &amp; bao nhiêu?</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-zinc-200">
                  {selectedEntry.def.perPointDetail}
                </p>
              </div>

              {/* Formula */}
              <div className="rounded-xl border border-slate-200 bg-white/85 p-3 dark:border-white/10 dark:bg-black/30">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-zinc-100">
                  <Calculator className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                  <span>Công thức chuẩn trong game</span>
                </div>
                <div className="mt-1.5 overflow-x-auto rounded-lg bg-slate-100 px-2.5 py-2 font-mono text-[11px] leading-relaxed text-slate-800 break-words dark:bg-black/45 dark:text-sky-200">
                  {selectedEntry.def.formula}
                </div>
              </div>

              {/* Concrete Example */}
              <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3 dark:border-amber-400/25 dark:bg-amber-500/10">
                <div className="text-xs font-bold text-amber-900 dark:text-amber-200">
                  Ví dụ tính thực tế
                </div>
                <p className="mt-1 text-xs leading-relaxed text-amber-950/90 dark:text-amber-100/90">
                  {selectedEntry.def.concreteExample}
                </p>
              </div>

              {/* Breakpoints */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-zinc-100">
                  <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                  <span>Mốc quan trọng &amp; Mẹo tối ưu</span>
                </div>
                <ul className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                  {selectedEntry.def.breakpoints.map((bp, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="mt-0.5 text-sky-600 dark:text-sky-400">•</span>
                      <span>{bp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Profile Breakdown */}
              <div className="rounded-xl border border-slate-200 bg-white/85 p-3 space-y-1.5 dark:border-white/10 dark:bg-black/30">
                <div className="text-xs font-bold text-slate-800 dark:text-zinc-100">
                  {profile ? `Nguồn cộng dồn từ Profile (${profile.username})` : 'Nguồn cộng dồn'}
                </div>
                {selectedEntry.breakdown.length === 0 ? (
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                    Chưa có điểm nền vĩnh viễn cho chỉ số này — chủ yếu đến từ Giáp, Vũ khí, Pet và Potion.
                  </p>
                ) : (
                  <div className="space-y-1 text-[11px]">
                    {selectedEntry.breakdown.map((b, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-2">
                        <span className="text-slate-600 dark:text-zinc-300">{b.source}</span>
                        <span className="font-mono font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
                          +{formatStatValue(b.amount, selectedEntry.def.unit)}
                        </span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-1 font-bold dark:border-white/10">
                      <span className="text-slate-800 dark:text-white">Tổng chỉ số nền</span>
                      <span className="font-mono tabular-nums text-sky-700 dark:text-sky-300">
                        {formatStatValue(selectedEntry.value, selectedEntry.def.unit)}
                      </span>
                    </div>
                  </div>
                )}
                <p className="pt-1 text-[10px] text-slate-500 dark:text-zinc-400">
                  * Chỉ số tính từ dữ liệu nền vĩnh viễn (Base + SkyBlock Level + Skills + Slayers + Catacombs + Bestiary + Pet Score + Tuning + Cookie + HOTM/Garden); chưa cộng Giáp/Vũ khí/Pet/God Potion đang cầm.
                </p>
              </div>

              {/* How to Increase */}
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-800 dark:text-zinc-100">
                  Cách tăng nhanh nhất
                </div>
                <ul className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                  {selectedEntry.def.howToIncrease.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="mt-0.5 text-emerald-600 dark:text-emerald-400">▸</span>
                      <span>
                        {onOpenWiki ? (
                          <WikiLinkedText text={tip} onOpenWiki={onOpenWiki} />
                        ) : (
                          tip
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </LiquidGlassCard>
  );
}
