import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Clock,
  Crown,
  Flame,
  ShieldCheck,
  User,
} from 'lucide-react';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { WikiAssetIcon } from '../components/WikiAssetIcon';
import { DailyChecklistCard } from '../components/DailyChecklistCard';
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
import { ROADMAP_STEPS } from '../data/roadmap';

interface DashboardViewProps {
  bazaar: Record<string, BazaarProduct>;
  election: ElectionData | null;
  completedIds: Set<string>;
  wikiCount: number;
  itemsCount: number;
  assetMap: AssetMap;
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
  syncedProfile,
  onNavigateTab,
  onOpenWiki,
}: DashboardViewProps) {
  const [now, setNow] = useState(Date.now());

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

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <LiquidGlassCard variant="elevated" className="p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <LiquidGlassBadge label="F2P / Non-Rank Optimized" tone="F2P" />
              <LiquidGlassBadge
                label={`${wikiCount.toLocaleString()} Trang Wiki • ${itemsCount.toLocaleString()} Items`}
                tone="DIVINE"
              />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Trung tâm Công cụ Hypixel SkyBlock
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-300 sm:text-base">
              Bản đồ thực tế top-down kèm tọa độ NPC, lộ trình từ 0 → Endgame cho tài khoản Free,
              đồng bộ trực tiếp tài khoản Minecraft và bảng giá Bazaar / Auction House thời gian thực.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <LiquidGlassButton variant="primary" onClick={() => onNavigateTab('profile')}>
                <User className="h-4 w-4" />
                <span>
                  {syncedProfile
                    ? `${syncedProfile.username} (Lv.${syncedProfile.skyblockLevel})`
                    : 'Đồng bộ Tài khoản'}
                </span>
              </LiquidGlassButton>
              <LiquidGlassButton variant="secondary" onClick={() => onNavigateTab('map')}>
                <span>Bản Đồ Thực Tế & NPC</span>
              </LiquidGlassButton>
              <LiquidGlassButton variant="secondary" onClick={() => onNavigateTab('roadmap')}>
                <span>Roadmap ({progressPct}%)</span>
                <ArrowRight className="h-4 w-4" />
              </LiquidGlassButton>
              <LiquidGlassButton variant="accent" onClick={() => onNavigateTab('calculators')}>
                <Calculator className="h-4 w-4" />
                <span>Tính Toán F2P</span>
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
                <div key={p.name} className="mt-1 truncate text-xs text-slate-700 dark:text-zinc-300">
                  • <span className="font-semibold text-amber-800 dark:text-amber-200">{p.name}:</span>{' '}
                  {p.description}
                </div>
              ))}
            </div>
          </div>
        </div>
      </LiquidGlassCard>

      {/* Live F2P Economy Snapshot */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <LiquidGlassCard className="p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <WikiAssetIcon assetMap={assetMap} name="Booster Cookie" size="sm" />
              <span className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                Booster Cookie (BZ)
              </span>
            </div>
            <LiquidGlassBadge label="F2P Mục tiêu" tone="F2P" />
          </div>
          <div className="mt-3 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {cookie ? `${formatCoins(cookie.buyPrice)} coins` : 'Đang tải...'}
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">
            {cookieHoursApprox
              ? `~${cookieHoursApprox} giờ farm Garden/Zealot (4M/h) để duy trì 4 ngày Cookie miễn phí.`
              : 'Lấy 2 Cookie miễn phí đầu tiên ở Elizabeth & Security Quest!'}
          </p>
        </LiquidGlassCard>

        <LiquidGlassCard className="p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <WikiAssetIcon assetMap={assetMap} name="Summoning Eye" size="sm" />
              <span className="text-sm font-semibold text-sky-800 dark:text-sky-200">
                Summoning Eye
              </span>
            </div>
            <LiquidGlassBadge label="The End" tone="EPIC" />
          </div>
          <div className="mt-3 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {eye ? `${formatCoins(eye.sellPrice)} coins` : 'Đang tải...'}
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">
            Giá bán ngay trên Bazaar — nguồn kiếm tiền Early-Mid cực tốt cho tài khoản Free.
          </p>
        </LiquidGlassCard>

        <LiquidGlassCard className="p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <WikiAssetIcon assetMap={assetMap} name="Recombobulator 3000" size="sm" />
              <span className="text-sm font-semibold text-slate-800 dark:text-zinc-100">
                Recombobulator 3000
              </span>
            </div>
            <LiquidGlassBadge label="LEGENDARY" tone="LEGENDARY" />
          </div>
          <div className="mt-3 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {recomb ? `${formatCoins(recomb.buyPrice)} coins` : 'Đang tải...'}
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">
            Chỉ nâng cấp Accessories bằng Recombobulator khi đã đạt ~600+ Magical Power.
          </p>
        </LiquidGlassCard>
      </div>

      {/* Upcoming Events + Daily F2P Checklist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DailyChecklistCard />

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
              <div
                key={ev.id}
                onClick={() => onOpenWiki({ title: ev.wikiTitle, category: 'Event' })}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 transition-colors hover:border-sky-400 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-sky-400/40"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <WikiAssetIcon assetMap={assetMap} name={ev.wikiTitle} size="sm" rounded="lg" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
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
              </div>
            ))}
          </div>
        </LiquidGlassCard>
      </div>

      <LiquidGlassCard className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
            <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" /> Quy Tắc Vàng Cho Tài Khoản Free
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-sm text-slate-700 dark:text-zinc-300">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
            <strong className="text-emerald-700 dark:text-emerald-300">1. Hai Cookie miễn phí đầu game:</strong> Lấy 1
            từ Elizabeth (Community Center) và 1 từ Brigette (Security Hall) — đừng bỏ phí 8 ngày buff.
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
            <strong className="text-sky-700 dark:text-sky-300">2. Bù đắp thiếu Quick Craft & Wardrobe:</strong>{' '}
            Mua Personal Compactor 4000 càng sớm càng tốt; dùng 2 slot Wardrobe cho 1 bộ Combat + 1 bộ Mining/Farming.
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
            <strong className="text-amber-700 dark:text-amber-300">3. Di chuyển không cần MVP+:</strong> Đặt Portal
            trên Private Island, mua Rare Travel Scrolls (`/warp hub`, `/warp end`, `/warp mines`) + Aspect of the End.
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
            <strong className="text-slate-900 dark:text-zinc-100">4. Rift Dimension mỗi 4 tiếng:</strong> Vào miễn
            phí tại Wizard Tower (Hub) để kiếm hàng chục triệu coins không phụ thuộc đồ ngoài.
          </div>
        </div>
      </LiquidGlassCard>
    </div>
  );
}
