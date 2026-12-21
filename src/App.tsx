import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WifiOff, RefreshCw, Loader2 } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LiquidGlassFilter } from './components/liquid-glass/LiquidGlassFilter';
import { LiquidGlassNavbar } from './components/liquid-glass/LiquidGlassNavbar';
import { SectionSubNav } from './components/SectionSubNav';
import {
  DEFAULT_SUB_TAB,
  formatHashRoute,
  GROUP_SUB_TABS,
  parseHashRoute,
  resolveNavTarget,
  type MainTabId,
  type NavTarget,
} from './lib/navigation';
import {
  CommandSearchModal,
  type SearchableEntry,
} from './components/liquid-glass/CommandSearchModal';
import {
  WikiLiveDrawer,
  type WikiDrawerTarget,
} from './components/liquid-glass/WikiLiveDrawer';
import type { AssetMap } from './lib/assetMap';
import type { FairySoulEntry } from './lib/fairySouls';
import {
  mapApiRankToPlayerRank,
  RANK_CONFIGS,
  type PlayerRank,
} from './lib/rankConfig';
import {
  computeProfileDelta,
  fetchPlayerProfile,
  type PlayerAccount,
  type ProfileDelta,
  type SyncedPlayerProfile,
} from './lib/playerApi';
import {
  fetchBazaar,
  fetchElection,
  fetchLiveItemRegistry,
  type BazaarProduct,
  type ElectionData,
  type LiveItemMeta,
} from './lib/hypixelApi';
import { ISLANDS } from './data/islands';
import { ROADMAP_STEPS } from './data/roadmap';
import { QUESTLINES } from './data/quests';
import { CRAFTING_RECIPES } from './data/recipes';
import { DashboardView } from './features/DashboardView';
import type { IslandMapMeta } from './features/WorldMapView';
import type { HypixelItemEntry, WikiIndexEntry } from './features/EncyclopediaView';

const PlayerProfileView = lazy(() =>
  import('./features/PlayerProfileView').then((m) => ({ default: m.PlayerProfileView }))
);
const WorldMapView = lazy(() =>
  import('./features/WorldMapView').then((m) => ({ default: m.WorldMapView }))
);
const RoadmapView = lazy(() =>
  import('./features/RoadmapView').then((m) => ({ default: m.RoadmapView }))
);
const QuestsView = lazy(() =>
  import('./features/QuestsView').then((m) => ({ default: m.QuestsView }))
);
const EncyclopediaView = lazy(() =>
  import('./features/EncyclopediaView').then((m) => ({ default: m.EncyclopediaView }))
);
const MarketView = lazy(() =>
  import('./features/MarketView').then((m) => ({ default: m.MarketView }))
);
const CraftingView = lazy(() =>
  import('./features/CraftingView').then((m) => ({ default: m.CraftingView }))
);
const TierListView = lazy(() =>
  import('./features/TierListView').then((m) => ({ default: m.TierListView }))
);
const CalculatorsView = lazy(() =>
  import('./features/CalculatorsView').then((m) => ({ default: m.CalculatorsView }))
);
const EventsAndGuidesView = lazy(() =>
  import('./features/EventsAndGuidesView').then((m) => ({ default: m.EventsAndGuidesView }))
);
const AiAdvisorView = lazy(() =>
  import('./features/AiAdvisorView').then((m) => ({ default: m.AiAdvisorView }))
);

const ROADMAP_STORAGE_KEY = 'skyblock_liquid_hub_roadmap_v1';
const THEME_STORAGE_KEY = 'skyblock_liquid_hub_theme_v1';
const PLAYER_STORAGE_KEY = 'skyblock_liquid_hub_player_v1';
const AUTOSYNC_STORAGE_KEY = 'skyblock_liquid_hub_autosync_v1';
const VALID_AUTOSYNC_SECS = new Set([0, 30, 60, 120]);
const SCALE_STORAGE_KEY = 'skyblock_liquid_hub_scale_v1';
const FAIRY_SOULS_STORAGE_KEY = 'skyblock_liquid_hub_fairysouls_v1';
const RANK_STORAGE_KEY = 'skyblock_liquid_hub_rank_v1';
const VALID_ROADMAP_IDS = new Set(ROADMAP_STEPS.map((s) => s.id));

