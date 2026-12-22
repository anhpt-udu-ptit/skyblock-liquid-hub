import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Coins,
  Copy,
  Flame,
  Hammer,
  Lock,
  RefreshCw,
  Search,
  Sparkles,
  Store,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  WEALTH_GOAL_PRESETS,
  type MoneyCategory,
  type MoneyPlaystyle,
} from '../data/moneyMakingMethods';
import {
  computeDailyNpcFlips,
  computeGoalEta,
  computeLiveForgeProfits,
  evaluateMoneyMethods,
  MONEY_STAGE_PRESETS,
  moneySnapshotFromProfile,
  type MoneyPlayerSnapshot,
} from '../lib/moneyMakingEngine';
import { formatCoins, type BazaarProduct, type ElectionData } from '../lib/hypixelApi';
import { parseBudgetInput } from '../lib/bazaarFlip';
import type { SyncedPlayerProfile } from '../lib/playerApi';
import type { AssetMap } from '../lib/assetMap';
import type { NavTarget } from '../lib/navigation';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { CustomSelect } from '../components/liquid-glass/CustomSelect';
import { WikiAssetIcon } from '../components/WikiAssetIcon';
import { WikiLinkedText } from '../components/WikiLinkedText';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';

interface MoneyMakingViewProps {
  bazaar: Record<string, BazaarProduct>;
  election: ElectionData | null;
  syncedProfile: SyncedPlayerProfile | null;
  assetMap: AssetMap;
  onRefreshBazaar: () => Promise<void>;
  onNavigateTab: (tab: NavTarget) => void;
  onOpenWiki: (target: WikiDrawerTarget) => void;
}

const PLAYSTYLE_FILTERS: Array<{ id: 'ALL' | MoneyPlaystyle; label: string }> = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'active', label: 'Chủ động' },
  { id: 'no-gear', label: '0 Vốn / Rift' },
  { id: 'flipping', label: 'Flipping' },
  { id: 'semi-passive', label: 'Bán thụ động' },
  { id: 'passive', label: 'AFK 24/7' },
];

const CATEGORY_FILTERS: Array<'ALL' | MoneyCategory> = [
  'ALL',
  'Farming',
  'Mining',
  'Combat',
  'Dungeons & Kuudra',
  'Fishing & Events',
  'Economy & Flip',
  'Passive 24/7',
];

