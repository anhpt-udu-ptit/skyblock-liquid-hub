import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Brain,
  Calculator,
  Check,
  Clock,
  Copy,
  Crown,
  Flame,
  ShieldCheck,
  Sparkles,
  Trophy,
  User,
} from 'lucide-react';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { WikiAssetIcon } from '../components/WikiAssetIcon';
import { DailyChecklistCard } from '../components/DailyChecklistCard';
import {
  RANK_CONFIGS,
  RANK_LIST,
  WARP_COMMANDS,
  type PlayerRank,
} from '../lib/rankConfig';
import type { AssetMap } from '../lib/assetMap';
import type { TabId } from '../components/liquid-glass/LiquidGlassNavbar';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';
import type { SyncedPlayerProfile } from '../lib/playerApi';
import {
  formatCountdown,
  getSkyBlockDate,
  getUpcomingEvents,
} from '../lib/skyblockTime';
import { formatCoins, type BazaarProduct, type ElectionData } from '../lib/hypixelApi';
import {
  loadAdvisorLearningState,
  loadFlipLearningState,
  summarizeFlipBrain,
} from '../lib/aiSelfLearning';
import { ROADMAP_STEPS } from '../data/roadmap';

interface DashboardViewProps {
  bazaar: Record<string, BazaarProduct>;
  election: ElectionData | null;
  completedIds: Set<string>;
  wikiCount: number;
  itemsCount: number;
  assetMap: AssetMap;
  selectedRank: PlayerRank;
  onChangeRank: (next: PlayerRank) => void;
  syncedProfile: SyncedPlayerProfile | null;
  onNavigateTab: (tab: TabId) => void;
  onOpenWiki: (target: WikiDrawerTarget) => void;
}

