import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Brain,
  Calculator,
  Check,
  Clock,
  Compass,
  Copy,
  Crown,
  Flame,
  Map,
  ShieldCheck,
  TrendingUp,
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

const FEATURE_PILLARS: Array<{
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  links: Array<{ label: string; tab: TabId }>;
}> = [
  {
    title: 'Kiếm Tiền & Bazaar',
    desc: 'Tìm cách kiếm coins/giờ cao nhất, tự động lật kèo & đúc Forge.',
    icon: TrendingUp,
    accent: 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-400/25',
    links: [
      { label: 'AI Dự Đoán Flip', tab: 'ai-flip' },
      { label: '24 Cách Kiếm Tiền', tab: 'money-guide' },
      { label: 'Bazaar Flipper', tab: 'flip' },
      { label: 'Giá Live & AH', tab: 'market' },
    ],
  },
  {
    title: 'Lộ Trình & Hồ Sơ',
    desc: 'Đồng bộ tài khoản 15s, soi 50 chỉ số /stats & AI chỉ nút cổ chai.',
    icon: Compass,
    accent: 'text-sky-600 bg-sky-50 border-sky-200 dark:text-sky-300 dark:bg-sky-500/15 dark:border-sky-400/25',
    links: [
      { label: 'Lộ Trình 0→Endgame', tab: 'roadmap' },
      { label: 'AI Cố Vấn', tab: 'ai-advisor' },
      { label: 'Nhiệm Vụ', tab: 'quests' },
      { label: 'Hồ Sơ IGN', tab: 'profile' },
    ],
  },
  {
    title: 'Trang Bị & Wiki',
    desc: 'Bảng xếp hạng meta S+++ → F, công thức chế tạo & 19,000+ mục Wiki.',
    icon: BookOpen,
    accent: 'text-amber-600 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-500/15 dark:border-amber-400/25',
    links: [
      { label: 'Xếp Hạng S+++ → F', tab: 'tierlist' },
      { label: 'Chế Tạo & Gear', tab: 'crafting' },
      { label: 'Từ Điển & NPC', tab: 'encyclopedia' },
    ],
  },
  {
    title: 'Đảo, Sự Kiện & Cày Cấp',
    desc: 'Bản đồ Fairy Souls, lịch sự kiện, 12 Skills & 20 Collections cốt lõi.',
    icon: Map,
    accent: 'text-violet-600 bg-violet-50 border-violet-200 dark:text-violet-300 dark:bg-violet-500/15 dark:border-violet-400/25',
    links: [
      { label: 'Bản Đồ & Souls', tab: 'map' },
      { label: 'Lịch Sự Kiện', tab: 'events' },
      { label: 'Cày 12 Skills', tab: 'skills' },
      { label: '20 Collections', tab: 'collections' },
      { label: 'Hệ Thống & Cơ Chế', tab: 'upgrades' },
    ],
  },
  {
    title: '6 Máy Tính Chuyên Sâu',
    desc: 'Tính chuẩn Cookie & Bits, Minion AFK, Câu cá cap 350 & Sát thương.',
    icon: Calculator,
    accent: 'text-rose-600 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-500/15 dark:border-rose-400/25',
    links: [
      { label: 'Tối Ưu Câu Cá', tab: 'fishing' },
      { label: 'Cookie & Bits', tab: 'cookie' },
      { label: 'Lãi Minion', tab: 'minion' },
      { label: 'Magical Power', tab: 'mp' },
      { label: 'Sát Thương', tab: 'damage' },
      { label: 'Skill XP', tab: 'skillxp' },
    ],
  },
];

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
  const upcomingEvents = getUpcomingEvents(now);
  const nextEvent = upcomingEvents[0];
  const events = upcomingEvents.slice(0, 4);
  const validCompletedCount = ROADMAP_STEPS.filter((s) => completedIds.has(s.id)).length;
  const progressPct = Math.min(100, Math.max(0, Math.round((validCompletedCount / ROADMAP_STEPS.length) * 100)));

  const cookie = bazaar['BOOSTER_COOKIE'];
  const recomb = bazaar['RECOMBOBULATOR_3000'];
  const eye = bazaar['SUMMONING_EYE'];
  const cookieHoursApprox = cookie ? (cookie.buyPrice / 4_000_000).toFixed(1) : null;
  const flipBrainSummary = summarizeFlipBrain(loadFlipLearningState());
  const advisorBrain = loadAdvisorLearningState();

  return (
    <div className="space-y-5">
      {/* Vùng 1: Bento Trạng Thái Thực Tế */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Account & Rank Status */}
        <LiquidGlassCard variant="elevated" className="p-5 sm:p-6 lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <LiquidGlassBadge label={`${wikiCount.toLocaleString()} Wiki • ${itemsCount.toLocaleString()} Items`} tone="DIVINE" />
              <LiquidGlassBadge label={`Lộ trình ${progressPct}%`} tone="F2P" />
            </div>

            {syncedProfile ? (
              <div className="flex items-center gap-3">
                <img
                  src={syncedProfile.avatarUrl}
                  alt={syncedProfile.username}
                  className="h-12 w-12 rounded-xl border border-slate-200 dark:border-white/15 pixelated"
                />
                <div className="min-w-0">
                  <h1 className="truncate font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    {syncedProfile.username}
                  </h1>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-xs text-slate-600 dark:text-zinc-300">
                    <span>Lv.{syncedProfile.skyblockLevel}</span>
                    <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                      {formatCoins(syncedProfile.purse + syncedProfile.bankBalance)} coins
                    </span>
                    <span>{syncedProfile.magicalPower} MP</span>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  SkyBlock Liquid Hub
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-zinc-300">
                  Trung tâm tra cứu, tính toán kiếm tiền và lộ trình từ 0 → Endgame — đồng bộ IGN để AI cá nhân hóa toàn bộ công cụ.
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400">Rank:</span>
              {RANK_LIST.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onChangeRank(r.id)}
                  className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                    selectedRank === r.id
                      ? `${r.badgeClass} ring-2 ring-sky-400/40`
                      : 'border-slate-200 bg-white text-slate-600 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300'
                  }`}
                >
                  {r.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <LiquidGlassButton size="sm" variant="primary" onClick={() => onNavigateTab('profile')}>
              <User className="h-3.5 w-3.5" />
              <span>{syncedProfile ? 'Hồ Sơ & 50 Chỉ Số' : 'Đồng Bộ Tài Khoản'}</span>
            </LiquidGlassButton>
            <LiquidGlassButton size="sm" variant="accent" onClick={() => onNavigateTab('money-guide')}>
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Kiếm Tiền Nhanh Nhất</span>
            </LiquidGlassButton>
            <LiquidGlassButton size="sm" variant="secondary" onClick={() => onNavigateTab('ai-advisor')}>
              <Brain className="h-3.5 w-3.5" />
              <span>AI Cố Vấn</span>
            </LiquidGlassButton>
          </div>
        </LiquidGlassCard>

        {/* Live SkyBlock Clock + Next Event */}
        <LiquidGlassCard className="p-5 lg:col-span-3 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-sky-700 dark:text-sky-300">
              <span className="flex items-center gap-1.5 font-semibold">
                <Clock className="h-3.5 w-3.5" /> Thời gian SkyBlock
              </span>
              <span>{sbDate.isNight ? '🌙 Đêm' : '☀️ Ngày'}</span>
            </div>
            <div className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Year {sbDate.year} • {sbDate.monthName} {sbDate.day}
            </div>
            <div className="font-mono text-xs text-slate-500 dark:text-zinc-400">
              Giờ game: {sbDate.formattedTime}
            </div>
          </div>

          {nextEvent && (
            <div className="ui-well rounded-xl p-3 space-y-1">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-orange-600 dark:text-orange-300">Sự kiện gần nhất</span>
                {nextEvent.status === 'active' && <LiquidGlassBadge label="LIVE" tone="F2P" />}
              </div>
              <div className="truncate text-sm font-bold text-slate-900 dark:text-white">
                {nextEvent.name}
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-semibold text-sky-700 dark:text-sky-300">
                  {nextEvent.status === 'active'
                    ? `Còn ${formatCountdown(nextEvent.endsInMs)}`
                    : formatCountdown(nextEvent.startsInMs)}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigateTab('events')}
                  className="font-semibold text-sky-600 hover:underline dark:text-sky-300 cursor-pointer"
                >
                  Lịch →
                </button>
              </div>
            </div>
          )}
        </LiquidGlassCard>

        {/* Mayor & AI Brain v4 Status */}
        <LiquidGlassCard className="p-5 lg:col-span-4 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-amber-700 dark:text-amber-300">
              <span className="flex items-center gap-1.5 font-semibold">
                <Crown className="h-3.5 w-3.5" /> Mayor Đương Nhiệm
              </span>
              {election && <span className="font-mono">Year {election.year}</span>}
            </div>
            <div className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {election ? election.mayorName : 'Đang tải Mayor...'}
              {election?.ministerName && (
                <span className="ml-2 text-xs font-medium text-amber-700 dark:text-amber-200/90">
                  (+ {election.ministerName})
                </span>
              )}
            </div>
            {election?.mayorPerks?.slice(0, 2).map((p) => (
              <div key={p.name} className="line-clamp-1 text-xs text-slate-600 dark:text-zinc-300">
                • <strong className="text-amber-800 dark:text-amber-200">{p.name}:</strong> {p.description}
              </div>
            ))}
          </div>

          <div className="ui-well rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-violet-700 dark:text-violet-300">
                <Brain className="h-3.5 w-3.5" />
                <span>AI Tự Học v4</span>
              </div>
              <div className="font-mono text-[11px] text-slate-600 dark:text-zinc-300">
                Flip Gen #{flipBrainSummary.generation} ({flipBrainSummary.forecastAccuracyPct}%) • Cố vấn #{advisorBrain.generation}
              </div>
            </div>
            <LiquidGlassButton size="sm" variant="secondary" onClick={() => onNavigateTab('ai-flip')}>
              <span>Mở AI Flip</span>
              <ArrowRight className="h-3 w-3" />
            </LiquidGlassButton>
          </div>
        </LiquidGlassCard>
      </div>

      {/* Vùng 2: Bản Đồ Chức Năng Tinh Gọn (5 Trụ Cột — 1 Cú Nhấp Tới Mọi Công Cụ) */}
      <section aria-label="Bản đồ chức năng nhanh" className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Truy cập nhanh toàn bộ chức năng
          </h2>
          <span className="text-xs text-slate-500 dark:text-zinc-400">
            Mẹo: nhấn <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] dark:border-white/20 dark:bg-white/10">Ctrl K</kbd> để tìm mọi thứ
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
          {FEATURE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <LiquidGlassCard key={pillar.title} className="p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border ${pillar.accent}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="text-[11px] leading-relaxed text-slate-500 dark:text-zinc-400">
                    {pillar.desc}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {pillar.links.map((lk) => (
                    <button
                      key={lk.tab}
                      type="button"
                      onClick={() => onNavigateTab(lk.tab)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-sky-400 hover:bg-sky-50 hover:text-sky-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-sky-400/50 dark:hover:text-sky-200 cursor-pointer"
                    >
                      {lk.label}
                    </button>
                  ))}
                </div>
              </LiquidGlassCard>
            );
          })}
        </div>
      </section>

      {/* Vùng 3: Live Market Benchmarks */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onOpenWiki({ title: 'Booster Cookie', itemId: 'BOOSTER_COOKIE' })}
          className="m3-surface-interactive rounded-2xl p-4 sm:p-5 text-left cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <WikiAssetIcon assetMap={assetMap} name="Booster Cookie" size="sm" />
              <span className="truncate text-sm font-semibold text-amber-800 dark:text-amber-200">
                Booster Cookie (BZ)
              </span>
            </div>
            <LiquidGlassBadge label="Thiết yếu" tone="F2P" className="shrink-0" />
          </div>
          <div className="mt-2.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {cookie ? `${formatCoins(cookie.buyPrice)} coins` : 'Đang tải...'}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            {cookieHoursApprox
              ? `~${cookieHoursApprox}h farm (4M/h) cho 4 ngày buff & Bits.`
              : 'Lấy Cookie miễn phí đầu tiên tại Elizabeth.'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenWiki({ title: 'Summoning Eye', itemId: 'SUMMONING_EYE' })}
          className="m3-surface-interactive rounded-2xl p-4 sm:p-5 text-left cursor-pointer"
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
          <div className="mt-2.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {eye ? `${formatCoins(eye.sellPrice)} coins` : 'Đang tải...'}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            Giá bán ngay Bazaar — chỉ báo chuẩn farm Zealot Bruisers.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenWiki({ title: 'Recombobulator 3000', itemId: 'RECOMBOBULATOR_3000' })}
          className="m3-surface-interactive rounded-2xl p-4 sm:p-5 text-left cursor-pointer"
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
          <div className="mt-2.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {recomb ? `${formatCoins(recomb.buyPrice)} coins` : 'Đang tải...'}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            Chỉ nên dùng cho Talisman khi đã đạt ~600+ Magical Power.
          </p>
        </button>
      </div>

      {/* Vùng 4: Daily Checklist + Upcoming Events */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <DailyChecklistCard onOpenWiki={onOpenWiki} />

        <LiquidGlassCard className="p-5 sm:p-6">
          <div className="mb-3.5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              <Flame className="h-5 w-5 text-orange-500" /> Sự Kiện Sắp Diễn Ra
            </h2>
            <LiquidGlassButton size="sm" variant="ghost" onClick={() => onNavigateTab('events')}>
              Xem tất cả
            </LiquidGlassButton>
          </div>
          <div className="space-y-2.5">
            {events.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => onOpenWiki({ title: ev.wikiTitle, category: 'Event' })}
                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-left transition-colors hover:border-sky-400 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-sky-400/40"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <WikiAssetIcon assetMap={assetMap} name={ev.wikiTitle} size="sm" rounded="lg" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-slate-900 dark:text-white">{ev.name}</span>
                      {ev.status === 'active' && <LiquidGlassBadge label="LIVE" tone="F2P" />}
                    </div>
                    <p className="truncate text-xs text-slate-500 dark:text-zinc-400">{ev.shortDesc}</p>
                  </div>
                </div>
                <div className="shrink-0 text-right font-mono text-xs sm:text-sm font-semibold text-sky-700 dark:text-sky-300">
                  {ev.status === 'active'
                    ? `Còn ${formatCountdown(ev.endsInMs)}`
                    : formatCountdown(ev.startsInMs)}
                </div>
              </button>
            ))}
          </div>
        </LiquidGlassCard>
      </div>

      {/* Rank Perks & Quick Warps */}
      <LiquidGlassCard className="p-5 sm:p-6">
        <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex flex-wrap items-center gap-2 font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <span>Đặc Quyền &amp; Lệnh /warp Nhanh</span>
              <span className={`rounded-full border px-2 py-0.5 text-xs ${rankCfg.badgeClass}`}>
                {rankCfg.label}
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-zinc-300">{rankCfg.summary}</p>
          </div>
        </div>

        <div className="mb-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-xs">
          <div className="ui-well rounded-xl p-2.5">
            <div className="text-[11px] text-slate-500 dark:text-zinc-400">Wardrobe Slots</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 dark:text-white">
              {rankCfg.wardrobeSlots} slots
            </div>
          </div>
          <div className="ui-well rounded-xl p-2.5">
            <div className="text-[11px] text-slate-500 dark:text-zinc-400">Quick Craft</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 dark:text-white">
              {rankCfg.quickCraft ? 'Đã mở' : 'Dùng Compactor'}
            </div>
          </div>
          <div className="ui-well rounded-xl p-2.5">
            <div className="text-[11px] text-slate-500 dark:text-zinc-400">Epic Travel Scrolls</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 dark:text-white">
              {rankCfg.epicTravelScrolls ? 'Mở toàn bộ' : 'Chỉ Rare'}
            </div>
          </div>
          <div className="ui-well rounded-xl p-2.5">
            <div className="text-[11px] text-slate-500 dark:text-zinc-400">Runecrafting Cap</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 dark:text-white">
              Lv.{rankCfg.runecraftingCap}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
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
                <span className="hidden sm:inline">• {w.label}</span>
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