export function MoneyMakingView({
  bazaar,
  election,
  syncedProfile,
  assetMap,
  onRefreshBazaar,
  onNavigateTab,
  onOpenWiki,
}: MoneyMakingViewProps) {
  const [subSection, setSubSection] = useState<'methods' | 'forge' | 'npc' | 'goal'>('methods');
  const [usingSynced, setUsingSynced] = useState<boolean>(Boolean(syncedProfile));
  const [snapshot, setSnapshot] = useState<MoneyPlayerSnapshot>(() =>
    moneySnapshotFromProfile(syncedProfile)
  );
  const [playHours, setPlayHours] = useState<number>(2.5);
  const [onlyReady, setOnlyReady] = useState<boolean>(false);
  const [playstyleFilter, setPlaystyleFilter] = useState<'ALL' | MoneyPlaystyle>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | MoneyCategory>('ALL');
  const [query, setQuery] = useState<string>('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [showStatOverrides, setShowStatOverrides] = useState<boolean>(false);

  // Forge controls
  const [quickForgePct, setQuickForgePct] = useState<0 | 15 | 30>(0);
  const [forgeInstaBuy, setForgeInstaBuy] = useState<boolean>(false);
  const [forgeOnlyUnlocked, setForgeOnlyUnlocked] = useState<boolean>(true);

  // Wealth Goal controls
  const [goalPresetId, setGoalPresetId] = useState<string>('juju');
  const [goalInput, setGoalInput] = useState<string>('28000000');
  const [goalTarget, setGoalTarget] = useState<number>(28_000_000);

  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [copiedWarp, setCopiedWarp] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (syncedProfile && usingSynced) {
      setSnapshot(moneySnapshotFromProfile(syncedProfile));
    }
  }, [syncedProfile, usingSynced]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const evaluation = useMemo(
    () =>
      evaluateMoneyMethods(snapshot, {
        bazaar,
        election,
        playHoursPerDay: playHours,
      }),
    [snapshot, bazaar, election, playHours]
  );

  const filteredMethods = useMemo(() => {
    const q = query.trim().toLowerCase();
    return evaluation.methods.filter((entry) => {
      if (onlyReady && entry.readiness !== 'READY_NOW') return false;
      if (playstyleFilter !== 'ALL' && entry.method.playstyle !== playstyleFilter) return false;
      if (categoryFilter !== 'ALL' && entry.method.category !== categoryFilter) return false;
      if (q) {
        const hay = `${entry.method.name} ${entry.method.shortDesc} ${entry.method.category} ${entry.method.location}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [evaluation.methods, onlyReady, playstyleFilter, categoryFilter, query]);

  const forgeRows = useMemo(() => {
    const all = computeLiveForgeProfits(bazaar, snapshot.hotmLevel, quickForgePct, 0.0125, forgeInstaBuy);
    return forgeOnlyUnlocked ? all.filter((r) => r.unlocked) : all;
  }, [bazaar, snapshot.hotmLevel, quickForgePct, forgeInstaBuy, forgeOnlyUnlocked]);

  const npcRows = useMemo(() => computeDailyNpcFlips(bazaar, 0.0125), [bazaar]);
  const npcTotals = useMemo(() => {
    return npcRows.reduce(
      (acc, r) => ({
        cost: acc.cost + r.npcTotalCost,
        sellOffer: acc.sellOffer + Math.max(0, r.netProfitSellOffer),
        instaSell: acc.instaSell + Math.max(0, r.netProfitInstaSell),
      }),
      { cost: 0, sellOffer: 0, instaSell: 0 }
    );
  }, [npcRows]);

  const effectiveGoalTarget = useMemo(() => {
    const preset = WEALTH_GOAL_PRESETS.find((p) => p.id === goalPresetId);
    if (preset?.bazaarId && bazaar[preset.bazaarId]?.buyPrice > 0) {
      return Math.round(bazaar[preset.bazaarId].buyPrice);
    }
    return goalTarget;
  }, [goalPresetId, goalTarget, bazaar]);

  const goalEta = useMemo(
    () =>
      computeGoalEta(
        effectiveGoalTarget,
        snapshot.liquidCoins,
        evaluation.optimalCombo.combinedHourlyActivePlay,
        evaluation.optimalCombo.passive24h?.personalizedDailyCoins ?? 0,
        playHours
      ),
    [effectiveGoalTarget, snapshot.liquidCoins, evaluation.optimalCombo, playHours]
  );

  const applyPreset = (id: string) => {
    const found = MONEY_STAGE_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setUsingSynced(false);
    setSnapshot({ ...found.snapshot, skills: { ...found.snapshot.skills }, slayers: { ...found.snapshot.slayers } });
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const copyWarp = (cmd: string) => {
    Promise.resolve(navigator.clipboard?.writeText(cmd)).catch(() => {});
    setCopiedWarp(cmd);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedWarp(null), 1500);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefreshBazaar();
    } finally {
      setRefreshing(false);
    }
  };

  const readinessMeta = (r: 'READY_NOW' | 'ALMOST_READY' | 'LOCKED') =>
    r === 'READY_NOW'
      ? { label: 'LÀM ĐƯỢC NGAY', tone: 'F2P' as const }
      : r === 'ALMOST_READY'
      ? { label: 'SẮP MỞ KHÓA', tone: 'LEGENDARY' as const }
      : { label: 'CHƯA ĐỦ CẤP', tone: 'INFO' as const };

  return (
    <div className="space-y-5">
      {/* 1. Header & Profile Selector */}
      <LiquidGlassCard variant="elevated" className="p-5 space-y-4">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Coins className="h-6 w-6 text-amber-500" />
                <span>Cẩm Nang Kiếm Tiền Nhanh Nhất Theo Hồ Sơ</span>
              </h1>
              {evaluation.activeMayor && (
                <LiquidGlassBadge label={`Mayor: ${evaluation.activeMayor}`} tone="LEGENDARY" />
              )}
              {syncedProfile && usingSynced && (
                <LiquidGlassBadge label={`Đã đồng bộ: ${syncedProfile.username}`} tone="F2P" />
              )}
            </div>
            <p className="text-sm text-slate-600 dark:text-zinc-300">
              Tự động chấm điểm 24 phương pháp kiếm tiền từ 0 coins → Endgame theo đúng chỉ số thật, vốn tiền mặt, giá Bazaar live và Mayor hiện tại.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {syncedProfile && !usingSynced && (
              <LiquidGlassButton
                size="sm"
                variant="primary"
                onClick={() => {
                  setUsingSynced(true);
                  setSnapshot(moneySnapshotFromProfile(syncedProfile));
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Dùng hồ sơ thật</span>
              </LiquidGlassButton>
            )}
            {!syncedProfile && (
              <LiquidGlassButton size="sm" variant="primary" onClick={() => onNavigateTab('profile')}>
                <span>Đồng bộ IGN</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </LiquidGlassButton>
            )}
            <LiquidGlassButton size="sm" variant="secondary" disabled={refreshing} onClick={handleRefresh}>
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Cập nhật giá BZ</span>
            </LiquidGlassButton>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-[11px] dark:border-white/10">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-slate-600 dark:text-zinc-300">
            <span>Vốn <strong>{formatCoins(snapshot.liquidCoins)}</strong></span>
            <span>SB <strong>Lv.{snapshot.skyblockLevel}</strong></span>
            <span>Combat <strong>{snapshot.skills.combat ?? 0}</strong></span>
            <span>HOTM <strong>{snapshot.hotmLevel}</strong></span>
            <span>Farming <strong>{snapshot.skills.farming ?? 0}</strong></span>
            <span>Cata <strong>{snapshot.catacombsLevel}</strong></span>
            <span>MP <strong>{snapshot.magicalPower}</strong></span>
          </div>
          <button
            type="button"
            onClick={() => setShowStatOverrides((v) => !v)}
            className="font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
          >
            {showStatOverrides ? 'Ẩn mô phỏng ▴' : 'Mô phỏng giai đoạn / chỉ số ▾'}
          </button>
        </div>

        {showStatOverrides && (
          <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-white/10">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-semibold text-slate-500 dark:text-zinc-400">Chọn nhanh giai đoạn:</span>
              {MONEY_STAGE_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 font-semibold text-slate-700 hover:border-sky-400 hover:text-sky-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-7">
            {[
              { label: 'Vốn (Purse+Bank)', value: snapshot.liquidCoins, max: 50_000_000_000, onChange: (v: number) => { setUsingSynced(false); setSnapshot((s) => ({ ...s, liquidCoins: v, networthCoins: Math.max(s.networthCoins, v) })); } },
              { label: 'SB Level', value: snapshot.skyblockLevel, max: 500, onChange: (v: number) => { setUsingSynced(false); setSnapshot((s) => ({ ...s, skyblockLevel: v })); } },
              { label: 'Combat', value: snapshot.skills.combat ?? 0, max: 60, onChange: (v: number) => { setUsingSynced(false); setSnapshot((s) => ({ ...s, skills: { ...s.skills, combat: v } })); } },
              { label: 'HOTM', value: snapshot.hotmLevel, max: 10, onChange: (v: number) => { setUsingSynced(false); setSnapshot((s) => ({ ...s, hotmLevel: v })); } },
              { label: 'Farming', value: snapshot.skills.farming ?? 0, max: 60, onChange: (v: number) => { setUsingSynced(false); setSnapshot((s) => ({ ...s, skills: { ...s.skills, farming: v } })); } },
              { label: 'Catacombs', value: snapshot.catacombsLevel, max: 50, onChange: (v: number) => { setUsingSynced(false); setSnapshot((s) => ({ ...s, catacombsLevel: v })); } },
              { label: 'Magical Power', value: snapshot.magicalPower, max: 2000, onChange: (v: number) => { setUsingSynced(false); setSnapshot((s) => ({ ...s, magicalPower: v })); } },
            ].map((f) => (
              <label key={f.label} className="block text-[11px] text-slate-600 dark:text-zinc-400">
                <span className="font-semibold">{f.label}</span>
                <input
                  type="number"
                  min={0}
                  max={f.max}
                  value={f.value}
                  onChange={(e) => f.onChange(Math.max(0, Math.min(f.max, Math.floor(Number(e.target.value) || 0))))}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 font-mono text-xs text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
                />
              </label>
            ))}
            </div>
          </div>
        )}
      </LiquidGlassCard>

      {/* 2. Optimal 3-Layer Combo Plan */}
      <LiquidGlassCard className="p-5 space-y-4 border-emerald-200/80 dark:border-emerald-400/25">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Zap className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <span>Combo Kiếm Tiền Tối Đa 3 Tầng Cho Bạn</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-zinc-300">
              Kết hợp không chồng chéo: vừa cày chủ động, vừa treo lệnh Flip/Forge, vừa ăn tiền AFK 24/7.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-500 dark:text-zinc-400">Chơi/ngày:</span>
            {[1, 2.5, 4, 6].map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setPlayHours(h)}
                className={`rounded-lg border px-2 py-1 font-mono font-semibold cursor-pointer ${
                  playHours === h
                    ? 'border-emerald-500 bg-emerald-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 dark:border-white/15 dark:bg-white/5 dark:text-zinc-200'
                }`}
              >
                {h}h
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {[
            {
              title: 'Tầng 1 • Cày Chủ Động Chính',
              entry: evaluation.optimalCombo.primaryActive,
              unit: '/giờ',
              accent: 'border-sky-200 bg-sky-50/70 dark:border-sky-400/25 dark:bg-sky-500/10',
              fallback: 'Hãy đẩy thêm kỹ năng cơ bản để mở khóa nguồn farm chính.',
            },
            {
              title: 'Tầng 2 • Quay Vốn / Bán Thụ Động',
              entry: evaluation.optimalCombo.secondaryFlipOrSemi,
              unit: '/giờ quy đổi',
              accent: 'border-violet-200 bg-violet-50/70 dark:border-violet-400/25 dark:bg-violet-500/10',
              fallback: 'Mở khóa Bazaar (Lv.7) hoặc HOTM 2 để chạy song song Flip / Forge.',
            },
            {
              title: 'Tầng 3 • Thu Nhập AFK 24/7',
              entry: evaluation.optimalCombo.passive24h,
              unit: '/ngày',
              accent: 'border-amber-200 bg-amber-50/70 dark:border-amber-400/25 dark:bg-amber-500/10',
              fallback: 'Đạt 12+ Minion Slots / Booster Cookie để bật dòng tiền lúc ngủ.',
            },
          ].map((slot) => (
            <div key={slot.title} className={`rounded-2xl border p-3.5 space-y-1.5 ${slot.accent}`}>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
                {slot.title}
              </div>
              {slot.entry ? (
                <>
                  <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {slot.entry.method.name}
                  </div>
                  <div className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-300">
                    +{formatCoins(slot.unit === '/ngày' ? slot.entry.personalizedDailyCoins : slot.entry.personalizedCoinsPerHour)}
                    <span className="text-xs font-normal text-slate-600 dark:text-zinc-300">{slot.unit}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {slot.entry.mayorSynergyLabel && (
                      <span className="rounded bg-amber-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900 dark:bg-amber-500/25 dark:text-amber-200">
                        {slot.entry.mayorSynergyLabel}
                      </span>
                    )}
                    {slot.entry.method.linkedToolTab && (
                      <button
                        type="button"
                        onClick={() => onNavigateTab(slot.entry!.method.linkedToolTab!)}
                        className="text-[11px] font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
                      >
                        Mở công cụ →
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-xs text-slate-600 dark:text-zinc-400">{slot.fallback}</p>
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/80 px-4 py-3 dark:border-white/10 dark:bg-black/25">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs">
            <span>
              Tổng tốc độ khi chơi:{' '}
              <strong className="font-mono text-sm text-emerald-700 dark:text-emerald-300">
                +{formatCoins(evaluation.optimalCombo.combinedHourlyActivePlay)}/h
              </strong>
            </span>
            <span>
              Ước tính {playHours}h/ngày + AFK:{' '}
              <strong className="font-mono text-sm text-sky-700 dark:text-sky-300">
                +{formatCoins(evaluation.optimalCombo.combinedDailyEst)}/ngày
              </strong>
            </span>
          </div>
          {evaluation.optimalCombo.nextBreakthrough && (
            <div className="text-xs text-amber-800 dark:text-amber-200">
              <Sparkles className="mr-1 inline h-3.5 w-3.5" />
              Đột phá kế tiếp: <strong>{evaluation.optimalCombo.nextBreakthrough.target.method.name}</strong> (
              +{formatCoins(evaluation.optimalCombo.nextBreakthrough.gainPerHour)}/h) — thiếu:{' '}
              {evaluation.optimalCombo.nextBreakthrough.unlockSummary}
            </div>
          )}
        </div>
      </LiquidGlassCard>

      {/* 4. Sub-Section Switcher */}
      <div className="flex flex-wrap gap-2">
        <LiquidGlassButton
          size="sm"
          variant={subSection === 'methods' ? 'primary' : 'secondary'}
          active={subSection === 'methods'}
          onClick={() => setSubSection('methods')}
        >
          <TrendingUp className="h-4 w-4" />
          <span>Xếp Hạng 24 Phương Pháp ({evaluation.readyCount} làm ngay)</span>
        </LiquidGlassButton>
        <LiquidGlassButton
          size="sm"
          variant={subSection === 'forge' ? 'primary' : 'secondary'}
          active={subSection === 'forge'}
          onClick={() => setSubSection('forge')}
        >
          <Hammer className="h-4 w-4" />
          <span>Xưởng Đúc The Forge Live</span>
        </LiquidGlassButton>
        <LiquidGlassButton
          size="sm"
          variant={subSection === 'npc' ? 'primary' : 'secondary'}
          active={subSection === 'npc'}
          onClick={() => setSubSection('npc')}
        >
          <Store className="h-4 w-4" />
          <span>Vòng Chạy NPC 4 Phút ({npcRows.length} món lời)</span>
        </LiquidGlassButton>
        <LiquidGlassButton
          size="sm"
          variant={subSection === 'goal' ? 'primary' : 'secondary'}
          active={subSection === 'goal'}
          onClick={() => setSubSection('goal')}
        >
          <Target className="h-4 w-4" />
          <span>Mục Tiêu Mua Sắm (ETA)</span>
        </LiquidGlassButton>
      </div>

      {/* Section D: Wealth Goal ETA Calculator */}
      {subSection === 'goal' && (
      <LiquidGlassCard className="p-5 space-y-3">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="h-5 w-5 text-sky-600 dark:text-sky-400" />
            <span>Máy Tính Mục Tiêu Mua Sắm (Bao Lâu Đủ Tiền?)</span>
          </h2>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={goalInput}
              onChange={(e) => {
                setGoalPresetId('custom');
                setGoalInput(e.target.value);
                const parsed = parseBudgetInput(e.target.value);
                if (parsed.value != null) setGoalTarget(parsed.value);
              }}
              placeholder="vd: 50m, 1.8b"
              className="h-9 w-36 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
            />
            <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400">coins</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {WEALTH_GOAL_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setGoalPresetId(preset.id);
                const live = preset.bazaarId && bazaar[preset.bazaarId]?.buyPrice > 0
                  ? Math.round(bazaar[preset.bazaarId].buyPrice)
                  : preset.targetCoins;
                setGoalTarget(live);
                setGoalInput(String(live));
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                goalPresetId === preset.id
                  ? 'border-sky-500 bg-sky-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-600 dark:text-zinc-300">
              Tiến độ: <strong>{formatCoins(snapshot.liquidCoins)}</strong> /{' '}
              <strong>{formatCoins(effectiveGoalTarget)}</strong> ({goalEta.progressPct}%)
            </span>
            <span className="font-semibold text-emerald-700 dark:text-emerald-300">
              {goalEta.remainingCoins === 0
                ? '✓ Bạn đã đủ tiền mua ngay!'
                : `Còn thiếu ${formatCoins(goalEta.remainingCoins)} • ~${goalEta.hoursActiveOnly}h cày (~${goalEta.daysCombined} ngày kết hợp 3 tầng)`}
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all"
              style={{ width: `${goalEta.progressPct}%` }}
            />
          </div>
        </div>
      </LiquidGlassCard>
      )}

      {/* Section A: 24 Ranked Methods */}
      {subSection === 'methods' && (
        <div className="space-y-4">
          <LiquidGlassCard className="p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm kiếm: Rift, Gemstone, Kuudra, Minion, Slime..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
                />
              </div>
              <div className="w-48">
                <CustomSelect
                  value={categoryFilter}
                  onChange={(v) => setCategoryFilter(v as 'ALL' | MoneyCategory)}
                  options={CATEGORY_FILTERS.map((cat) => ({
                    value: cat,
                    label: cat === 'ALL' ? 'Mọi nhóm danh mục' : cat,
                  }))}
                />
              </div>
              <button
                type="button"
                onClick={() => setOnlyReady((v) => !v)}
                className={`h-11 rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
                  onlyReady
                    ? 'border-emerald-500 bg-emerald-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 dark:border-white/15 dark:bg-white/5 dark:text-zinc-200'
                }`}
              >
                {onlyReady ? '✓ Việc làm được ngay' : 'Chỉ việc làm ngay'}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PLAYSTYLE_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setPlaystyleFilter(f.id)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                    playstyleFilter === f.id
                      ? 'border-sky-500 bg-sky-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </LiquidGlassCard>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {filteredMethods.map((entry) => {
              const { method } = entry;
              const expanded = expandedIds.has(method.id);
              const badge = readinessMeta(entry.readiness);
              return (
                <LiquidGlassCard key={method.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <WikiAssetIcon assetMap={assetMap} name={method.wikiTitle} size="sm" rounded="lg" />
                      <div className="min-w-0">
                        <div className="font-display text-sm font-bold text-slate-900 dark:text-white leading-snug">
                          {method.name}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500 dark:text-zinc-400">
                          <span>{method.stage}</span>
                          <span>•</span>
                          <span>{method.category}</span>
                          {entry.mayorSynergyLabel && (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-200">
                              <Flame className="mr-0.5 inline h-2.5 w-2.5" />
                              {entry.mayorSynergyLabel}
                            </span>
                          )}
                          {entry.marketMultiplier !== 1 && (
                            <span
                              className={`rounded px-1.5 py-0.5 font-mono font-semibold ${
                                entry.marketMultiplier > 1
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                  : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                              }`}
                            >
                              BZ ×{entry.marketMultiplier.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <LiquidGlassBadge label={badge.label} tone={badge.tone} className="shrink-0" />
                  </div>

                  <p className="text-xs text-slate-600 dark:text-zinc-300">{method.shortDesc}</p>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs dark:border-white/10 dark:bg-white/[0.03]">
                    <div>
                      <span className="text-slate-500 dark:text-zinc-400">Ước tính cho bạn: </span>
                      <strong className="font-mono text-sm text-emerald-700 dark:text-emerald-300">
                        +{formatCoins(method.playstyle === 'passive' ? entry.personalizedDailyCoins : entry.personalizedCoinsPerHour)}
                        {method.playstyle === 'passive' ? '/ngày' : '/giờ'}
                      </strong>
                    </div>
                    <div className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">
                      Phù hợp {entry.readinessPct}%
                    </div>
                  </div>

                  {entry.missingRequirements.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {entry.missingRequirements.map((miss) => (
                        <span
                          key={miss}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300"
                        >
                          <Lock className="h-3 w-3 shrink-0" />
                          <span>{miss}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => toggleExpand(method.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
                    >
                      <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                      <span>{expanded ? 'Thu gọn hướng dẫn' : 'Xem trang bị & từng bước làm'}</span>
                    </button>
                    <div className="flex items-center gap-1.5">
                      {method.warpCommand && (
                        <button
                          type="button"
                          onClick={() => copyWarp(method.warpCommand!)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-[10px] font-semibold text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-white/5 dark:text-zinc-200 cursor-pointer"
                        >
                          {copiedWarp === method.warpCommand ? (
                            <Check className="h-3 w-3 text-emerald-500" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          <span>{method.warpCommand}</span>
                        </button>
                      )}
                      {method.linkedToolTab && method.linkedToolTab !== 'money-guide' && (
                        <button
                          type="button"
                          onClick={() => onNavigateTab(method.linkedToolTab!)}
                          className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-sky-700 cursor-pointer"
                        >
                          <span>Mở công cụ</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {expanded && (
                    <div className="space-y-2.5 border-t border-slate-200 pt-2.5 text-xs dark:border-white/10">
                      <div className="text-slate-600 dark:text-zinc-300">
                        <strong>Vị trí:</strong> {method.location}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-800 dark:text-zinc-100">Trang bị cần chuẩn bị:</div>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-600 dark:text-zinc-300">
                          {method.gearNeeded.map((g, i) => (
                            <li key={i}>
                              <WikiLinkedText text={g} onOpenWiki={onOpenWiki} />
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <div className="font-semibold text-slate-800 dark:text-zinc-100">Quy trình thực chiến:</div>
                        <ol className="mt-1 list-decimal space-y-0.5 pl-4 text-slate-600 dark:text-zinc-300">
                          {method.steps.map((s, i) => (
                            <li key={i}>
                              <WikiLinkedText text={s} onOpenWiki={onOpenWiki} />
                            </li>
                          ))}
                        </ol>
                      </div>
                      <div className="rounded-lg border border-amber-200/80 bg-amber-50/70 px-2.5 py-1.5 text-[11px] text-amber-900 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-200">
                        {method.proTips.map((t, i) => (
                          <div key={i}>💡 {t}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </LiquidGlassCard>
              );
            })}
          </div>
        </div>
      )}

      {/* Section B: Live Forge Profit Table */}
      {subSection === 'forge' && (
        <LiquidGlassCard className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Xưởng Đúc The Forge Live (HOTM hiện tại: {snapshot.hotmLevel})
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Xếp hạng theo lãi ròng / slot / giờ sau thuế Bazaar 1.25%.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="flex rounded-lg border border-slate-200 p-0.5 dark:border-white/15">
                {([0, 15, 30] as const).map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setQuickForgePct(pct)}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                      quickForgePct === pct
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-600 dark:text-zinc-300'
                    }`}
                  >
                    QF -{pct}%
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setForgeInstaBuy((v) => !v)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-white/15 dark:bg-white/5 dark:text-zinc-200 cursor-pointer"
              >
                {forgeInstaBuy ? 'Nguyên liệu: Insta-Buy' : 'Nguyên liệu: Buy Order'}
              </button>
              <button
                type="button"
                onClick={() => setForgeOnlyUnlocked((v) => !v)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                  forgeOnlyUnlocked
                    ? 'border-emerald-500 bg-emerald-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 dark:border-white/15 dark:bg-white/5 dark:text-zinc-200'
                }`}
              >
                {forgeOnlyUnlocked ? '✓ Đủ cấp HOTM' : 'Hiện tất cả'}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500 dark:border-white/10 dark:text-zinc-400">
                <tr>
                  <th className="py-2 pr-3">Sản phẩm Forge</th>
                  <th className="py-2 pr-3">HOTM / Giờ</th>
                  <th className="py-2 pr-3 text-right">Vốn NL</th>
                  <th className="py-2 pr-3 text-right">Bán ròng BZ</th>
                  <th className="py-2 pr-3 text-right">Lãi/mẻ</th>
                  <th className="py-2 pr-3 text-right">Lãi/slot/h</th>
                  <th className="py-2 text-right">5 Slot/ngày</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/5">
                {forgeRows.map((row) => (
                  <tr key={row.recipe.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                    <td className="py-2.5 pr-3">
                      <button
                        type="button"
                        onClick={() => onOpenWiki({ title: row.recipe.outputName, itemId: row.recipe.outputId })}
                        className="font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
                      >
                        {row.recipe.outputName}
                      </button>
                      <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                        {row.recipe.inputs.map((i) => `${i.qty}× ${i.name}`).join(' + ')}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 font-mono">
                      HOTM {row.recipe.hotmRequired} • {row.effectiveHours}h
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono">
                      {row.missingPrice ? '—' : formatCoins(row.inputCost)}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono">
                      {row.missingPrice ? '—' : formatCoins(row.outputNetSell)}
                    </td>
                    <td
                      className={`py-2.5 pr-3 text-right font-mono font-bold ${
                        row.profitPerRun >= 0
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {row.missingPrice ? '—' : `${row.profitPerRun >= 0 ? '+' : ''}${formatCoins(row.profitPerRun)}`}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono font-semibold text-sky-700 dark:text-sky-300">
                      {row.missingPrice ? '—' : `${row.profitPerSlotHour >= 0 ? '+' : ''}${formatCoins(row.profitPerSlotHour)}`}
                    </td>
                    <td className="py-2.5 text-right font-mono font-bold text-amber-700 dark:text-amber-300">
                      {row.missingPrice ? '—' : `${row.dailyFiveSlotProfit >= 0 ? '+' : ''}${formatCoins(row.dailyFiveSlotProfit)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </LiquidGlassCard>
      )}

      {/* Section C: Daily NPC 4-minute Flip Table */}
      {subSection === 'npc' && (
        <LiquidGlassCard className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Vòng Chạy Mua Giới Hạn NPC 640×/Món Bán Lên Bazaar Hôm Nay
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Tổng vốn cần: <strong className="font-mono">{formatCoins(npcTotals.cost)}</strong> • Lãi Sell Offer:{' '}
                <strong className="font-mono text-emerald-700 dark:text-emerald-300">
                  +{formatCoins(npcTotals.sellOffer)}/ngày
                </strong>{' '}
                • Lãi Instant-Sell:{' '}
                <strong className="font-mono text-sky-700 dark:text-sky-300">
                  +{formatCoins(npcTotals.instaSell)}/ngày
                </strong>
              </p>
            </div>
          </div>

          {npcRows.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-zinc-400">
              Đang tải dữ liệu giá Bazaar live để quét danh sách vật phẩm NPC có lãi...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500 dark:border-white/10 dark:text-zinc-400">
                  <tr>
                    <th className="py-2 pr-3">Vật phẩm (×640)</th>
                    <th className="py-2 pr-3">NPC &amp; Tọa độ</th>
                    <th className="py-2 pr-3 text-right">Giá NPC</th>
                    <th className="py-2 pr-3 text-right">Sell Offer BZ</th>
                    <th className="py-2 pr-3 text-right">Lãi Sell Offer</th>
                    <th className="py-2 text-right">ROI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-white/5">
                  {npcRows.map((row) => (
                    <tr key={row.item.bazaarId} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                      <td className="py-2 pr-3">
                        <button
                          type="button"
                          onClick={() => onOpenWiki({ title: row.item.name, itemId: row.item.bazaarId })}
                          className="font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
                        >
                          {row.item.name}
                        </button>
                      </td>
                      <td className="py-2 pr-3 text-slate-600 dark:text-zinc-300">
                        {row.item.npcName} • <span className="font-mono text-[10px]">{row.item.location}</span>
                      </td>
                      <td className="py-2 pr-3 text-right font-mono">{row.item.npcBuyPrice}c</td>
                      <td className="py-2 pr-3 text-right font-mono">{row.bzUnitSellOffer.toFixed(1)}c</td>
                      <td className="py-2 pr-3 text-right font-mono font-bold text-emerald-700 dark:text-emerald-300">
                        +{formatCoins(row.netProfitSellOffer)}
                      </td>
                      <td className="py-2 text-right font-mono font-semibold text-amber-700 dark:text-amber-300">
                        +{row.roiPct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </LiquidGlassCard>
      )}
    </div>
  );
}
