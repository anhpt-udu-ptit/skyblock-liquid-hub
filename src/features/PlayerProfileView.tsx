import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Coins,
  Cookie,
  ExternalLink,
  Loader2,
  Pickaxe,
  RefreshCw,
  Search,
  Sparkles,
  Swords,
  Trash2,
} from 'lucide-react';
import {
  fetchPlayerAccount,
  fetchPlayerProfile,
  parsePlayerAndProfileInput,
  resolveMatchingProfileId,
  type PlayerAccount,
  type ProfileDelta,
  type RecentSyncedAccount,
  type SyncHistoryEntry,
  type SyncedPlayerProfile,
} from '../lib/playerApi';
import { formatCoins } from '../lib/hypixelApi';
import { mapApiRankToPlayerRank, RANK_CONFIGS } from '../lib/rankConfig';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { CustomSelect } from '../components/liquid-glass/CustomSelect';
import { ProfileStatsBoard } from '../components/ProfileStatsBoard';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';
import { SKILL_GUIDES } from '../data/skillsAndStats';

interface PlayerProfileViewProps {
  account: PlayerAccount | null;
  profile: SyncedPlayerProfile | null;
  onSynced: (account: PlayerAccount, profile: SyncedPlayerProfile) => void;
  onDisconnect: () => void;
  autoSyncSec?: 0 | 15 | 30 | 60 | 120;
  onChangeAutoSyncSec?: (next: 0 | 15 | 30 | 60 | 120) => void;
  profileSyncing?: boolean;
  profileSyncError?: string | null;
  nextProfileSyncAt?: number | null;
  lastProfileDelta?: ProfileDelta | null;
  recentAccounts?: RecentSyncedAccount[];
  syncHistory?: SyncHistoryEntry[];
  onRemoveRecentAccount?: (uuid: string) => void;
  onManualRefresh?: () => Promise<void>;
  onOpenWiki?: (target: WikiDrawerTarget) => void;
  onOpenSkillDetail?: (skillKey: string) => void;
}

