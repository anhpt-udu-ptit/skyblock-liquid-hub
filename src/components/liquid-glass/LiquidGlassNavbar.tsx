import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Compass,
  Flame,
  LayoutDashboard,
  Loader2,
  Map,
  Moon,
  RefreshCw,
  Search,
  Sun,
  Trash2,
  TrendingUp,
  User,
  Wrench,
} from 'lucide-react';
import { LiquidGlassButton } from './LiquidGlassButton';
import { RANK_CONFIGS, RANK_LIST, type PlayerRank } from '../../lib/rankConfig';
import type {
  PlayerAccount,
  ProfileDelta,
  RecentSyncedAccount,
  SyncedPlayerProfile,
} from '../../lib/playerApi';
import { formatCoins } from '../../lib/hypixelApi';
import { GROUP_META, GROUP_SUB_TABS, type MainTabId, type NavTarget } from '../../lib/navigation';

export type TabId = NavTarget;

interface NavItem {
  id: MainTabId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: GROUP_META.dashboard.label, shortLabel: GROUP_META.dashboard.shortLabel, icon: LayoutDashboard },
  { id: 'progression', label: GROUP_META.progression.label, shortLabel: GROUP_META.progression.shortLabel, icon: Compass },
  { id: 'grinding', label: GROUP_META.grinding.label, shortLabel: GROUP_META.grinding.shortLabel, icon: Flame },
  { id: 'economy', label: GROUP_META.economy.label, shortLabel: GROUP_META.economy.shortLabel, icon: TrendingUp },
  { id: 'codex', label: GROUP_META.codex.label, shortLabel: GROUP_META.codex.shortLabel, icon: BookOpen },
  { id: 'world', label: GROUP_META.world.label, shortLabel: GROUP_META.world.shortLabel, icon: Map },
  { id: 'tools', label: GROUP_META.tools.label, shortLabel: GROUP_META.tools.shortLabel, icon: Wrench },
];

type AutoSyncInterval = 0 | 15 | 30 | 60 | 120;

interface LiquidGlassNavbarProps {
  activeTab: MainTabId;
  activeSubTab?: string;
  onSelectTab: (tab: NavTarget) => void;
  onOpenSearch: () => void;
  apiOnline: boolean | null;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  uiScale: number;
  onChangeUiScale: (next: number) => void;
  selectedRank: PlayerRank;
  onChangeRank: (next: PlayerRank) => void;
  syncedAccount?: PlayerAccount | null;
  syncedProfile: SyncedPlayerProfile | null;
  autoSyncSec?: AutoSyncInterval;
  onChangeAutoSyncSec?: (next: AutoSyncInterval) => void;
  profileSyncing?: boolean;
  lastProfileDelta?: ProfileDelta | null;
  recentAccounts?: RecentSyncedAccount[];
  onQuickSync?: (rawInput: string, profileId?: string) => Promise<void>;
  onManualRefresh?: () => Promise<void>;
  onDisconnect?: () => void;
}

const BADGE_STYLE: Record<string, string> = {
  AI: 'bg-violet-100 text-violet-800 dark:bg-violet-500/25 dark:text-violet-200',
  Hot: 'bg-amber-100 text-amber-900 dark:bg-amber-500/25 dark:text-amber-200',
  Live: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/25 dark:text-emerald-200',
  New: 'bg-sky-100 text-sky-800 dark:bg-sky-500/25 dark:text-sky-200',
  Mới: 'bg-sky-100 text-sky-800 dark:bg-sky-500/25 dark:text-sky-200',
};

