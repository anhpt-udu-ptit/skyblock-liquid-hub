import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WifiOff, RefreshCw, Loader2 } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LiquidGlassFilter } from './components/liquid-glass/LiquidGlassFilter';
import { LiquidGlassNavbar } from './components/liquid-glass/LiquidGlassNavbar';
import { SectionSubNav } from './components/SectionSubNav';
import {
  DEFAULT_SUB_TAB,
  formatHashRoute,
  GROUP_META,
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
  appendSyncHistory,
  computeProfileDelta,
  fetchPlayerAccount,
  fetchPlayerProfile,
  inferCompletedRoadmapIds,
  loadRecentAccounts,
  loadSyncHistory,
  parsePlayerAndProfileInput,
  removeRecentAccount,
  resolveMatchingProfileId,
  saveRecentAccount,
  type PlayerAccount,
  type ProfileDelta,
  type RecentSyncedAccount,
  type SyncHistoryEntry,
  type SyncedPlayerProfile,
} from './lib/playerApi';
import {
  autoDetectCompletedAdvisorRecs,
  evaluateAndLearnFromMarket,
  loadAdvisorLearningState,
  loadBazaarSnapshots,
  loadFlipLearningState,
  recordBazaarSnapshot,
  recordProfileVelocitySnapshot,
  saveAdvisorLearningState,
  saveBazaarSnapshots,
  saveFlipLearningState,
} from './lib/aiSelfLearning';
import {
  fetchBazaar,
  fetchElection,
  fetchLiveItemRegistry,
  type BazaarProduct,
  type ElectionData,
  type LiveItemMeta,
} from './lib/hypixelApi';
import { ISLANDS } from './data/islands';
import { ZONE_COMPLETION_GUIDES } from './data/zoneCompletionGuides';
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
const MoneyMakingView = lazy(() =>
  import('./features/MoneyMakingView').then((m) => ({ default: m.MoneyMakingView }))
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
const GrindingHubView = lazy(() =>
  import('./features/GrindingHubView').then((m) => ({ default: m.GrindingHubView }))
);
const AiAdvisorView = lazy(() =>
  import('./features/AiAdvisorView').then((m) => ({ default: m.AiAdvisorView }))
);

const ROADMAP_STORAGE_KEY = 'skyblock_liquid_hub_roadmap_v1';
const THEME_STORAGE_KEY = 'skyblock_liquid_hub_theme_v1';
const PLAYER_STORAGE_KEY = 'skyblock_liquid_hub_player_v1';
const AUTOSYNC_STORAGE_KEY = 'skyblock_liquid_hub_autosync_v1';
const AUTO_ROADMAP_STORAGE_KEY = 'skyblock_auto_roadmap_sync_v1';
const VALID_AUTOSYNC_SECS = new Set([0, 15, 30, 60, 120]);
type AutoSyncInterval = 0 | 15 | 30 | 60 | 120;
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
  const [detailSlug, setDetailSlug] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const parsed = parseHashRoute(window.location.hash);
      return parsed?.detail ?? null;
    }
    return null;
  });

  const navigateTo = useCallback((target: NavTarget) => {
    const resolved = resolveNavTarget(target);
    setActiveTab(resolved.main);
    if (resolved.sub) {
      setSubTabs((prev) => ({ ...prev, [resolved.main]: resolved.sub! }));
    }
    setDetailSlug(null);
  }, []);

  const selectSubTab = useCallback((main: MainTabId, sub: string) => {
    setActiveTab(main);
    setSubTabs((prev) => ({ ...prev, [main]: sub }));
    setDetailSlug(null);
  }, []);

  const openSkillDetail = useCallback((skillKey: string) => {
    setActiveTab('grinding');
    setSubTabs((prev) => ({ ...prev, grinding: 'skills' }));
    setDetailSlug(skillKey);
    const nextHash = formatHashRoute('grinding', 'skills', skillKey);
    if (typeof window !== 'undefined' && window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const selectDetailSlug = useCallback(
    (slug: string | null) => {
      setDetailSlug(slug);
      const sub = GROUP_SUB_TABS[activeTab] ? subTabs[activeTab] : undefined;
      const nextHash = formatHashRoute(activeTab, sub, activeTab === 'grinding' ? slug : null);
      if (typeof window !== 'undefined' && window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [activeTab, subTabs]
  );

  useEffect(() => {
    const sub = GROUP_SUB_TABS[activeTab] ? subTabs[activeTab] : undefined;
    const nextHash = formatHashRoute(activeTab, sub, activeTab === 'grinding' ? detailSlug : null);
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, [activeTab, subTabs, detailSlug]);

  useEffect(() => {
    const onRouteChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      if (!parsed) return;
      setActiveTab(parsed.main);
      if (parsed.sub) {
        setSubTabs((prev) => ({ ...prev, [parsed.main]: parsed.sub! }));
      }
      setDetailSlug(parsed.detail ?? null);
    };
    window.addEventListener('hashchange', onRouteChange);
    window.addEventListener('popstate', onRouteChange);
    return () => {
      window.removeEventListener('hashchange', onRouteChange);
      window.removeEventListener('popstate', onRouteChange);
    };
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

  const [autoSyncSec, setAutoSyncSec] = useState<AutoSyncInterval>(() => {
    try {
      const raw = localStorage.getItem(AUTOSYNC_STORAGE_KEY);
      if (raw !== null) {
        const saved = Number(raw);
        if (VALID_AUTOSYNC_SECS.has(saved)) return saved as AutoSyncInterval;
      }
    } catch {
      // ignore
    }
    return 30;
  });
  const [recentAccounts, setRecentAccounts] = useState<RecentSyncedAccount[]>(() => loadRecentAccounts());
  const [syncHistory, setSyncHistory] = useState<SyncHistoryEntry[]>(() => loadSyncHistory());
  const [autoRoadmapSync, setAutoRoadmapSync] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(AUTO_ROADMAP_STORAGE_KEY);
      return raw === null ? true : raw === '1';
    } catch {
      return true;
    }
  });
  const [profileSyncing, setProfileSyncing] = useState(false);
  const [profileSyncError, setProfileSyncError] = useState<string | null>(null);
  const [nextProfileSyncAt, setNextProfileSyncAt] = useState<number | null>(null);
  const [lastProfileDelta, setLastProfileDelta] = useState<ProfileDelta | null>(null);
  const syncInFlightRef = useRef(false);
  const syncedAccountRef = useRef<PlayerAccount | null>(syncedAccount);
  const syncedProfileRef = useRef<SyncedPlayerProfile | null>(syncedProfile);
  const lastSyncTsRef = useRef<number>(0);
  const bootSyncAttemptedRef = useRef(false);
  const lastGlobalBzLearnTsRef = useRef<number>(0);

  useEffect(() => {
    try {
      localStorage.setItem(AUTO_ROADMAP_STORAGE_KEY, autoRoadmapSync ? '1' : '0');
    } catch {
      // ignore
    }
  }, [autoRoadmapSync]);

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

  const handlePlayerSynced = useCallback(
    (account: PlayerAccount, profile: SyncedPlayerProfile) => {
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
      setRecentAccounts(saveRecentAccount(account, profile));
      setSyncHistory(appendSyncHistory(profile, delta));
      try {
        localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify({ account, profile }));
      } catch {
        // ignore
      }
      // Auto-train AI Upgrade Advisor velocity & completed milestones from live profile
      try {
        const adv0 = loadAdvisorLearningState();
        const adv1 = recordProfileVelocitySnapshot(adv0, profile);
        const { nextState: adv2, newlyCompletedIds } = autoDetectCompletedAdvisorRecs(adv1, profile);
        if (adv2 !== adv0 || newlyCompletedIds.length > 0) {
          saveAdvisorLearningState(adv2);
          window.dispatchEvent(new CustomEvent('skyblock-ai-brain-updated'));
        }
      } catch {
        // ignore
      }
      // Auto-propagate inferred milestones to Roadmap when enabled
      if (autoRoadmapSync) {
        const inferred = inferCompletedRoadmapIds(profile).filter((id) => VALID_ROADMAP_IDS.has(id));
        if (inferred.length > 0) {
          setCompletedIds((prevIds) => {
            let changed = false;
            const next = new Set(prevIds);
            for (const id of inferred) {
              if (!next.has(id)) {
                next.add(id);
                changed = true;
              }
            }
            return changed ? next : prevIds;
          });
        }
      }
    },
    [autoRoadmapSync]
  );

  const handleQuickSync = useCallback(
    async (rawInput: string, explicitProfileId?: string) => {
      const { ign, profileHint } = parsePlayerAndProfileInput(rawInput);
      if (!ign) throw new Error('Vui lòng nhập Minecraft Username (IGN)');
      if (!/^[a-zA-Z0-9_-]{1,36}$/.test(ign)) {
        throw new Error('Username chỉ được chứa chữ cái, số, "_" hoặc "-" (tối đa 36 ký tự)');
      }
      setProfileSyncing(true);
      setProfileSyncError(null);
      try {
        const currentAcc = syncedAccountRef.current;
        const acc =
          explicitProfileId && currentAcc && currentAcc.name.toLowerCase() === ign.toLowerCase()
            ? currentAcc
            : await fetchPlayerAccount(ign);
        const targetProfId = explicitProfileId || resolveMatchingProfileId(acc, profileHint);
        const prof = await fetchPlayerProfile(acc, targetProfId, { fresh: true });
        handlePlayerSynced(acc, prof);
      } catch (err: any) {
        const msg = err?.message || 'Không thể đồng bộ tài khoản lúc này.';
        setProfileSyncError(msg);
        throw err;
      } finally {
        setProfileSyncing(false);
      }
    },
    [handlePlayerSynced]
  );

  const handleRemoveRecentAccount = useCallback((uuid: string) => {
    setRecentAccounts(removeRecentAccount(uuid));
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

  // Immediate silent startup sync if cached profile is stale (>=15s) or missing v4 fields
  useEffect(() => {
    if (bootSyncAttemptedRef.current || !syncedAccount || !syncedProfile) return;
    bootSyncAttemptedRef.current = true;
    const ageMs = Date.now() - Date.parse(syncedProfile.syncedAt || '1970-01-01');
    const missingV4Fields =
      syncedProfile.collectionTiers === undefined || syncedProfile.activePet === undefined;
    if (ageMs >= 15_000 || missingV4Fields) {
      refreshSyncedProfile(true);
    }
  }, [syncedAccount, syncedProfile, refreshSyncedProfile]);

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

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastSyncTsRef.current >= 15_000) {
        refreshSyncedProfile(true).finally(() => {
          scheduleNext();
        });
      }
    };
    document.addEventListener('visibilitychange', onVisibilityOrFocus);
    window.addEventListener('focus', onVisibilityOrFocus);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
      window.removeEventListener('focus', onVisibilityOrFocus);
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

  // Global autonomous background Bazaar sampling & walk-forward AI learning
  useEffect(() => {
    if (!bazaar || Object.keys(bazaar).length === 0) return;
    const ts = bazaarUpdatedAt ?? Date.now();
    if (lastGlobalBzLearnTsRef.current === ts) return;
    lastGlobalBzLearnTsRef.current = ts;
    try {
      const prevSnaps = loadBazaarSnapshots();
      const nextSnaps = recordBazaarSnapshot(bazaar, prevSnaps, ts);
      if (nextSnaps !== prevSnaps) saveBazaarSnapshots(nextSnaps);

      const prevBrain = loadFlipLearningState();
      const nextBrain = evaluateAndLearnFromMarket(bazaar, prevBrain, [], ts);
      if (nextBrain !== prevBrain) {
        saveFlipLearningState(nextBrain);
        window.dispatchEvent(new CustomEvent('skyblock-ai-brain-updated'));
      }
    } catch {
      // ignore storage errors
    }
  }, [bazaar, bazaarUpdatedAt]);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      loadMarketAndElection(true);
    }, 30_000);
    return () => window.clearInterval(id);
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
      { id: 'feature-money-guide', title: 'Kiếm Tiền Theo Hồ Sơ (24 Phương Pháp)', subtitle: 'Combo 3 tầng, The Forge Live, NPC 640×/ngày & máy tính mục tiêu', group: 'feature', tab: 'money-guide' },
      { id: 'feature-ai-flip', title: 'AI Dự Đoán Flip (Autopilot v4)', subtitle: 'Ensemble 3/3, Craft 2 tầng & theo dõi PnL tự học', group: 'feature', tab: 'ai-flip' },
      { id: 'feature-ai-advisor', title: 'AI Cố Vấn Nâng Cấp v4', subtitle: 'Phân tích nút cổ chai, tự phát hiện cột mốc & hỏi đáp tiếng Việt', group: 'feature', tab: 'ai-advisor' },
      { id: 'feature-tierlist', title: 'Bảng Xếp Hạng Tier S+++ → F', subtitle: 'Vũ khí, giáp, trang bị, pet, mũi tên, công cụ & orb', group: 'feature', tab: 'tierlist' },
      { id: 'feature-profile', title: 'Hồ Sơ IGN & Bảng 50 Chỉ Số /stats', subtitle: 'Đồng bộ siêu realtime 15s, Active Pet & lịch sử biến động', group: 'feature', tab: 'profile' },
      { id: 'feature-skills', title: 'Cày Nhanh 12 Skills (Lộ Trình 3 Chặng)', subtitle: 'Combat, Hunting, Farming, Mining, tọa độ, Pet, Gear & Wisdom tối đa', group: 'feature', tab: 'skills' },
      { id: 'feature-collections', title: '24 Collections Cốt Lõi & Meta', subtitle: 'Mốc Tier mở khóa, farm tay tốc độ cao, setup Minion & đồng bộ IGN', group: 'feature', tab: 'collections' },
      { id: 'feature-slayers', title: 'Hướng Dẫn 6 Boss Slayer Chuyên Sâu', subtitle: 'Revenant, Tarantula, Sven, Voidgloom, Blaze, Vampire + Gear & RNG Drops', group: 'feature', tab: 'slayers' },
      { id: 'feature-pets', title: 'Pet Meta, Cày Lv.100/200 & Pet Score', subtitle: '19 Pet meta, bảng mốc +Magic Find & 5 bộ Autopet Rules mẫu', group: 'feature', tab: 'pets' },
      { id: 'feature-sblevel', title: 'Cày SkyBlock Level & 10 Nguồn SB XP', subtitle: 'Mốc thưởng +HP/Str, bảng việc rẻ nhất & đồng bộ Level từ IGN', group: 'feature', tab: 'sblevel' },
      { id: 'feature-cookie', title: 'Tối Ưu Booster Cookie & Bits', subtitle: 'Fame Rank 1.0× → 2.6×, Museum bonus & Bits Shop live', group: 'feature', tab: 'cookie' },
      { id: 'feature-fishing', title: 'Tối Ưu Câu Cá (Fishing Meta)', subtitle: 'Cap Fishing Speed 300/350, SCC 100%, Pet & Mồi câu', group: 'feature', tab: 'fishing' },
      { id: 'feature-minion', title: 'Máy Tính Lãi Minion 24/7', subtitle: 'Slime, Snow, Clay, Redstone + Diamond Spreading', group: 'feature', tab: 'minion' },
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
    for (const z of ZONE_COMPLETION_GUIDES) {
      list.push({
        id: `zone-${z.id}`,
        title: z.name,
        subtitle: `${z.category} • ${z.unlockRequirement}`,
        group: 'island',
        tab: 'zones',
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
        activeSubTab={subTabs[activeTab]}
        onSelectTab={navigateTo}
        onOpenSearch={() => setSearchOpen(true)}
        apiOnline={apiOnline}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        uiScale={uiScale}
        onChangeUiScale={setUiScale}
        selectedRank={selectedRank}
        onChangeRank={setSelectedRank}
        syncedAccount={syncedAccount}
        syncedProfile={syncedProfile}
        autoSyncSec={autoSyncSec}
        onChangeAutoSyncSec={setAutoSyncSec}
        profileSyncing={profileSyncing}
        lastProfileDelta={lastProfileDelta}
        recentAccounts={recentAccounts}
        onQuickSync={handleQuickSync}
        onManualRefresh={() => refreshSyncedProfile(true)}
        onDisconnect={handleDisconnectPlayer}
      />

      <main className="mx-auto mt-5 w-full max-w-[1440px] px-3 sm:px-5 lg:px-6">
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
        {GROUP_SUB_TABS[activeTab] && !(activeTab === 'grinding' && detailSlug) && (
          <SectionSubNav
            items={GROUP_SUB_TABS[activeTab]!}
            activeId={subTabs[activeTab]}
            onSelect={(sub) => selectSubTab(activeTab, sub)}
            groupLabel={GROUP_META[activeTab].label}
            onBackHome={() => navigateTo('dashboard')}
            contextSlot={
              (election?.mayorName || syncedProfile) ? (
                <div className="hidden sm:flex items-center gap-1.5 text-[11px]">
                  {election?.mayorName && (
                    <span className="rounded-lg border border-amber-300/80 bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-900 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-200">
                      Mayor: {election.mayorName}
                    </span>
                  )}
                  {syncedProfile && (
                    <span className="rounded-lg border border-emerald-300/80 bg-emerald-50 px-2.5 py-0.5 font-mono font-semibold text-emerald-900 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-200">
                      {(syncedProfile.purse + syncedProfile.bankBalance) >= 1_000_000_000
                        ? `${((syncedProfile.purse + syncedProfile.bankBalance) / 1_000_000_000).toFixed(2)}B`
                        : `${((syncedProfile.purse + syncedProfile.bankBalance) / 1_000_000).toFixed(1)}M`}c
                    </span>
                  )}
                </div>
              ) : undefined
            }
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
                autoRoadmapSync={autoRoadmapSync}
                onToggleAutoRoadmapSync={setAutoRoadmapSync}
                onSyncFromProfile={() => {
                  const inferred = inferCompletedRoadmapIds(syncedProfile).filter((id) =>
                    VALID_ROADMAP_IDS.has(id)
                  );
                  if (inferred.length === 0) return;
                  setCompletedIds((prev) => new Set([...prev, ...inferred]));
                }}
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
                recentAccounts={recentAccounts}
                syncHistory={syncHistory}
                onRemoveRecentAccount={handleRemoveRecentAccount}
                onManualRefresh={() => refreshSyncedProfile(true)}
                onOpenWiki={setWikiTarget}
                onOpenSkillDetail={openSkillDetail}
              />
            )}
            {activeTab === 'grinding' && (
              <GrindingHubView
                activeSubTab={
                  subTabs.grinding === 'collections' ||
                  subTabs.grinding === 'slayers' ||
                  subTabs.grinding === 'pets' ||
                  subTabs.grinding === 'sblevel' ||
                  subTabs.grinding === 'zones'
                    ? subTabs.grinding
                    : 'skills'
                }
                detailSlug={detailSlug}
                onSelectDetail={selectDetailSlug}
                assetMap={assetMap}
                syncedProfile={syncedProfile}
                election={election}
                onOpenWiki={setWikiTarget}
                onNavigateTab={navigateTo}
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
            {activeTab === 'world' && subTabs.world !== 'map' && (
              <EventsAndGuidesView
                assetMap={assetMap}
                forcedSubTab={subTabs.world === 'upgrades' ? 'upgrades' : 'events'}
                onSwitchSubTab={(sub) => selectSubTab('world', sub)}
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
            {activeTab === 'economy' && subTabs.economy === 'money-guide' && (
              <MoneyMakingView
                bazaar={bazaar}
                election={election}
                syncedProfile={syncedProfile}
                assetMap={assetMap}
                onRefreshBazaar={() => loadMarketAndElection(true)}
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
                forcedSubTab={
                  subTabs.tools === 'cookie' ||
                  subTabs.tools === 'minion' ||
                  subTabs.tools === 'mp' ||
                  subTabs.tools === 'damage' ||
                  subTabs.tools === 'skillxp'
                    ? subTabs.tools
                    : 'fishing'
                }
                onSwitchSubTab={(sub) => selectSubTab('tools', sub)}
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

        <footer className="mt-10 border-t border-slate-200/80 pt-4 pb-2 text-center text-[11px] text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <span className="font-semibold text-slate-700 dark:text-slate-300">SkyBlock Liquid Hub</span>
            <span>Dữ liệu tham khảo Hypixel SkyBlock Wiki &amp; API Live</span>
            <span>
              Nhấn <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">Ctrl K</kbd> để tìm nhanh
            </span>
          </div>
        </footer>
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