export function DashboardView({
  bazaar,
  election,
  completedIds,
  wikiCount,
  itemsCount,
  assetMap,
  selectedRank,
  onChangeRank,
  syncedProfile,
  onNavigateTab,
  onOpenWiki,
}: DashboardViewProps) {
  const [now, setNow] = useState(Date.now());
  const [copiedWarp, setCopiedWarp] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const rankCfg = RANK_CONFIGS[selectedRank];

  const copyWarp = (cmd: string) => {
    Promise.resolve(navigator.clipboard?.writeText(cmd)).catch(() => {});
    setCopiedWarp(cmd);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedWarp(null);
      copyTimerRef.current = null;
    }, 1500);
  };

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const sbDate = getSkyBlockDate(now);
  const events = getUpcomingEvents(now).slice(0, 4);
  const validCompletedCount = ROADMAP_STEPS.filter((s) => completedIds.has(s.id)).length;
  const progressPct = Math.min(100, Math.max(0, Math.round((validCompletedCount / ROADMAP_STEPS.length) * 100)));

  const cookie = bazaar['BOOSTER_COOKIE'];
  const recomb = bazaar['RECOMBOBULATOR_3000'];
  const eye = bazaar['SUMMONING_EYE'];
  const cookieHoursApprox = cookie ? (cookie.buyPrice / 4_000_000).toFixed(1) : null;
  const flipBrainSummary = summarizeFlipBrain(loadFlipLearningState());
  const advisorBrain = loadAdvisorLearningState();

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <LiquidGlassCard variant="elevated" className="p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-3 max-w-3xl flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <LiquidGlassBadge label="Hỗ Trợ Mọi Rank (Non-Rank → MVP++)" tone="F2P" />
              <LiquidGlassBadge
                label={`${wikiCount.toLocaleString()} Trang Wiki • ${itemsCount.toLocaleString()} Items`}
                tone="DIVINE"
              />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Trung tâm Công cụ Hypixel SkyBlock
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-300 sm:text-base">
              Bản đồ thực tế kèm 293 Fairy Souls & 112 NPC, lộ trình từ 0 → Endgame tối ưu theo Rank,
              đồng bộ trực tiếp tài khoản Minecraft và bảng giá Bazaar / Auction House thời gian thực.
            </p>
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Rank của bạn:</span>
              {RANK_LIST.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onChangeRank(r.id)}
                  className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition-all cursor-pointer ${
                    selectedRank === r.id
                      ? `${r.badgeClass} ring-2 ring-sky-400/50`
                      : 'border-slate-200 bg-white text-slate-600 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <LiquidGlassButton size="sm" variant="primary" className="!px-3.5 !py-2" onClick={() => onNavigateTab('profile')}>
                <User className="h-4 w-4" />
                <span>
                  {syncedProfile
                    ? `${syncedProfile.username} (Lv.${syncedProfile.skyblockLevel})`
                    : 'Đồng bộ Tài khoản'}
                </span>
              </LiquidGlassButton>
              <LiquidGlassButton size="sm" variant="accent" className="!px-3.5 !py-2" onClick={() => onNavigateTab('ai-flip')}>
                <Brain className="h-4 w-4" />
                <span>AI Dự Đoán Flip</span>
              </LiquidGlassButton>
              <LiquidGlassButton size="sm" variant="secondary" className="!px-3.5 !py-2" onClick={() => onNavigateTab('money-guide')}>
                <Sparkles className="h-4 w-4 text-emerald-500" />
                <span>Kiếm Tiền Theo Hồ Sơ</span>
              </LiquidGlassButton>
              <LiquidGlassButton size="sm" variant="secondary" className="!px-3.5 !py-2" onClick={() => onNavigateTab('ai-advisor')}>
                <Sparkles className="h-4 w-4" />
                <span>AI Cố Vấn Nâng Cấp</span>
              </LiquidGlassButton>
              <LiquidGlassButton size="sm" variant="secondary" className="!px-3.5 !py-2" onClick={() => onNavigateTab('tierlist')}>
                <Trophy className="h-4 w-4 text-amber-500" />
                <span>Bảng Xếp Hạng S+++</span>
              </LiquidGlassButton>
              <LiquidGlassButton size="sm" variant="secondary" className="!px-3.5 !py-2" onClick={() => onNavigateTab('map')}>
                <span>Bản Đồ &amp; NPC</span>
              </LiquidGlassButton>
              <LiquidGlassButton size="sm" variant="secondary" className="!px-3.5 !py-2" onClick={() => onNavigateTab('roadmap')}>
                <span>Roadmap ({progressPct}%)</span>
                <ArrowRight className="h-4 w-4" />
              </LiquidGlassButton>
              <LiquidGlassButton size="sm" variant="ghost" className="!px-3 !py-2" onClick={() => onNavigateTab('tools')}>
                <Calculator className="h-4 w-4" />
                <span>Công Cụ</span>
              </LiquidGlassButton>
            </div>
          </div>

          {/* Live SkyBlock Clock + Mayor */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-[400px] lg:grid-cols-1">
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 dark:border-sky-400/25 dark:bg-sky-500/10">
              <div className="flex items-center justify-between text-xs text-sky-800 dark:text-sky-200">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Clock className="h-3.5 w-3.5" /> Thời gian SkyBlock
                </span>
                <span>{sbDate.isNight ? '🌙 Ban đêm' : '☀️ Ban ngày'}</span>
              </div>
              <div className="mt-1.5 font-display text-xl font-bold text-slate-900 dark:text-white">
                Year {sbDate.year} • {sbDate.monthName} {sbDate.day}
              </div>
              <div className="mt-0.5 font-mono text-sm text-sky-700 dark:text-sky-200/90">
                Giờ trong game: {sbDate.formattedTime}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-400/25 dark:bg-amber-500/10">
              <div className="flex items-center justify-between text-xs text-amber-800 dark:text-amber-200">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Crown className="h-3.5 w-3.5" /> Mayor Hiện Tại (Live)
                </span>
                {election && <span>Year {election.year}</span>}
              </div>
              <div className="mt-1.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                {election ? election.mayorName : 'Đang tải Mayor...'}
                {election?.ministerName && (
                  <span className="ml-2 text-xs font-normal text-amber-700 dark:text-amber-200/90">
                    (+ Minister {election.ministerName})
                  </span>
                )}
              </div>
              {election?.mayorPerks?.slice(0, 2).map((p) => (
                <div key={p.name} className="mt-1 line-clamp-2 text-xs leading-snug text-slate-700 dark:text-zinc-300">
                  • <span className="font-semibold text-amber-800 dark:text-amber-200">{p.name}:</span>{' '}
                  {p.description}
                </div>
              ))}
            </div>
          </div>
        </div>
      </LiquidGlassCard>

      {/* Live Economy Snapshot */}
      <LiquidGlassCard className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-violet-200/80 dark:border-violet-400/25">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-slate-900 dark:text-white">
              <Brain className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              Trí Tuệ AI Tự Học Toàn Hệ Thống (v3)
            </span>
            <LiquidGlassBadge label={`Flip Gen #${flipBrainSummary.generation}`} tone="INFO" />
            <LiquidGlassBadge label={`Chuẩn dự báo ${flipBrainSummary.forecastAccuracyPct}%`} tone="F2P" />
            <LiquidGlassBadge label={`Cố vấn Gen #${advisorBrain.generation}`} tone="EPIC" />
          </div>
          <p className="text-xs text-slate-600 dark:text-zinc-300">
            AI Flipping tự đối chiếu diễn biến giá Bazaar + L2 Order Book (Holt 15p); AI Cố Vấn ghi nhớ <strong>{advisorBrain.completedRecIds.length}</strong> mục đã hoàn thành và tự cá nhân hóa theo phản hồi của bạn.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <LiquidGlassButton size="sm" variant="accent" onClick={() => onNavigateTab('ai-flip')}>
            <Brain className="h-3.5 w-3.5" />
            <span>Mở AI Flip v4</span>
          </LiquidGlassButton>
          <LiquidGlassButton size="sm" variant="primary" onClick={() => onNavigateTab('money-guide')}>
            <Sparkles className="h-3.5 w-3.5" />
            <span>Kiếm Tiền Nhanh Nhất</span>
          </LiquidGlassButton>
          <LiquidGlassButton size="sm" variant="secondary" onClick={() => onNavigateTab('ai-advisor')}>
            <Sparkles className="h-3.5 w-3.5" />
            <span>Cố Vấn AI v4</span>
          </LiquidGlassButton>
        </div>
      </LiquidGlassCard>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onOpenWiki({ title: 'Booster Cookie', itemId: 'BOOSTER_COOKIE' })}
          className="m3-surface-interactive rounded-2xl p-5 text-left cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <WikiAssetIcon assetMap={assetMap} name="Booster Cookie" size="sm" />
              <span className="truncate text-sm font-semibold text-amber-800 dark:text-amber-200">
                Booster Cookie (BZ)
              </span>
            </div>
            <LiquidGlassBadge label="Mục tiêu thiết yếu" tone="F2P" className="shrink-0" />
          </div>
          <div className="mt-3 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {cookie ? `${formatCoins(cookie.buyPrice)} coins` : 'Đang tải...'}
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">
            {cookieHoursApprox
              ? `~${cookieHoursApprox} giờ farm Garden/Zealot (4M/h) để duy trì 4 ngày Cookie miễn phí.`
              : 'Lấy 2 Cookie miễn phí đầu tiên ở Elizabeth & Security Quest!'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenWiki({ title: 'Summoning Eye', itemId: 'SUMMONING_EYE' })}
          className="m3-surface-interactive rounded-2xl p-5 text-left cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <WikiAssetIcon assetMap={assetMap} name="Summoning Eye" size="sm" />
              <span className="truncate text-sm font-semibold text-sky-800 dark:text-sky-200">
                Summoning Eye
              </span>
            </div>
            <LiquidGlassBadge label="The End" tone="EPIC" className="shrink-0" />
          </div>
          <div className="mt-3 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {eye ? `${formatCoins(eye.sellPrice)} coins` : 'Đang tải...'}
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">
            Giá bán ngay trên Bazaar — nguồn kiếm tiền Early-Mid cực tốt cho mọi người chơi.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenWiki({ title: 'Recombobulator 3000', itemId: 'RECOMBOBULATOR_3000' })}
          className="m3-surface-interactive rounded-2xl p-5 text-left cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <WikiAssetIcon assetMap={assetMap} name="Recombobulator 3000" size="sm" />
              <span className="truncate text-sm font-semibold text-slate-800 dark:text-zinc-100">
                Recombobulator 3000
              </span>
            </div>
            <LiquidGlassBadge label="LEGENDARY" tone="LEGENDARY" className="shrink-0" />
          </div>
          <div className="mt-3 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {recomb ? `${formatCoins(recomb.buyPrice)} coins` : 'Đang tải...'}
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">
            Chỉ nâng cấp Accessories bằng Recombobulator khi đã đạt ~600+ Magical Power.
          </p>
        </button>
      </div>

      {/* Upcoming Events + Daily Checklist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DailyChecklistCard onOpenWiki={onOpenWiki} />

        <LiquidGlassCard className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              <Flame className="h-5 w-5 text-orange-500" /> Sự Kiện Sắp Diễn Ra
            </h2>
            <LiquidGlassButton size="sm" variant="ghost" onClick={() => onNavigateTab('events')}>
              Xem tất cả
            </LiquidGlassButton>
          </div>
          <div className="space-y-3">
            {events.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => onOpenWiki({ title: ev.wikiTitle, category: 'Event' })}
                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-left transition-colors hover:border-sky-400 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-sky-400/40"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <WikiAssetIcon assetMap={assetMap} name={ev.wikiTitle} size="sm" rounded="lg" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">{ev.name}</span>
                      {ev.status === 'active' && <LiquidGlassBadge label="ĐANG DIỄN RA" tone="F2P" />}
                    </div>
                    <p className="truncate text-xs text-slate-500 dark:text-zinc-400">{ev.shortDesc}</p>
                  </div>
                </div>
                <div className="shrink-0 text-right font-mono text-sm font-semibold text-sky-700 dark:text-sky-300">
                  {ev.status === 'active'
                    ? `Còn ${formatCountdown(ev.endsInMs)}`
                    : formatCountdown(ev.startsInMs)}
                </div>
              </button>
            ))}
          </div>
        </LiquidGlassCard>
      </div>

      <LiquidGlassCard className="p-6">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" /> Đặc Quyền & Lệnh /warp Cho Rank{' '}
              <span className={`rounded-full border px-2 py-0.5 text-xs ${rankCfg.badgeClass}`}>
                {rankCfg.label}
              </span>
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-zinc-300">{rankCfg.summary}</p>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.03]">
            <div className="text-slate-500 dark:text-zinc-400">Wardrobe Slots</div>
            <div className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-white">
              {rankCfg.wardrobeSlots} slots
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.03]">
            <div className="text-slate-500 dark:text-zinc-400">Quick Craft</div>
            <div className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-white">
              {rankCfg.quickCraft ? 'Đã mở' : 'Dùng Compactor'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.03]">
            <div className="text-slate-500 dark:text-zinc-400">Epic Travel Scrolls</div>
            <div className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-white">
              {rankCfg.epicTravelScrolls ? 'Mở toàn bộ' : 'Chỉ Rare Scrolls'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.03]">
            <div className="text-slate-500 dark:text-zinc-400">Runecrafting Cap</div>
            <div className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-white">
              Lv.{rankCfg.runecraftingCap}
            </div>
          </div>
        </div>

        <div className="text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-2">
          Bấm để sao chép nhanh lệnh dịch chuyển (/warp):
        </div>
        <div className="flex flex-wrap gap-2">
          {WARP_COMMANDS.map((w) => {
            const locked = w.mvpPlusOnly && !rankCfg.epicTravelScrolls;
            return (
              <button
                key={w.command}
                type="button"
                onClick={() => copyWarp(w.command)}
                title={locked ? `${w.label} (Yêu cầu MVP+ trở lên)` : `Sao chép ${w.command} (${w.label})`}
                className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                  locked
                    ? 'border-slate-200 bg-slate-100/70 text-slate-400 dark:border-white/5 dark:bg-white/[0.02] dark:text-zinc-500'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-sky-400 dark:border-white/15 dark:bg-white/[0.05] dark:text-zinc-200'
                }`}
              >
                <span className="font-mono font-semibold text-sky-700 dark:text-sky-300">{w.command}</span>
                <span>• {w.label}</span>
                {w.mvpPlusOnly && (
                  <span className="rounded bg-cyan-100 px-1 text-[9px] font-bold text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300">
                    MVP+
                  </span>
                )}
                {copiedWarp === w.command ? (
                  <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3 opacity-60" />
                )}
              </button>
            );
          })}
        </div>
      </LiquidGlassCard>
    </div>
  );
}
