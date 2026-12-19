import {
  BookOpen,
  Calculator,
  Calendar,
  Compass,
  Hammer,
  LayoutDashboard,
  Map,
  Moon,
  ScrollText,
  Search,
  Sun,
  TrendingUp,
  User,
} from 'lucide-react';
import { LiquidGlassButton } from './LiquidGlassButton';
import { RANK_CONFIGS, RANK_LIST, type PlayerRank } from '../../lib/rankConfig';
import type { SyncedPlayerProfile } from '../../lib/playerApi';

export type TabId =
  | 'dashboard'
  | 'profile'
  | 'map'
  | 'roadmap'
  | 'quests'
  | 'encyclopedia'
  | 'market'
  | 'crafting'
  | 'calculators'
  | 'events';

interface NavItem {
  id: TabId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Tổng Quan', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'profile', label: 'Hồ Sơ', shortLabel: 'Profile', icon: User },
  { id: 'map', label: 'Bản Đồ', shortLabel: 'Map', icon: Map },
  { id: 'roadmap', label: 'Roadmap', shortLabel: 'Road', icon: Compass },
  { id: 'quests', label: 'Nhiệm Vụ', shortLabel: 'Quest', icon: ScrollText },
  { id: 'encyclopedia', label: 'Kho Wiki', shortLabel: 'Wiki', icon: BookOpen },
  { id: 'market', label: 'Thị Trường', shortLabel: 'Market', icon: TrendingUp },
  { id: 'crafting', label: 'Chế Tạo', shortLabel: 'Craft', icon: Hammer },
  { id: 'calculators', label: 'Tính Toán', shortLabel: 'Calc', icon: Calculator },
  { id: 'events', label: 'Sự Kiện', shortLabel: 'Events', icon: Calendar },
];

interface LiquidGlassNavbarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  onOpenSearch: () => void;
  apiOnline: boolean | null;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  uiScale: number;
  onChangeUiScale: (next: number) => void;
  selectedRank: PlayerRank;
  onChangeRank: (next: PlayerRank) => void;
  syncedProfile: SyncedPlayerProfile | null;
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
        <div className="liquid-glass-surface mx-auto flex w-full max-w-[1920px] items-center justify-between gap-2 rounded-2xl px-2.5 py-2">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-600/20 bg-sky-600 font-display text-sm font-bold text-white dark:border-sky-400/35 dark:bg-sky-500/20 dark:text-sky-100">
              SB
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                  SkyBlock Hub
                </span>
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

          <nav className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 overflow-x-auto no-scrollbar xl:flex">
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
                  className="shrink-0 whitespace-nowrap !px-2 text-xs 2xl:!px-2.5"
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
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-white/[0.06] dark:text-zinc-200 cursor-pointer"
              title="Đồng bộ tài khoản Minecraft"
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
                </>
              ) : (
                <>
                  <User className="h-3.5 w-3.5 text-sky-600 dark:text-sky-300" />
                  <span className="hidden 2xl:inline">Đồng bộ IGN</span>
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
            >
              <Search className="h-3.5 w-3.5 text-sky-600 dark:text-sky-300" />
              <kbd className="hidden rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-black/40 dark:text-zinc-300 2xl:inline">
                Ctrl K
              </kbd>
            </LiquidGlassButton>

            <div className="hidden lg:flex items-center rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-white/[0.06] p-0.5 text-[11px] font-mono">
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
      <nav className="fixed inset-x-1.5 bottom-2.5 z-40 xl:hidden">
        <div className="liquid-glass-surface flex items-center gap-1 overflow-x-auto no-scrollbar rounded-2xl px-1.5 py-1.5 sm:grid sm:grid-cols-10 sm:gap-0.5 sm:px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onSelectTab(item.id)}
                className={`flex min-w-[58px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-medium transition-colors cursor-pointer sm:min-w-0 sm:px-0.5 sm:text-[9px] ${
                  active
                    ? 'bg-sky-600 text-white dark:bg-sky-500/20 dark:text-sky-200'
                    : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="w-full truncate text-center">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