function isValidStoredProfile(p: unknown): p is SyncedPlayerProfile {
  if (!p || typeof p !== 'object') return false;
  const obj = p as Record<string, unknown>;
  return (
    typeof obj.username === 'string' &&
    typeof obj.uuid === 'string' &&
    Array.isArray(obj.skills) &&
    Array.isArray(obj.slayers) &&
    Boolean(obj.apiFlags && typeof obj.apiFlags === 'object')
  );
}

export function App() {
  const [activeTab, setActiveTab] = useState<MainTabId>(() => {
    if (typeof window !== 'undefined') {
      const parsed = parseHashRoute(window.location.hash);
      if (parsed) return parsed.main;
    }
    return 'dashboard';
  });
  const [subTabs, setSubTabs] = useState<Record<MainTabId, string>>(() => {
    const initial = { ...DEFAULT_SUB_TAB };
    if (typeof window !== 'undefined') {
      const parsed = parseHashRoute(window.location.hash);
      if (parsed?.sub) initial[parsed.main] = parsed.sub;
    }
    return initial;
  });

  const navigateTo = useCallback((target: NavTarget) => {
    const resolved = resolveNavTarget(target);
    setActiveTab(resolved.main);
    if (resolved.sub) {
      setSubTabs((prev) => ({ ...prev, [resolved.main]: resolved.sub! }));
    }
  }, []);

  const selectSubTab = useCallback((main: MainTabId, sub: string) => {
    setActiveTab(main);
    setSubTabs((prev) => ({ ...prev, [main]: sub }));
  }, []);

  useEffect(() => {
    const sub = GROUP_SUB_TABS[activeTab] ? subTabs[activeTab] : undefined;
    const nextHash = formatHashRoute(activeTab, sub);
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, [activeTab, subTabs]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      if (!parsed) return;
      setActiveTab(parsed.main);
      if (parsed.sub) {
        setSubTabs((prev) => ({ ...prev, [parsed.main]: parsed.sub! }));
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  const [searchOpen, setSearchOpen] = useState(false);
  const [wikiTarget, setWikiTarget] = useState<WikiDrawerTarget | null>(null);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const [uiScale, setUiScale] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(SCALE_STORAGE_KEY));
      if (saved >= 85 && saved <= 130) return saved;
    } catch {
      // ignore
    }
    return 100;
  });

  const [selectedRank, setSelectedRank] = useState<PlayerRank>(() => {
    try {
      const saved = localStorage.getItem(RANK_STORAGE_KEY) as PlayerRank | null;
      if (saved && saved in RANK_CONFIGS) return saved;
    } catch {
      // ignore
    }
    return 'NON';
  });

  useEffect(() => {
    try {
      localStorage.setItem(RANK_STORAGE_KEY, selectedRank);
    } catch {
      // ignore
    }
  }, [selectedRank]);

  useEffect(() => {
    document.documentElement.style.fontSize = `${uiScale}%`;
    try {
      localStorage.setItem(SCALE_STORAGE_KEY, String(uiScale));
    } catch {
      // ignore
    }
  }, [uiScale]);

  const [bazaar, setBazaar] = useState<Record<string, BazaarProduct>>({});
  const [bazaarUpdatedAt, setBazaarUpdatedAt] = useState<number | null>(null);
  const [liveItems, setLiveItems] = useState<Map<string, LiveItemMeta>>(() => new Map());
  const [election, setElection] = useState<ElectionData | null>(null);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  const [wikiIndex, setWikiIndex] = useState<WikiIndexEntry[]>([]);
  const [hypixelItems, setHypixelItems] = useState<HypixelItemEntry[]>([]);
  const [assetMap, setAssetMap] = useState<AssetMap>({});
  const [islandMaps, setIslandMaps] = useState<Record<string, IslandMapMeta>>({});
  const [fairySouls, setFairySouls] = useState<FairySoulEntry[]>([]);
  const [collectedFairySouls, setCollectedFairySouls] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(FAIRY_SOULS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set(parsed.map(String));
      }
    } catch {
      // ignore
    }
    return new Set();
  });

  const [syncedAccount, setSyncedAccount] = useState<PlayerAccount | null>(() => {
    try {
      const raw = localStorage.getItem(PLAYER_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.account && typeof parsed.account.uuid === 'string' && Array.isArray(parsed.account.profiles)) {
          return parsed.account;
        }
      }
    } catch {
      // ignore
    }
    return null;
  });

  const [syncedProfile, setSyncedProfile] = useState<SyncedPlayerProfile | null>(() => {
    try {
      const raw = localStorage.getItem(PLAYER_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isValidStoredProfile(parsed?.profile)) return parsed.profile;
      }
    } catch {
      // ignore
    }
    return null;
  });

  const [autoSyncSec, setAutoSyncSec] = useState<0 | 30 | 60 | 120>(() => {
    try {
      const raw = localStorage.getItem(AUTOSYNC_STORAGE_KEY);
      if (raw !== null) {
        const saved = Number(raw);
        if (VALID_AUTOSYNC_SECS.has(saved)) return saved as 0 | 30 | 60 | 120;
      }
    } catch {
      // ignore
    }
    return 30;
  });
  const [profileSyncing, setProfileSyncing] = useState(false);
  const [profileSyncError, setProfileSyncError] = useState<string | null>(null);
  const [nextProfileSyncAt, setNextProfileSyncAt] = useState<number | null>(null);
  const [lastProfileDelta, setLastProfileDelta] = useState<ProfileDelta | null>(null);
  const syncInFlightRef = useRef(false);
  const syncedAccountRef = useRef<PlayerAccount | null>(syncedAccount);
  const syncedProfileRef = useRef<SyncedPlayerProfile | null>(syncedProfile);
  const lastSyncTsRef = useRef<number>(0);

  useEffect(() => {
    syncedAccountRef.current = syncedAccount;
  }, [syncedAccount]);

  useEffect(() => {
    syncedProfileRef.current = syncedProfile;
  }, [syncedProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(AUTOSYNC_STORAGE_KEY, String(autoSyncSec));
    } catch {
      // ignore
    }
  }, [autoSyncSec]);

  const handlePlayerSynced = useCallback((account: PlayerAccount, profile: SyncedPlayerProfile) => {
    const prev = syncedProfileRef.current;
    const delta = computeProfileDelta(prev, profile);
    if (delta) setLastProfileDelta(delta);
    else if (!prev || prev.uuid !== profile.uuid || prev.profileId !== profile.profileId) {
      setLastProfileDelta(null);
    }
    setSyncedAccount(account);
    setSyncedProfile(profile);
    setProfileSyncError(null);
    lastSyncTsRef.current = Date.now();
    if (account.rank) {
      setSelectedRank(mapApiRankToPlayerRank(account.rank));
    }
    try {
      localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify({ account, profile }));
    } catch {
      // ignore
    }
  }, []);

  const refreshSyncedProfile = useCallback(async (forceFresh = true) => {
    const acc = syncedAccountRef.current;
    const prof = syncedProfileRef.current;
    if (!acc || !prof || syncInFlightRef.current) return;

    syncInFlightRef.current = true;
    setProfileSyncing(true);
    try {
      const next = await fetchPlayerProfile(acc, prof.profileId, { fresh: forceFresh });
      handlePlayerSynced(acc, next);
    } catch (err: any) {
      const msg = err?.message || 'Không thể tự động đồng bộ hồ sơ lúc này.';
      setProfileSyncError(msg);
      lastSyncTsRef.current = Date.now();
    } finally {
      syncInFlightRef.current = false;
      setProfileSyncing(false);
    }
  }, [handlePlayerSynced]);

  useEffect(() => {
    if (!syncedAccount || !syncedProfile || autoSyncSec <= 0) {
      setNextProfileSyncAt(null);
      return;
    }

    const scheduleNext = () => setNextProfileSyncAt(Date.now() + autoSyncSec * 1000);
    scheduleNext();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      refreshSyncedProfile(true).finally(() => {
        scheduleNext();
      });
    }, autoSyncSec * 1000);

    const onVisibility = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastSyncTsRef.current >= 20_000) {
        refreshSyncedProfile(true).finally(() => {
          scheduleNext();
        });
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [syncedAccount?.uuid, syncedProfile?.profileId, autoSyncSec, refreshSyncedProfile]);

  const handleDisconnectPlayer = () => {
    setSyncedAccount(null);
    setSyncedProfile(null);
    setProfileSyncError(null);
    setLastProfileDelta(null);
    setNextProfileSyncAt(null);
    try {
      localStorage.removeItem(PLAYER_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const [completedIds, setCompletedIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(ROADMAP_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return new Set(parsed.map(String).filter((id) => VALID_ROADMAP_IDS.has(id)));
        }
      }
    } catch {
      // ignore storage errors
    }
    return new Set();
  });

  useEffect(() => {
    try {
      localStorage.setItem(ROADMAP_STORAGE_KEY, JSON.stringify(Array.from(completedIds)));
    } catch {
      // ignore storage errors
    }
  }, [completedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(FAIRY_SOULS_STORAGE_KEY, JSON.stringify(Array.from(collectedFairySouls)));
    } catch {
      // ignore
    }
  }, [collectedFairySouls]);

  const toggleFairySoul = (id: string) => {
    setCollectedFairySouls((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const loadMarketAndElection = useCallback(async (force = false) => {
    try {
      const [bz, el, registry] = await Promise.all([
        fetchBazaar(force),
        fetchElection(force),
        fetchLiveItemRegistry(force).catch(() => null),
      ]);
      setBazaar(bz);
      const firstProd = Object.values(bz)[0];
      setBazaarUpdatedAt(firstProd?.lastUpdated || Date.now());
      if (registry && registry.size > 0) {
        setLiveItems(registry);
      }
      setElection(el);
      setApiOnline(true);
    } catch {
      setApiOnline(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadMarketAndElection();
    Promise.all([
      fetch('/data/wiki-index.json').then((r) => (r.ok ? r.json() : [])),
      fetch('/data/hypixel-items.json').then((r) => (r.ok ? r.json() : [])),
      fetch('/data/wiki-assets.json').then((r) => (r.ok ? r.json() : {})),
      fetch('/data/island-maps.json').then((r) => (r.ok ? r.json() : {})),
      fetch('/data/fairy-souls.json').then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([w, items, assets, maps, souls]) => {
        if (cancelled) return;
        setWikiIndex(Array.isArray(w) ? w : []);
        const parsedItems = Array.isArray(items) ? items : [];
        setHypixelItems(parsedItems);
        setLiveItems((prev) => {
          if (prev.size > 0 || parsedItems.length === 0) return prev;
          const fallback = new Map<string, LiveItemMeta>();
          for (const it of parsedItems) {
            if (!it?.id) continue;
            fallback.set(it.id, {
              id: it.id,
              name: it.name || it.id,
              tier: it.tier || undefined,
              soulbound: it.soulbound ?? null,
              unobtainable: false,
              npcSellPrice: typeof it.npc_sell_price === 'number' ? it.npc_sell_price : null,
              requirements: Array.isArray((it as { requirements?: unknown }).requirements)
                ? (it as { requirements: LiveItemMeta['requirements'] }).requirements
                : undefined,
            });
          }
          return fallback;
        });
        setAssetMap(assets && typeof assets === 'object' ? (assets as AssetMap) : {});
        setIslandMaps(maps && typeof maps === 'object' ? (maps as Record<string, IslandMapMeta>) : {});
        setFairySouls(Array.isArray(souls) ? (souls as FairySoulEntry[]) : []);
      })
      .catch(() => {
        // fallback empty if not synced
      });
    return () => {
      cancelled = true;
    };
  }, [loadMarketAndElection]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const searchEntries = useMemo<SearchableEntry[]>(() => {
    const list: SearchableEntry[] = [
      {
        id: 'feature-tierlist',
        title: 'Bảng Xếp Hạng Tier S+++ → F',
        subtitle: 'Vũ khí, giáp, trang bị, pet, mũi tên, công cụ & orb',
        group: 'wiki',
        tab: 'tierlist',
      },
    ];
    for (const isl of ISLANDS) {
      list.push({
        id: `isl-${isl.id}`,
        title: isl.name,
        subtitle: `${isl.skillFocus} • ${isl.f2pAccess}`,
        group: 'island',
        tab: 'map',
      });
      for (const npc of isl.npcs) {
        list.push({
          id: `npc-${isl.id}-${npc.name}`,
          title: npc.name,
          subtitle: `NPC tại ${isl.name} (${npc.coords}) — ${npc.role}`,
          group: 'wiki',
          wikiTarget: { title: npc.wikiTitle, category: 'NPC' },
        });
      }
    }
    for (const r of CRAFTING_RECIPES) {
      list.push({
        id: `rec-${r.id}`,
        title: r.name,
        subtitle: `${r.station} • ${r.collectionReq}`,
        group: 'recipe',
        tab: 'crafting',
      });
    }
    for (const st of ROADMAP_STEPS) {
      list.push({
        id: `rm-${st.id}`,
        title: st.title,
        subtitle: st.stage,
        group: 'roadmap',
        tab: 'roadmap',
      });
    }
    for (const ql of QUESTLINES) {
      list.push({
        id: `ql-${ql.id}`,
        title: ql.title,
        subtitle: `${ql.islandName} • ${ql.finalReward}`,
        group: 'quest',
        tab: 'quests',
      });
    }
    for (const item of hypixelItems) {
      list.push({
        id: `item-${item.id}`,
        title: item.name,
        subtitle: `${item.tier} • ${item.id}`,
        group: 'item',
        wikiTarget: {
          title: item.name,
          itemId: item.id,
          tier: item.tier,
          category: item.category,
          npcSellPrice: item.npc_sell_price,
        },
      });
    }
    for (const w of wikiIndex) {
      list.push({
        id: `wiki-${w.id}-${w.title}`,
        title: w.title,
        subtitle: w.categories.join(', '),
        group: 'wiki',
        wikiTarget: { title: w.title, category: w.categories[0] },
      });
    }
    return list;
  }, [hypixelItems, wikiIndex]);

  const toggleRoadmapStep = (id: string) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="relative min-h-screen pb-24 xl:pb-12">
      <LiquidGlassFilter />
      <div className="nebula-bg" />
      <div className="nebula-grid" />

      <LiquidGlassNavbar
        activeTab={activeTab}
        onSelectTab={navigateTo}
        onOpenSearch={() => setSearchOpen(true)}
        apiOnline={apiOnline}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        uiScale={uiScale}
        onChangeUiScale={setUiScale}
        selectedRank={selectedRank}
        onChangeRank={setSelectedRank}
        syncedProfile={syncedProfile}
        autoSyncSec={autoSyncSec}
        profileSyncing={profileSyncing}
      />

      <main className="mx-auto mt-5 w-full max-w-[1920px] px-3 sm:px-5 lg:px-6">
        {apiOnline === false && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
            <div className="flex items-center gap-2">
              <WifiOff className="h-4 w-4 shrink-0" />
              <span>Không kết nối được Hypixel API trực tiếp — đang dùng dữ liệu cục bộ.</span>
            </div>
            <button
              type="button"
              onClick={() => loadMarketAndElection(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-white/80 px-2.5 py-1 font-semibold text-amber-900 hover:bg-white dark:bg-amber-500/20 dark:text-amber-100 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Thử kết nối lại</span>
            </button>
          </div>
        )}
        {GROUP_SUB_TABS[activeTab] && (
          <SectionSubNav
            items={GROUP_SUB_TABS[activeTab]!}
            activeId={subTabs[activeTab]}
            onSelect={(sub) => selectSubTab(activeTab, sub)}
          />
        )}
        <ErrorBoundary key={`${activeTab}:${subTabs[activeTab]}`}>
          <Suspense
            fallback={
              <div className="m3-surface-1 flex items-center justify-center gap-2.5 rounded-2xl p-12 text-sm text-slate-600 dark:text-zinc-300">
                <Loader2 className="h-4 w-4 animate-spin text-sky-600 dark:text-sky-400" />
                <span>Đang tải giao diện...</span>
              </div>
            }
          >
            {activeTab === 'dashboard' && (
              <DashboardView
                bazaar={bazaar}
                election={election}
                completedIds={completedIds}
                wikiCount={wikiIndex.length}
                itemsCount={hypixelItems.length}
                assetMap={assetMap}
                selectedRank={selectedRank}
                onChangeRank={setSelectedRank}
                syncedProfile={syncedProfile}
                onNavigateTab={navigateTo}
                onOpenWiki={setWikiTarget}
              />
            )}
            {activeTab === 'progression' && subTabs.progression === 'roadmap' && (
              <RoadmapView
                completedIds={completedIds}
                assetMap={assetMap}
                selectedRank={selectedRank}
                syncedProfile={syncedProfile}
                onToggleStep={toggleRoadmapStep}
                onResetProgress={() => setCompletedIds(new Set())}
                onImportProgress={(ids) =>
                  setCompletedIds(new Set(ids.filter((id) => VALID_ROADMAP_IDS.has(id))))
                }
                onNavigateTab={navigateTo}
                onOpenWiki={setWikiTarget}
              />
            )}
            {activeTab === 'progression' && subTabs.progression === 'ai-advisor' && (
              <AiAdvisorView
                syncedProfile={syncedProfile}
                election={election}
                bazaar={bazaar}
                onNavigateTab={navigateTo}
                onOpenWiki={setWikiTarget}
              />
            )}
            {activeTab === 'progression' && subTabs.progression === 'quests' && (
              <QuestsView assetMap={assetMap} onOpenWiki={setWikiTarget} />
            )}
            {activeTab === 'progression' && subTabs.progression === 'profile' && (
              <PlayerProfileView
                account={syncedAccount}
                profile={syncedProfile}
                onSynced={handlePlayerSynced}
                onDisconnect={handleDisconnectPlayer}
                autoSyncSec={autoSyncSec}
                onChangeAutoSyncSec={setAutoSyncSec}
                profileSyncing={profileSyncing}
                profileSyncError={profileSyncError}
                nextProfileSyncAt={nextProfileSyncAt}
                lastProfileDelta={lastProfileDelta}
                onManualRefresh={() => refreshSyncedProfile(true)}
                onOpenWiki={setWikiTarget}
              />
            )}
            {activeTab === 'world' && subTabs.world === 'map' && (
              <WorldMapView
                assetMap={assetMap}
                islandMaps={islandMaps}
                fairySouls={fairySouls}
                collectedFairySouls={collectedFairySouls}
                onToggleFairySoul={toggleFairySoul}
                onOpenWiki={setWikiTarget}
              />
            )}
            {activeTab === 'world' && subTabs.world === 'events' && (
              <EventsAndGuidesView
                assetMap={assetMap}
                onOpenWiki={setWikiTarget}
                onNavigateTab={navigateTo}
              />
            )}
            {activeTab === 'codex' && subTabs.codex === 'crafting' && (
              <CraftingView
                bazaar={bazaar}
                assetMap={assetMap}
                selectedRank={selectedRank}
                onOpenWiki={setWikiTarget}
              />
            )}
            {activeTab === 'codex' && subTabs.codex === 'tierlist' && (
              <TierListView
                assetMap={assetMap}
                bazaar={bazaar}
                syncedProfile={syncedProfile}
                onOpenWiki={setWikiTarget}
                onNavigateTab={navigateTo}
              />
            )}
            {activeTab === 'codex' && subTabs.codex === 'encyclopedia' && (
              <EncyclopediaView
                wikiIndex={wikiIndex}
                hypixelItems={hypixelItems}
                fairySouls={fairySouls}
                collectedFairySouls={collectedFairySouls}
                onToggleFairySoul={toggleFairySoul}
                bazaar={bazaar}
                assetMap={assetMap}
                onOpenWiki={setWikiTarget}
                onNavigateTab={navigateTo}
              />
            )}
            {activeTab === 'economy' && (subTabs.economy === 'ai-flip' || subTabs.economy === 'flip') && (
              <CalculatorsView
                mode="economy"
                forcedSubTab={subTabs.economy === 'flip' ? 'flip' : 'ai-flip'}
                onSwitchSubTab={(sub) => selectSubTab('economy', sub)}
                bazaar={bazaar}
                bazaarUpdatedAt={bazaarUpdatedAt}
                liveItems={liveItems}
                election={election}
                onRefreshBazaar={() => loadMarketAndElection(true)}
                assetMap={assetMap}
                syncedProfile={syncedProfile}
                onRefreshProfile={() => refreshSyncedProfile(true)}
                profileSyncing={profileSyncing}
                onNavigateTab={navigateTo}
                onOpenWiki={setWikiTarget}
              />
            )}
            {activeTab === 'economy' && subTabs.economy === 'market' && (
              <MarketView
                bazaar={bazaar}
                bazaarUpdatedAt={bazaarUpdatedAt}
                liveItems={liveItems}
                syncedProfile={syncedProfile}
                assetMap={assetMap}
                onRefreshBazaar={() => loadMarketAndElection(true)}
                onOpenWiki={setWikiTarget}
              />
            )}
            {activeTab === 'tools' && (
              <CalculatorsView
                mode="tools"
                bazaar={bazaar}
                bazaarUpdatedAt={bazaarUpdatedAt}
                liveItems={liveItems}
                election={election}
                onRefreshBazaar={() => loadMarketAndElection(true)}
                assetMap={assetMap}
                syncedProfile={syncedProfile}
                onOpenWiki={setWikiTarget}
              />
            )}
          </Suspense>
        </ErrorBoundary>
      </main>

      <CommandSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        entries={searchEntries}
        assetMap={assetMap}
        onNavigateTab={navigateTo}
        onOpenWiki={setWikiTarget}
      />

      <WikiLiveDrawer
        target={wikiTarget}
        bazaar={bazaar}
        onClose={() => setWikiTarget(null)}
        onSelectTarget={setWikiTarget}
      />
    </div>
  );
}

export default App;