export function LiquidGlassNavbar({
  activeTab,
  activeSubTab,
  onSelectTab,
  onOpenSearch,
  apiOnline,
  theme,
  onToggleTheme,
  uiScale,
  onChangeUiScale,
  selectedRank,
  onChangeRank,
  syncedAccount = null,
  syncedProfile,
  autoSyncSec = 30,
  onChangeAutoSyncSec,
  profileSyncing = false,
  lastProfileDelta = null,
  recentAccounts = [],
  onQuickSync,
  onManualRefresh,
  onDisconnect,
}: LiquidGlassNavbarProps) {
  const rankCfg = RANK_CONFIGS[selectedRank];
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [hoveredGroup, setHoveredGroup] = useState<MainTabId | null>(null);
  const [quickInput, setQuickInput] = useState('');
  const [quickBusy, setQuickBusy] = useState(false);
  const [quickError, setQuickError] = useState<string | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const closeHoverTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!popoverOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopoverOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [popoverOpen]);

  useEffect(() => {
    return () => {
      if (closeHoverTimerRef.current !== null) window.clearTimeout(closeHoverTimerRef.current);
    };
  }, []);

  const openGroupMenu = (id: MainTabId) => {
    if (closeHoverTimerRef.current !== null) {
      window.clearTimeout(closeHoverTimerRef.current);
      closeHoverTimerRef.current = null;
    }
    setHoveredGroup(id);
  };

  const scheduleCloseGroupMenu = () => {
    if (closeHoverTimerRef.current !== null) window.clearTimeout(closeHoverTimerRef.current);
    closeHoverTimerRef.current = window.setTimeout(() => {
      setHoveredGroup(null);
      closeHoverTimerRef.current = null;
    }, 120);
  };

  const cycleRank = () => {
    const idx = RANK_LIST.findIndex((r) => r.id === selectedRank);
    const next = RANK_LIST[(idx + 1) % RANK_LIST.length];
    onChangeRank(next.id);
  };

  const runQuickSync = async (raw: string, profileId?: string) => {
    if (!onQuickSync) {
      setPopoverOpen(false);
      onSelectTab('profile');
      return;
    }
    setQuickBusy(true);
    setQuickError(null);
    try {
      await onQuickSync(raw, profileId);
      setQuickInput('');
    } catch (err: any) {
      setQuickError(err?.message || 'Đồng bộ thất bại');
    } finally {
      setQuickBusy(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-2.5 sm:px-5 lg:px-6">
        <div className="liquid-glass-surface mx-auto flex w-full max-w-[1440px] items-center justify-between gap-2.5 rounded-2xl px-3 py-2">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab('dashboard')}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-500/30 bg-gradient-to-br from-sky-500 to-indigo-600 font-display text-sm font-extrabold text-white shadow-sm transition-transform hover:scale-105 cursor-pointer"
              aria-label="Về Tổng Quan"
            >
              SB
            </button>
            <div className="hidden sm:block">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelectTab('dashboard')}
                  className="font-display text-sm font-bold tracking-tight text-slate-900 dark:text-white cursor-pointer"
                >
                  SkyBlock Hub
                </button>
                <button
                  type="button"
                  onClick={cycleRank}
                  title={`Rank đang chọn: ${rankCfg.label} — Bấm để đổi Rank nhanh`}
                  className={`rounded-full border px-1.5 py-0.5 text-[10px] font-semibold transition-opacity hover:opacity-85 cursor-pointer ${rankCfg.badgeClass}`}
                >
                  {rankCfg.shortLabel}
                </button>
              </div>
              <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-zinc-400">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    apiOnline === true
                      ? 'bg-emerald-500'
                      : apiOnline === false
                      ? 'bg-rose-500'
                      : 'bg-amber-400 animate-pulse'
                  }`}
                />
                <span>{apiOnline === true ? 'API Trực tuyến' : apiOnline === false ? 'Ngoại tuyến' : 'Đang kết nối...'}</span>
              </div>
            </div>
          </div>

          <nav aria-label="Điều hướng chính" className="hidden items-center gap-0.5 lg:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const subItems = GROUP_SUB_TABS[item.id];
              const menuOpen = hoveredGroup === item.id && Boolean(subItems?.length);
              return (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => subItems && openGroupMenu(item.id)}
                  onMouseLeave={() => subItems && scheduleCloseGroupMenu()}
                >
                  <LiquidGlassButton
                    type="button"
                    size="sm"
                    variant={active ? 'primary' : 'ghost'}
                    active={active}
                    aria-current={active ? 'page' : undefined}
                    aria-haspopup={subItems ? 'menu' : undefined}
                    aria-expanded={subItems ? menuOpen : undefined}
                    onClick={() => {
                      setHoveredGroup(null);
                      onSelectTab(item.id);
                    }}
                    onFocus={() => subItems && openGroupMenu(item.id)}
                    className="shrink-0 whitespace-nowrap !px-2.5 !py-2 text-xs"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden 2xl:inline">{item.label}</span>
                    <span className="2xl:hidden">{item.shortLabel}</span>
                    {subItems && (
                      <ChevronDown className={`h-3 w-3 opacity-60 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
                    )}
                  </LiquidGlassButton>

                  {menuOpen && subItems && (
                    <div
                      role="menu"
                      aria-label={`Danh mục con ${item.label}`}
                      className="absolute left-0 top-full z-50 pt-2"
                    >
                      <div className="w-76 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xl dark:border-slate-700/90 dark:bg-[#0e1523]">
                        <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {item.label}
                        </div>
                        {subItems.map((sub) => {
                          const isCurrent = active && activeSubTab === sub.id;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setHoveredGroup(null);
                                onSelectTab(sub.id as NavTarget);
                              }}
                              className={`flex w-full flex-col gap-0.5 rounded-xl border-l-2 px-2.5 py-2 text-left transition-colors cursor-pointer ${
                                isCurrent
                                  ? 'border-sky-600 bg-sky-50 text-sky-950 dark:border-sky-400 dark:bg-sky-500/20 dark:text-sky-50'
                                  : 'border-transparent text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-white/[0.07]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold">{sub.label}</span>
                                {sub.badge && (
                                  <span
                                    className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold ${
                                      BADGE_STYLE[sub.badge] || 'bg-slate-100 text-slate-700'
                                    }`}
                                  >
                                    {sub.badge}
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] leading-snug text-slate-500 dark:text-zinc-400">
                                {sub.desc}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="relative" ref={popoverRef}>
              <button
                type="button"
                onClick={() => setPopoverOpen((prev) => !prev)}
                aria-expanded={popoverOpen}
                aria-haspopup="dialog"
                className="flex h-8 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-sky-400 dark:border-white/15 dark:bg-white/[0.06] dark:text-zinc-200 cursor-pointer"
                title={
                  syncedProfile
                    ? `${syncedProfile.username} • ${
                        profileSyncing
                          ? 'Đang tự đồng bộ...'
                          : autoSyncSec > 0
                          ? `Auto-Sync mỗi ${autoSyncSec}s`
                          : 'Auto-Sync đang tắt'
                      }`
                    : 'Đồng bộ nhanh tài khoản Minecraft'
                }
              >
                {syncedProfile ? (
                  <>
                    <img
                      src={syncedProfile.avatarUrl}
                      alt={syncedProfile.username}
                      className="h-4 w-4 rounded pixelated"
                    />
                    <span className="max-w-[84px] truncate font-semibold text-slate-900 dark:text-white">
                      {syncedProfile.username}
                    </span>
                    {profileSyncing || quickBusy ? (
                      <Loader2 className="h-3 w-3 shrink-0 animate-spin text-sky-600 dark:text-sky-400" />
                    ) : (
                      autoSyncSec > 0 && (
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500 animate-pulse"
                          aria-hidden="true"
                        />
                      )
                    )}
                  </>
                ) : (
                  <>
                    <User className="h-3.5 w-3.5 text-sky-600 dark:text-sky-300" />
                    <span className="hidden xl:inline">Đồng bộ IGN</span>
                  </>
                )}
              </button>

              {popoverOpen && (
                <div
                  role="dialog"
                  aria-label="Đồng bộ nhanh tài khoản SkyBlock"
                  className="fixed right-3 top-14 z-50 w-[min(92vw,22rem)] rounded-2xl border border-slate-200 bg-white/95 p-3.5 shadow-xl backdrop-blur-xl sm:absolute sm:right-0 sm:top-10 dark:border-white/15 dark:bg-[#121826]/95 space-y-3"
                >
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      runQuickSync(quickInput);
                    }}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      value={quickInput}
                      onChange={(e) => setQuickInput(e.target.value)}
                      placeholder="IGN hoặc IGN/Profile (vd: Refraction/Apple)"
                      className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
                    />
                    <button
                      type="submit"
                      disabled={quickBusy || !quickInput.trim()}
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-xl bg-sky-600 px-2.5 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
                    >
                      {quickBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                      <span>Đồng bộ</span>
                    </button>
                  </form>

                  {quickError && (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300">
                      {quickError}
                    </div>
                  )}

                  {syncedProfile && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5 dark:border-white/10 dark:bg-white/[0.04] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={syncedProfile.avatarUrl}
                            alt={syncedProfile.username}
                            className="h-7 w-7 rounded-lg pixelated"
                          />
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
                              {syncedProfile.username} • Lv.{syncedProfile.skyblockLevel}
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                              {syncedProfile.profileName} • {formatCoins(syncedProfile.purse + syncedProfile.bankBalance)} coins
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onManualRefresh?.()}
                          disabled={profileSyncing}
                          title="Làm mới ngay"
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:text-sky-600 dark:border-white/15 dark:bg-white/5 dark:text-zinc-300 cursor-pointer"
                        >
                          <RefreshCw className={`h-3.5 w-3.5 ${profileSyncing ? 'animate-spin' : ''}`} />
                        </button>
                      </div>

                      {lastProfileDelta && Math.abs(lastProfileDelta.purseBankDiff) >= 1 && (
                        <div
                          className={`text-[10px] font-semibold ${
                            lastProfileDelta.purseBankDiff >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          Biến động vừa qua: {lastProfileDelta.purseBankDiff >= 0 ? '+' : ''}
                          {formatCoins(lastProfileDelta.purseBankDiff)} coins
                        </div>
                      )}

                      {syncedAccount && syncedAccount.profiles.length > 1 && (
                        <div className="flex flex-wrap gap-1">
                          {syncedAccount.profiles.slice(0, 6).map((p) => {
                            const active = p.profileId === syncedProfile.profileId;
                            return (
                              <button
                                key={p.profileId}
                                type="button"
                                disabled={quickBusy || profileSyncing}
                                onClick={() => runQuickSync(syncedAccount.name, p.profileId)}
                                className={`rounded-md border px-2 py-0.5 text-[10px] font-medium cursor-pointer ${
                                  active
                                    ? 'border-sky-500 bg-sky-600 text-white'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-white/5 dark:text-zinc-300'
                                }`}
                              >
                                {p.profileName}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {onChangeAutoSyncSec && (
                        <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-200/80 dark:border-white/10">
                          <span className="text-[10px] text-slate-500 dark:text-zinc-400">Tự sync:</span>
                          <div className="flex gap-1">
                            {([15, 30, 60, 0] as AutoSyncInterval[]).map((sec) => (
                              <button
                                key={sec}
                                type="button"
                                onClick={() => onChangeAutoSyncSec(sec)}
                                className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold cursor-pointer ${
                                  autoSyncSec === sec
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-white text-slate-600 border border-slate-200 dark:bg-white/5 dark:text-zinc-300 dark:border-white/10'
                                }`}
                              >
                                {sec === 0 ? 'Tắt' : `${sec}s`}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {recentAccounts.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Tài khoản gần đây
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {recentAccounts.map((acc) => (
                          <button
                            key={acc.uuid}
                            type="button"
                            disabled={quickBusy}
                            onClick={() => runQuickSync(acc.name, acc.lastProfileId)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-white/5 dark:text-zinc-200 cursor-pointer"
                          >
                            <img src={acc.avatarUrl} alt="" className="h-3.5 w-3.5 rounded pixelated" />
                            <span>{acc.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/80 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => {
                        setPopoverOpen(false);
                        onSelectTab('profile');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline dark:text-sky-400 cursor-pointer"
                    >
                      <span>Mở trang Hồ sơ đầy đủ</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    {syncedProfile && onDisconnect && (
                      <button
                        type="button"
                        onClick={() => {
                          onDisconnect();
                          setPopoverOpen(false);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 hover:underline dark:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Ngắt</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <LiquidGlassButton
              type="button"
              size="sm"
              variant="secondary"
              onClick={onOpenSearch}
              aria-label="Tìm kiếm nhanh"
              title="Tìm kiếm nhanh & lối tắt (Ctrl+K)"
              className="h-8"
            >
              <Search className="h-3.5 w-3.5 text-sky-600 dark:text-sky-300" />
              <span className="hidden text-[11px] font-normal text-slate-500 dark:text-zinc-400 2xl:inline">
                Tìm nhanh...
              </span>
              <kbd className="hidden rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-black/40 dark:text-zinc-300 xl:inline">
                Ctrl K
              </kbd>
            </LiquidGlassButton>

            <div className="hidden 2xl:flex h-8 items-center rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-white/[0.06] p-0.5 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => onChangeUiScale(Math.max(85, uiScale - 5))}
                className="px-1.5 py-1 text-slate-600 hover:text-slate-900 dark:text-zinc-300 dark:hover:text-white cursor-pointer"
                title="Thu nhỏ giao diện"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => onChangeUiScale(100)}
                className="px-1.5 py-1 font-semibold text-slate-800 dark:text-white cursor-pointer"
                title="Đặt lại 100%"
              >
                {uiScale}%
              </button>
              <button
                type="button"
                onClick={() => onChangeUiScale(Math.min(130, uiScale + 5))}
                className="px-1.5 py-1 text-slate-600 hover:text-slate-900 dark:text-zinc-300 dark:hover:text-white cursor-pointer"
                title="Phóng to giao diện"
              >
                A+
              </button>
            </div>

            <LiquidGlassButton
              type="button"
              size="sm"
              variant="secondary"
              onClick={onToggleTheme}
              title={theme === 'light' ? 'Chuyển sang chế độ Tối' : 'Chuyển sang chế độ Sáng'}
              aria-label="Đổi giao diện Sáng/Tối"
              className="h-8 w-8 !px-0"
            >
              {theme === 'light' ? (
                <Moon className="h-3.5 w-3.5 text-slate-700" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-amber-300" />
              )}
            </LiquidGlassButton>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Bottom Glass Dock */}
      <nav aria-label="Điều hướng di động" className="fixed inset-x-2 bottom-2.5 z-40 lg:hidden">
        <div className="liquid-glass-surface grid grid-cols-7 gap-0.5 rounded-2xl p-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onSelectTab(item.id)}
                className={`flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-0 py-1.5 text-[9px] tracking-[-0.02em] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                    : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="w-full truncate text-center leading-tight">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