export function PlayerProfileView({
  account,
  profile,
  onSynced,
  onDisconnect,
  autoSyncSec = 30,
  onChangeAutoSyncSec,
  profileSyncing = false,
  profileSyncError = null,
  nextProfileSyncAt = null,
  lastProfileDelta = null,
  recentAccounts = [],
  syncHistory = [],
  onRemoveRecentAccount,
  onManualRefresh,
  onOpenWiki,
  onOpenSkillDetail,
}: PlayerProfileViewProps) {
  const [ignInput, setIgnInput] = useState(account?.name || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSkillKey, setSelectedSkillKey] = useState<string>('combat');
  const [profileTab, setProfileTab] = useState<'overview' | 'stats'>('overview');
  const [nowTs, setNowTs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!profile || autoSyncSec <= 0 || !nextProfileSyncAt) return;
    const id = window.setInterval(() => setNowTs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [profile, autoSyncSec, nextProfileSyncAt]);

  const countdownSec =
    nextProfileSyncAt && autoSyncSec > 0
      ? Math.max(0, Math.ceil((nextProfileSyncAt - nowTs) / 1000))
      : null;

  const handleSync = async (targetIgn?: string, profileId?: string) => {
    const { ign: nameToFetch, profileHint } = parsePlayerAndProfileInput(targetIgn ?? ignInput);
    if (!nameToFetch) {
      setError('Vui lòng nhập Minecraft Username (IGN)');
      return;
    }
    if (!/^[a-zA-Z0-9_-]{1,36}$/.test(nameToFetch)) {
      setError('Username chỉ được chứa chữ cái, số, "_" hoặc "-" (tối đa 36 ký tự)');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const acc =
        profileId && account && account.name.toLowerCase() === nameToFetch.toLowerCase()
          ? account
          : await fetchPlayerAccount(nameToFetch);
      const matchedProfileId = profileId || resolveMatchingProfileId(acc, profileHint);
      const prof = await fetchPlayerProfile(acc, matchedProfileId, { fresh: true });
      onSynced(acc, prof);
    } catch (err: any) {
      setError(err.message || 'Không thể đồng bộ tài khoản');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Sync Bar */}
      <LiquidGlassCard variant="elevated" className="p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Đồng Bộ Tài Khoản Hypixel SkyBlock Thật
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
              Nhập Minecraft Username (IGN) của bạn để đồng bộ SkyBlock Level, Purse/Bank, 12 Skills, HOTM, Slayers, Magical Power sang Roadmap & Công cụ tính toán.
            </p>
          </div>
          <a
            href="https://eliteskyblock.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-sky-700 hover:underline dark:text-sky-300"
          >
            <span>Dữ liệu bởi EliteSkyblock.com</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSync();
          }}
          className="mt-4 flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={ignInput}
              onChange={(e) => setIgnInput(e.target.value)}
              placeholder="Nhập Minecraft Username (vd: Technoblade, Refraction, tên in-game của bạn...)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/30 dark:text-white dark:placeholder-zinc-400"
            />
          </div>
          <LiquidGlassButton type="submit" variant="primary" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            <span>{loading ? 'Đang đồng bộ...' : 'Đồng bộ ngay'}</span>
          </LiquidGlassButton>
          {profile && (
            <LiquidGlassButton
              type="button"
              variant="secondary"
              onClick={() => {
                setError(null);
                onDisconnect();
              }}
              title="Xóa dữ liệu đã lưu"
            >
              <Trash2 className="h-4 w-4 text-rose-500" />
              <span>Ngắt kết nối</span>
            </LiquidGlassButton>
          )}
        </form>

        {error && (
          <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* Profile Selector Pills & Quick Test */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-zinc-400">Thử nhanh:</span>
          {['Refraction', 'DeathStreeks', 'Technoblade'].map((sample) => (
            <button
              key={sample}
              type="button"
              disabled={loading}
              onClick={() => {
                setIgnInput(sample);
                handleSync(sample);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 hover:border-sky-400 hover:text-sky-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>

        {recentAccounts.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-zinc-400">Gần đây:</span>
            {recentAccounts.map((acc) => (
              <div
                key={acc.uuid}
                className="inline-flex items-center rounded-lg border border-slate-200 bg-white dark:border-white/15 dark:bg-white/[0.05] overflow-hidden"
              >
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setIgnInput(`${acc.name}/${acc.lastProfileName}`);
                    handleSync(acc.name, acc.lastProfileId);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 font-medium text-slate-700 hover:text-sky-700 dark:text-zinc-200 cursor-pointer"
                >
                  <img src={acc.avatarUrl} alt="" className="h-3.5 w-3.5 rounded pixelated" />
                  <span>{acc.name}</span>
                  <span className="text-[10px] text-slate-400">({acc.lastProfileName})</span>
                </button>
                {onRemoveRecentAccount && (
                  <button
                    type="button"
                    aria-label={`Xóa ${acc.name} khỏi lịch sử`}
                    onClick={() => onRemoveRecentAccount(acc.uuid)}
                    className="border-l border-slate-200 px-1.5 py-1 text-slate-400 hover:text-rose-500 dark:border-white/10 cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Profile Selector Pills */}
        {account && account.profiles.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
              Chọn Profile:
            </span>
            {account.profiles.map((p) => {
              const isCurrent = profile?.profileId === p.profileId;
              return (
                <LiquidGlassButton
                  key={p.profileId}
                  size="sm"
                  variant={isCurrent ? 'primary' : 'secondary'}
                  onClick={() => handleSync(account.name, p.profileId)}
                  disabled={loading}
                >
                  <span>{p.profileName}</span>
                  {p.gameMode && (
                    <span className="opacity-75 text-[10px] uppercase">({p.gameMode})</span>
                  )}
                </LiquidGlassButton>
              );
            })}
          </div>
        )}
      </LiquidGlassCard>

      {profile && (
        <>
          {/* Auto-Sync Realtime Control Strip */}
          <LiquidGlassCard className="p-4 space-y-3">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {profileSyncing ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300 bg-sky-50 px-2.5 py-1 font-semibold text-sky-700 dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-300">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>Đang tự đồng bộ...</span>
                  </span>
                ) : autoSyncSec > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Auto-Sync Live</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-1 font-semibold text-slate-600 dark:border-white/15 dark:bg-white/[0.06] dark:text-zinc-300">
                    <span>Tự đồng bộ: Tắt</span>
                  </span>
                )}
                {countdownSec !== null && !profileSyncing && (
                  <span className="font-mono text-slate-600 dark:text-zinc-300">
                    Tự cập nhật sau <strong>{countdownSec}s</strong>
                  </span>
                )}
                <span className="text-slate-500 dark:text-zinc-400">
                  • Tự tạm dừng khi ẩn tab
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onChangeAutoSyncSec && (
                  <div className="w-56">
                    <CustomSelect
                      value={autoSyncSec}
                      onChange={(v) => onChangeAutoSyncSec(Number(v) as 0 | 15 | 30 | 60 | 120)}
                      options={[
                        { value: 15, label: 'Mỗi 15 giây (Siêu Realtime)' },
                        { value: 30, label: 'Mỗi 30 giây (Gần Realtime)' },
                        { value: 60, label: 'Mỗi 60 giây' },
                        { value: 120, label: 'Mỗi 2 phút' },
                        { value: 0, label: 'Tắt tự đồng bộ' },
                      ]}
                    />
                  </div>
                )}
                {onManualRefresh && (
                  <LiquidGlassButton
                    type="button"
                    size="md"
                    className="h-11 shrink-0"
                    variant="secondary"
                    disabled={profileSyncing || loading}
                    onClick={() => onManualRefresh()}
                  >
                    <RefreshCw className={`h-4 w-4 ${profileSyncing ? 'animate-spin' : ''}`} />
                    <span>Làm mới ngay</span>
                  </LiquidGlassButton>
                )}
              </div>
            </div>

            {profileSyncError && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-200">
                Đồng bộ nền tạm gián đoạn (vẫn giữ dữ liệu hiện có): {profileSyncError}
              </div>
            )}

            {(profile.activePet || profile.dungeonClasses) && (
              <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-2.5 text-xs dark:border-white/10">
                {profile.activePet && (
                  <span className="rounded-lg border border-amber-300/70 bg-amber-50 px-2.5 py-1 font-semibold text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
                    Active Pet: Lv.{profile.activePet.level} {profile.activePet.type.replace(/_/g, ' ')} ({profile.activePet.tier})
                  </span>
                )}
                {profile.dungeonClasses &&
                  Object.entries(profile.dungeonClasses).map(([cls, lv]) => (
                    <span
                      key={cls}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[11px] text-slate-700 capitalize dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300"
                    >
                      {cls}: <strong>{lv}</strong>
                    </span>
                  ))}
              </div>
            )}

            {syncHistory.length > 0 && (
              <div className="border-t border-slate-200 pt-2.5 dark:border-white/10">
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Nhật ký đồng bộ phiên chơi
                </div>
                <div className="flex flex-col gap-1 max-h-32 overflow-y-auto pr-1">
                  {syncHistory.slice(0, 5).map((entry) => (
                    <div
                      key={entry.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-1 text-[11px] dark:bg-white/[0.03]"
                    >
                      <span className="text-slate-700 dark:text-zinc-200">
                        <strong>{entry.username}</strong> ({entry.profileName}) —{' '}
                        <span className={entry.hasDelta ? 'font-semibold text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-zinc-400'}>
                          {entry.summary}
                        </span>
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {new Date(entry.at).toLocaleTimeString('vi-VN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {lastProfileDelta && (
              <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-2.5 text-xs dark:border-white/10">
                <span className="font-semibold text-slate-600 dark:text-zinc-300">
                  Biến động vừa ghi nhận ({new Date(lastProfileDelta.at).toLocaleTimeString('vi-VN')}):
                </span>
                {Math.abs(lastProfileDelta.purseBankDiff) >= 1 && (
                  <span
                    className={`rounded-md px-2 py-0.5 font-mono font-semibold ${
                      lastProfileDelta.purseBankDiff > 0
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                    }`}
                  >
                    Purse+Bank {lastProfileDelta.purseBankDiff > 0 ? '+' : '-'}{formatCoins(Math.abs(lastProfileDelta.purseBankDiff))}
                  </span>
                )}
                {Math.abs(lastProfileDelta.networthDiff) >= 1 && (
                  <span
                    className={`rounded-md px-2 py-0.5 font-mono font-semibold ${
                      lastProfileDelta.networthDiff > 0
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                    }`}
                  >
                    Networth {lastProfileDelta.networthDiff > 0 ? '+' : '-'}{formatCoins(Math.abs(lastProfileDelta.networthDiff))}
                  </span>
                )}
                {lastProfileDelta.collectionTierDiff ? (
                  <span className="rounded-md bg-violet-100 px-2 py-0.5 font-mono font-semibold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                    Collection +{lastProfileDelta.collectionTierDiff} bậc
                  </span>
                ) : null}
                {lastProfileDelta.catacombsDiff ? (
                  <span className="rounded-md bg-sky-100 px-2 py-0.5 font-mono font-semibold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                    Catacombs +{lastProfileDelta.catacombsDiff}
                  </span>
                ) : null}
                {lastProfileDelta.powderDiff ? (
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 font-mono font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                    Powder {lastProfileDelta.powderDiff > 0 ? '+' : '-'}{formatCoins(Math.abs(lastProfileDelta.powderDiff))}
                  </span>
                ) : null}
                {lastProfileDelta.mpDiff !== 0 && (
                  <span className="rounded-md bg-sky-100 px-2 py-0.5 font-mono font-semibold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                    MP {lastProfileDelta.mpDiff > 0 ? '+' : ''}{lastProfileDelta.mpDiff}
                  </span>
                )}
                {lastProfileDelta.skyblockXpDiff !== 0 && (
                  <span className="rounded-md bg-violet-100 px-2 py-0.5 font-mono font-semibold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                    SB XP {lastProfileDelta.skyblockXpDiff > 0 ? '+' : ''}{lastProfileDelta.skyblockXpDiff}
                  </span>
                )}
                {lastProfileDelta.skillChanges.slice(0, 3).map((sc) => (
                  <span
                    key={sc.key}
                    className="rounded-md bg-amber-100 px-2 py-0.5 font-mono font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                  >
                    {sc.label} {sc.xpDiff > 0 ? `+${formatCoins(sc.xpDiff)} XP` : `${sc.xpDiff} XP`}
                  </span>
                ))}
              </div>
            )}
          </LiquidGlassCard>

          {/* API Privacy Warning if disabled */}
          {(!profile.apiFlags.skills || !profile.apiFlags.collections) && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-300" />
              <div>
                <strong>Một số API đang bị tắt trong game:</strong> Để xem đầy đủ Skills, Collections và Inventory, hãy vào Hypixel SkyBlock → mở <em>SkyBlock Menu → Settings → API Settings</em> và bật toàn bộ lên.
              </div>
            </div>
          )}

          {/* Player Overview Banner */}
          <LiquidGlassCard className="p-6">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="flex items-center gap-4">
                <img
                  src={profile.avatarUrl}
                  alt={profile.username}
                  className="h-16 w-16 rounded-2xl border border-slate-200 bg-slate-100 pixelated dark:border-white/15 dark:bg-black/40"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                      {profile.username}
                    </h2>
                    {account?.rank && (() => {
                      const rc = RANK_CONFIGS[mapApiRankToPlayerRank(account.rank)];
                      return (
                        <span className={`rounded-full border px-2 py-0.5 text-xs font-bold ${rc.badgeClass}`}>
                          {rc.label}
                        </span>
                      );
                    })()}
                    <LiquidGlassBadge label={`SkyBlock Lv.${profile.skyblockLevel}`} tone="DIVINE" />
                    <LiquidGlassBadge label={profile.profileName} tone="INFO" />
                    {profile.cookieBuffActive && (
                      <LiquidGlassBadge label="Cookie Active" tone="F2P" />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                    {account?.guildName ? `Guild: ${account.guildName} • ` : ''}
                    Cập nhật lúc: {new Date(profile.syncedAt).toLocaleTimeString('vi-VN')}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-zinc-400">
                    <Coins className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" /> Purse + Bank
                  </div>
                  <div className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">
                    {formatCoins(profile.purse + profile.bankBalance)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400">Networth</div>
                  <div className="mt-1 font-mono text-base font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                    {formatCoins(profile.networthNormal)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-zinc-400">
                    <Sparkles className="h-3.5 w-3.5 text-sky-600 dark:text-sky-300" /> Magical Power
                  </div>
                  <div className="mt-1 font-mono text-base font-bold tabular-nums text-sky-700 dark:text-sky-300">
                    {profile.magicalPower} MP
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-zinc-400">
                    <Cookie className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" /> Skill Avg
                  </div>
                  <div className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">
                    {profile.skillAverage.toFixed(1)}
                  </div>
                </div>
              </div>
            </div>
          </LiquidGlassCard>

          {/* Profile Section Switcher */}
          <div className="flex max-w-full items-center gap-1 overflow-x-auto no-scrollbar rounded-2xl border border-slate-200/90 bg-white/90 p-1 shadow-xs dark:border-white/10 dark:bg-[#101520]/90">
            {[
              { id: 'overview' as const, label: 'Kỹ Năng & Tiến Độ' },
              { id: 'stats' as const, label: 'Bảng 50 Chỉ Số (/stats)' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setProfileTab(t.id)}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  profileTab === t.id
                    ? 'bg-sky-600 text-white shadow-sm dark:bg-sky-500/30 dark:text-sky-100'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-white/[0.08] dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {profileTab === 'stats' && (
            <ProfileStatsBoard
              profile={profile}
              onOpenWiki={onOpenWiki}
              onManualRefresh={onManualRefresh}
              profileSyncing={profileSyncing}
            />
          )}

          {profileTab === 'overview' && (
          <>
          {/* 12 Skills Grid */}
          <LiquidGlassCard className="p-6">
            <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
                <Award className="h-5 w-5 text-sky-600 dark:text-sky-400" /> 12 Kỹ Năng (Skills)
              </h3>
              <span className="text-xs text-slate-500 dark:text-zinc-400">
                Bấm vào từng Skill để xem hướng dẫn cách cày cấp nhanh nhất
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {profile.skills.map((s) => {
                const pct = s.maxLevel > 0 ? Math.min(100, Math.round((s.level / s.maxLevel) * 100)) : 0;
                const isSelected = selectedSkillKey === s.key;
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setSelectedSkillKey(s.key)}
                    className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-sky-500 bg-sky-50 dark:border-sky-400 dark:bg-sky-500/15'
                        : 'border-slate-200 bg-slate-50 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-800 dark:text-zinc-100">
                        {s.label}
                      </span>
                      <span className="font-mono text-xs font-bold text-sky-700 dark:text-sky-300">
                        Lv.{s.level}/{s.maxLevel}
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-sky-600 dark:bg-sky-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {(() => {
              const g = SKILL_GUIDES.find((x) => x.key === selectedSkillKey);
              if (!g) return null;
              return (
                <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-4 text-xs dark:border-sky-400/25 dark:bg-sky-500/10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-sky-800 dark:text-sky-200">
                      📘 Hướng dẫn nâng nhanh {g.name} ({g.statReward})
                    </div>
                    {onOpenSkillDetail && (
                      <button
                        type="button"
                        onClick={() => onOpenSkillDetail(g.key)}
                        className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sky-700 cursor-pointer"
                      >
                        <span>Mở trang chi tiết {g.name} →</span>
                      </button>
                    )}
                  </div>
                  <div className="mt-1.5 grid grid-cols-1 gap-2 text-slate-700 dark:text-zinc-300 md:grid-cols-2">
                    <div><strong>Đầu game:</strong> {g.earlyMethod}</div>
                    <div><strong>Giữa/Cuối:</strong> {g.midLateMethod}</div>
                    <div><strong>Đồ khuyên dùng:</strong> {g.bestGear}</div>
                    <div><strong>Chỉ số Wisdom / Buff:</strong> {g.wisdomSources}</div>
                  </div>
                  {g.proTips.length > 0 && (
                    <ul className="mt-2 space-y-1 border-t border-sky-200/70 pt-2 text-slate-700 dark:border-sky-400/20 dark:text-zinc-300">
                      {g.proTips.map((tip, i) => (
                        <li key={i}>💡 {tip}</li>
                      ))}
                    </ul>
                  )}
                  {g.whereToGet.length > 0 && (
                    <div className="mt-2 space-y-1 border-t border-sky-200/70 pt-2 text-slate-700 dark:border-sky-400/20 dark:text-zinc-300">
                      <div className="font-semibold text-sky-800 dark:text-sky-200">📍 Nơi mua / kiếm Pet & Đồ:</div>
                      {g.whereToGet.map((src) => (
                        <div key={src.item}>
                          <strong>{src.item}:</strong> {src.how}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
          </LiquidGlassCard>

          {/* Dungeons, Slayers, Mining & Misc */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <LiquidGlassCard className="p-5">
              <h3 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                <Swords className="h-4 w-4 text-rose-600 dark:text-rose-400" /> Slayers & Catacombs
              </h3>
              <div className="mb-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-zinc-400">Catacombs Level</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    Lv.{profile.catacombsLevel} ({profile.selectedDungeonClass || 'None'})
                  </span>
                </div>
                <div className="mt-1 flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-zinc-400">Secrets Found</span>
                  <span className="font-mono text-slate-800 dark:text-zinc-200">
                    {profile.secretsFound.toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                {profile.slayers.map((sl) => (
                  <div key={sl.key} className="flex items-center justify-between text-xs">
                    <span className="text-slate-700 dark:text-zinc-300">{sl.label}</span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-white">
                      Lv.{sl.level}/{sl.maxLevel}
                    </span>
                  </div>
                ))}
              </div>
            </LiquidGlassCard>

            <LiquidGlassCard className="p-5">
              <h3 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                <Pickaxe className="h-4 w-4 text-slate-600 dark:text-zinc-300" /> Mining & HOTM
              </h3>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-white/[0.03]">
                  <span className="text-slate-600 dark:text-zinc-400">Heart of the Mountain</span>
                  <span className="font-mono font-bold text-sky-700 dark:text-sky-300">
                    Tier {profile.hotmLevel}
                  </span>
                </div>
                <div className="flex justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-white/[0.03]">
                  <span className="text-slate-600 dark:text-zinc-400">Mithril Powder</span>
                  <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                    {formatCoins(profile.mithrilPowder)}
                  </span>
                </div>
                <div className="flex justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-white/[0.03]">
                  <span className="text-slate-600 dark:text-zinc-400">Gemstone Powder</span>
                  <span className="font-mono font-semibold text-rose-700 dark:text-rose-300">
                    {formatCoins(profile.gemstonePowder)}
                  </span>
                </div>
                <div className="flex justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-white/[0.03]">
                  <span className="text-slate-600 dark:text-zinc-400">Glacite Powder</span>
                  <span className="font-mono font-semibold text-sky-700 dark:text-sky-300">
                    {formatCoins(profile.glacitePowder)}
                  </span>
                </div>
              </div>
            </LiquidGlassCard>

            <LiquidGlassCard className="p-5">
              <h3 className="mb-3 font-display text-base font-bold text-slate-900 dark:text-white">
                Tiến Độ Khác
              </h3>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-white/[0.03]">
                  <span className="text-slate-600 dark:text-zinc-400">Garden Level</span>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                    Lv.{profile.gardenLevel}
                  </span>
                </div>
                <div className="flex justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-white/[0.03]">
                  <span className="text-slate-600 dark:text-zinc-400">Fairy Souls</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {profile.fairySoulsCollected}/{profile.fairySoulsTotal}
                  </span>
                </div>
                <div className="flex justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-white/[0.03]">
                  <span className="text-slate-600 dark:text-zinc-400">Unique Minions</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {profile.uniqueMinionsCount}
                  </span>
                </div>
                <div className="flex justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-white/[0.03]">
                  <span className="text-slate-600 dark:text-zinc-400">Power Stone</span>
                  <span className="font-mono font-semibold text-amber-700 dark:text-amber-300">
                    {profile.selectedPower || 'Chưa chọn'}
                  </span>
                </div>
              </div>
            </LiquidGlassCard>
          </div>
          </>
          )}
        </>
      )}

      {!profile && (
        <ProfileStatsBoard
          profile={null}
          onOpenWiki={onOpenWiki}
        />
      )}
    </div>
  );
}
