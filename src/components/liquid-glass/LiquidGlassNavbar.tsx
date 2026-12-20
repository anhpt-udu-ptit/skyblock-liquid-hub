import {
  BookOpen,
  Compass,
  LayoutDashboard,
  Loader2,
  Map,
  Moon,
  Search,
  Sun,
  TrendingUp,
  User,
  Wrench,
} from 'lucide-react';
import { LiquidGlassButton } from './LiquidGlassButton';
import { RANK_CONFIGS, RANK_LIST, type PlayerRank } from '../../lib/rankConfig';
import type { SyncedPlayerProfile } from '../../lib/playerApi';
import type { MainTabId, NavTarget } from '../../lib/navigation';

// Re-exported for compatibility with existing type imports.
export type TabId = NavTarget;

interface NavItem {
  id: MainTabId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Tổng Quan', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'progression', label: 'Lộ Trình', shortLabel: 'Lộ Trình', icon: Compass },
  { id: 'world', label: 'Thế Giới', shortLabel: 'Thế Giới', icon: Map },
  { id: 'codex', label: 'Wiki & Chế Tạo', shortLabel: 'Wiki', icon: BookOpen },
  { id: 'economy', label: 'Kinh Tế', shortLabel: 'Kinh Tế', icon: TrendingUp },
  { id: 'tools', label: 'Công Cụ', shortLabel: 'Công Cụ', icon: Wrench },
];

interface LiquidGlassNavbarProps {
  activeTab: MainTabId;
  onSelectTab: (tab: NavTarget) => void;
  onOpenSearch: () => void;
  apiOnline: boolean | null;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  uiScale: number;
  onChangeUiScale: (next: number) => void;
  selectedRank: PlayerRank;
  onChangeRank: (next: PlayerRank) => void;
  syncedProfile: SyncedPlayerProfile | null;
  autoSyncSec?: 0 | 30 | 60 | 120;
  profileSyncing?: boolean;
}

export function LiquidGlassNavbar({
  activeTab,
  onSelectTab,
  onOpenSearch,
  apiOnline,
  theme,
  onToggleTheme,
  uiScale,
  onChangeUiScale,
  selectedRank,
  onChangeRank,
  syncedProfile,
  autoSyncSec = 0,
  profileSyncing = false,
}: LiquidGlassNavbarProps) {
  const rankCfg = RANK_CONFIGS[selectedRank];
  const cycleRank = () => {
    const idx = RANK_LIST.findIndex((r) => r.id === selectedRank);
    const next = RANK_LIST[(idx + 1) % RANK_LIST.length];
    onChangeRank(next.id);
  };

  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-2.5 sm:px-5 lg:px-6">
        <div className="liquid-glass-surface mx-auto flex w-full max-w-[1920px] items-center justify-between gap-3 rounded-2xl px-3 py-2">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab('dashboard')}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-600/20 bg-sky-600 font-display text-sm font-bold text-white transition-opacity hover:opacity-90 dark:border-sky-400/35 dark:bg-sky-500/20 dark:text-sky-100 cursor-pointer"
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
                <span>{apiOnline === true ? 'API Live' : apiOnline === false ? 'Offline' : 'Đang kết nối...'}</span>
              </div>
            </div>
          </div>

          <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <LiquidGlassButton
                  key={item.id}
                  type="button"
                  size="sm"
                  variant={active ? 'primary' : 'ghost'}
                  active={active}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onSelectTab(item.id)}
                  className="shrink-0 whitespace-nowrap !px-3 !py-2 text-xs"
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </LiquidGlassButton>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className="flex h-8 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-sky-400 dark:border-white/15 dark:bg-white/[0.06] dark:text-zinc-200 cursor-pointer"
              title={
                syncedProfile
                  ? `${syncedProfile.username} • ${
                      profileSyncing
                        ? 'Đang tự đồng bộ...'
                        : autoSyncSec > 0
                        ? `Auto-Sync mỗi ${autoSyncSec}s`
                        : 'Auto-Sync đang tắt'
                    } • Cập nhật lúc ${new Date(syncedProfile.syncedAt).toLocaleTimeString('vi-VN')}`
                  : 'Đồng bộ tài khoản Minecraft'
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
                  {profileSyncing ? (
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

            <LiquidGlassButton
              type="button"
              size="sm"
              variant="secondary"
              onClick={onOpenSearch}
              aria-label="Tìm kiếm nhanh"
              title="Tìm kiếm nhanh (Ctrl+K)"
              className="h-8"
            >
              <Search className="h-3.5 w-3.5 text-sky-600 dark:text-sky-300" />
              <kbd className="hidden rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-black/40 dark:text-zinc-300 xl:inline">
                Ctrl K
              </kbd>
            </LiquidGlassButton>

            <div className="hidden xl:flex h-8 items-center rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-white/[0.06] p-0.5 text-[11px] font-mono">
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
              title={theme === 'light' ? 'Chuyển sang Dark Mode' : 'Chuyển sang Light Mode'}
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

      {/* Mobile & Tablet Bottom Glass Dock — 6 groups fit without scrolling */}
      <nav aria-label="Điều hướng di động" className="fixed inset-x-2 bottom-2.5 z-40 lg:hidden">
        <div className="liquid-glass-surface grid grid-cols-6 gap-1 rounded-2xl p-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onSelectTab(item.id)}
                className={`flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1.5 text-[10px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white shadow-xs dark:bg-sky-500/25 dark:text-sky-200'
                    : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white'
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
