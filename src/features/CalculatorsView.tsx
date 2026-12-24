import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Brain,
  Check,
  Coins,
  Cookie,
  Copy,
  Cpu,
  ExternalLink,
  Fish,
  HelpCircle,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Swords,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
} from 'lucide-react';
import { formatCoins, type BazaarProduct, type ElectionData, type LiveItemMeta } from '../lib/hypixelApi';
import { computeBazaarFlips, parseBudgetInput } from '../lib/bazaarFlip';
import {
  buildAiFlipPlan,
  computeAutopilotConfig,
  loadBazaarSnapshots,
  recordBazaarSnapshot,
  saveBazaarSnapshots,
  type AiFlipAllocation,
  type AiSignal,
  type BazaarSnapshotEntry,
  type FlipRiskProfile,
  type FlipStrategy,
} from '../lib/bazaarAiPredictor';
import {
  addTrackedPosition,
  closeTrackedPositionAndLearn,
  evaluateAndLearnFromMarket,
  evaluateTrackedPositions,
  loadFlipLearningState,
  loadTrackedPositions,
  recordUserFlipFeedback,
  removeTrackedPosition,
  resetFlipLearningState,
  saveFlipLearningState,
  saveTrackedPositions,
  type FlipLearningState,
  type TrackedFlipPosition,
} from '../lib/aiSelfLearning';
import {
  formatCollectionTier,
  levelsFromProfile,
  type PlayerLevels,
} from '../lib/itemRequirements';
import type { NavTarget } from '../lib/navigation';
import {
  BITS_SHOP_AH_NOTES,
  BITS_SHOP_BAZAAR_ITEMS,
  computeCookieBitsPlan,
  COOKIE_BUFF_PERKS,
  FAME_RANKS,
  MAX_BITS_STRATEGIES,
} from '../data/cookieAndBitsGuide';
import {
  ARMOR_REFORGES,
  computeFishingStats,
  DEFAULT_FISHING_CONFIG,
  FISHING_ARMORS,
  FISHING_BAITS,
  FISHING_EQUIPMENTS,
  FISHING_PETS,
  FISHING_RODS,
  ROD_PART_PRESETS,
  ROD_REFORGES,
  type FishingConfig,
  type FishingEnv,
} from '../lib/fishingOptimizer';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { CustomSelect } from '../components/liquid-glass/CustomSelect';
import { WikiAssetIcon } from '../components/WikiAssetIcon';
import { WikiLinkedText } from '../components/WikiLinkedText';
import type { SyncedPlayerProfile } from '../lib/playerApi';
import type { AssetMap } from '../lib/assetMap';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';

export type CalcSubTab = 'flip' | 'ai-flip' | 'cookie' | 'minion' | 'mp' | 'damage' | 'skillxp' | 'fishing';

interface CalculatorsViewProps {
  bazaar: Record<string, BazaarProduct>;
  bazaarUpdatedAt: number | null;
  liveItems: Map<string, LiveItemMeta>;
  election?: ElectionData | null;
  onRefreshBazaar: () => Promise<void>;
  assetMap: AssetMap;
  syncedProfile: SyncedPlayerProfile | null;
  onRefreshProfile?: () => Promise<void>;
  profileSyncing?: boolean;
  onNavigateTab?: (tab: NavTarget) => void;
  onOpenWiki: (target: WikiDrawerTarget) => void;
  mode?: 'economy' | 'tools' | 'all';
  forcedSubTab?: CalcSubTab;
  onSwitchSubTab?: (tab: CalcSubTab) => void;
}

const MINION_PRESETS = [
  { id: 'slime', name: 'Slime Minion (Corrupt Soil + Hopper)', actionTimeSec: 12, npcPriceEach: 30, itemsPerHarvest: 2 },
  { id: 'snow', name: 'Snow Minion (Diamond Spreading)', actionTimeSec: 6.5, npcPriceEach: 2.5, itemsPerHarvest: 4 },
  { id: 'clay', name: 'Clay Minion (Diamond Spreading)', actionTimeSec: 16, npcPriceEach: 4, itemsPerHarvest: 4 },
  { id: 'redstone', name: 'Redstone Minion (Bazaar)', actionTimeSec: 13, bazaarId: 'ENCHANTED_REDSTONE', npcPriceEach: 160, itemsPerHarvest: 4.5 },
  { id: 'lapis', name: 'Lapis Minion (Bazaar)', actionTimeSec: 13, bazaarId: 'ENCHANTED_LAPIS_LAZULI', npcPriceEach: 160, itemsPerHarvest: 6 },
  { id: 'cobble', name: 'Cobblestone Minion (Bazaar)', actionTimeSec: 7, bazaarId: 'ENCHANTED_COBBLESTONE', npcPriceEach: 160, itemsPerHarvest: 1 },
];

const MINION_FUELS = [
  { value: 1.0, label: 'Không dùng Fuel (+0%)' },
  { value: 1.2, label: 'Enchanted Charcoal (+20%)' },
  { value: 1.25, label: 'Enchanted Lava Bucket (+25%)' },
  { value: 1.3, label: 'Magma Bucket (+30%)' },
  { value: 1.35, label: 'Plasma Bucket (+35%)' },
  { value: 1.9, label: 'Foul Flesh (+90% • 5h)' },
];

const POWER_STONES = [
  {
    goal: 'Đầu game F2P (Hạ 1 đòn Zealot)',
    recommendedMp: 180,
    stoneName: 'Silky (Luxurious Spool) hoặc Bloody',
    bazaarId: 'LUXURIOUS_SPOOL',
    tuningTip: 'Dồn Tuning Points vào Speed & Crit Damage.',
    reason: 'Tăng mạnh Crit Damage rất rẻ (Luxurious Spool rơi từ Arachne).',
  },
  {
    goal: 'Dungeon Berserker / Archer (Juju / Terminator)',
    recommendedMp: 550,
    stoneName: 'Itchy (Furball) hoặc Fortuitous',
    bazaarId: 'FURBALL',
    tuningTip: 'Dồn Tuning Points vào Attack Speed (đạt 82%+) rồi tới Crit Damage.',
    reason: 'Cân bằng Attack Speed + Crit Chance/Damage cho cung & kiếm.',
  },
  {
    goal: 'Dungeon Mage / Hyperion',
    recommendedMp: 700,
    stoneName: 'Sighted (Ender Monocle) hoặc Bizarre',
    bazaarId: 'ENDER_MONOCLE',
    tuningTip: 'Dồn Tuning Points vào Intelligence hoặc Speed.',
    reason: 'Sighted cực rẻ trên Bazaar và tăng lượng lớn Intelligence.',
  },
  {
    goal: 'Slayer / Melee DPS',
    recommendedMp: 600,
    stoneName: 'Hurtful (Magma Urchin) hoặc Bloody',
    bazaarId: 'BEATING_HEART',
    tuningTip: 'Cân bằng Strength ≈ Crit Damage tỷ lệ 1:1.',
    reason: 'Tối đa hóa DPS cận chiến cùng Tuning Points Attack Speed.',
  },
];

// Cumulative XP table approx for Lv 1..60
function getXpForLevel(lv: number): number {
  const table = [
    0, 50, 175, 375, 675, 1175, 1925, 2925, 4425, 6425, 9925,
    14925, 22425, 32425, 47425, 67425, 97425, 147425, 222425, 322425, 522425,
    822425, 1222425, 1722425, 2322425, 3022425, 3822425, 4722425, 5722425, 6822425, 8022425,
    9322425, 10722425, 12222425, 13822425, 15522425, 17322425, 19222425, 21222425, 23322425, 25522425,
    27822425, 30222425, 32722425, 35322425, 38072425, 40972425, 44072425, 47472425, 51172425, 55172425,
    59472425, 64072425, 68972425, 74172425, 79672425, 85472425, 91572425, 97972425, 104672425, 111672425,
  ];
  const clamped = Math.max(0, Math.min(60, Math.round(lv)));
  return table[clamped] ?? 0;
}

export function CalculatorsView({
  bazaar,
  bazaarUpdatedAt,
  liveItems,
  election,
  onRefreshBazaar,
  assetMap,
  syncedProfile,
  onRefreshProfile,
  profileSyncing = false,
  onNavigateTab,
  onOpenWiki,
  mode = 'all',
  forcedSubTab,
  onSwitchSubTab,
}: CalculatorsViewProps) {
  const [internalSubTab, setInternalSubTab] = useState<CalcSubTab>(() => {
    if (mode === 'tools') return 'fishing';
    if (mode === 'economy') return 'ai-flip';
    return 'flip';
  });
  const subTab: CalcSubTab =
    forcedSubTab && (mode === 'economy' || mode === 'tools') ? forcedSubTab : internalSubTab;
  const setSubTab = (next: CalcSubTab) => {
    if (onSwitchSubTab && (mode === 'economy' || mode === 'tools')) {
      onSwitchSubTab(next);
    } else {
      setInternalSubTab(next);
    }
  };
  const [aiRiskProfile, setAiRiskProfile] = useState<FlipRiskProfile>('balanced');
  const [aiStrategy, setAiStrategy] = useState<FlipStrategy>('all');
  const [aiMaxSlots, setAiMaxSlots] = useState<number>(3);
  const [aiSearch, setAiSearch] = useState<string>('');
  const [aiAutopilot, setAiAutopilot] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('skyblock_ai_autopilot_v1');
      return saved === null ? true : saved === '1';
    } catch {
      return true;
    }
  });
  const [trackedPositions, setTrackedPositions] = useState<TrackedFlipPosition[]>(() =>
    loadTrackedPositions()
  );
  const [bzSnapshots, setBzSnapshots] = useState<BazaarSnapshotEntry[]>(() => loadBazaarSnapshots());
  const [flipBrain, setFlipBrain] = useState<FlipLearningState>(() => loadFlipLearningState());

  useEffect(() => {
    try {
      localStorage.setItem('skyblock_ai_autopilot_v1', aiAutopilot ? '1' : '0');
    } catch {
      // ignore
    }
  }, [aiAutopilot]);

  useEffect(() => {
    const onBrainUpdate = () => {
      setBzSnapshots(loadBazaarSnapshots());
      setFlipBrain(loadFlipLearningState());
    };
    window.addEventListener('skyblock-ai-brain-updated', onBrainUpdate);
    return () => window.removeEventListener('skyblock-ai-brain-updated', onBrainUpdate);
  }, []);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);
  const showToast = (label: string) => {
    setFeedbackToast(label);
    if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedbackToast(null);
      feedbackTimerRef.current = null;
    }, 2400);
  };

  const handleTrackFlip = (alloc: AiFlipAllocation) => {
    const { item } = alloc;
    const pos: TrackedFlipPosition = {
      id: `${item.strategyType}:${item.id}`,
      itemId: item.id,
      displayName: item.displayName,
      strategyType: item.strategyType,
      itemFamily: item.itemFamily,
      qty: alloc.qty,
      entryBuyPrice: item.buyOrderPrice,
      targetSellPrice: item.sellOfferPrice,
      npcSellPrice: item.npcSellPrice,
      craftInputId: item.craftRecipe?.inputId,
      craftInputQty: item.craftRecipe?.inputQty,
      createdAt: Date.now(),
      features: {
        profit: item.scoreBreakdown.profit / 100,
        liquidity: item.scoreBreakdown.liquidity / 100,
        stability: item.scoreBreakdown.stability / 100,
        speed: item.scoreBreakdown.speed / 100,
        safety: item.scoreBreakdown.safety / 100,
        momentum: Math.max(0, Math.min(1, 0.5 + item.momentum.sellDeltaPct / 20)),
      },
    };
    setTrackedPositions((prev) => {
      const next = addTrackedPosition(prev, pos);
      saveTrackedPositions(next);
      return next;
    });
    showToast(`Đã theo dõi lệnh: ${item.displayName} (×${alloc.qty.toLocaleString('en-US')})`);
  };

  const handleCloseTrackedAndLearn = (pos: TrackedFlipPosition) => {
    const res = closeTrackedPositionAndLearn(flipBrain, pos, bazaar, taxRate);
    setFlipBrain(res.nextState);
    saveFlipLearningState(res.nextState);
    setTrackedPositions((prev) => {
      const next = removeTrackedPosition(prev, pos.id);
      saveTrackedPositions(next);
      return next;
    });
    showToast(
      `AI đã tự học từ ${pos.displayName}: ${res.realizedProfit >= 0 ? '+' : ''}${formatCoins(res.realizedProfit)} (${res.realizedRoiPct}%) • Thế hệ #${res.nextState.generation}`
    );
  };

  const handleRemoveTracked = (id: string) => {
    setTrackedPositions((prev) => {
      const next = removeTrackedPosition(prev, id);
      saveTrackedPositions(next);
      return next;
    });
  };
  const lastEvaluatedBzTsRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const [copiedPlanId, setCopiedPlanId] = useState<string | null>(null);
  const copyPlanTimerRef = useRef<number | null>(null);
  const [onlyEligible, setOnlyEligible] = useState<boolean>(true);
  const [showManualLevels, setShowManualLevels] = useState<boolean>(false);
  const [playerLevels, setPlayerLevels] = useState<PlayerLevels>(() =>
    levelsFromProfile(syncedProfile)
  );
  useEffect(() => {
    setPlayerLevels(levelsFromProfile(syncedProfile));
  }, [syncedProfile]);
  useEffect(() => {
    if (!bazaar || Object.keys(bazaar).length === 0) return;
    setBzSnapshots((prev) => {
      const next = recordBazaarSnapshot(bazaar, prev, bazaarUpdatedAt ?? Date.now());
      if (next !== prev) saveBazaarSnapshots(next);
      return next;
    });
  }, [bazaar, bazaarUpdatedAt]);
  useEffect(() => {
    return () => {
      if (copyPlanTimerRef.current !== null) window.clearTimeout(copyPlanTimerRef.current);
      if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const handleFlipFeedback = (alloc: AiFlipAllocation, outcome: boolean) => {
    setFlipBrain((prev) => {
      const next = recordUserFlipFeedback(
        prev,
        {
          id: alloc.item.id,
          itemFamily: alloc.item.itemFamily,
          scoreBreakdown: alloc.item.scoreBreakdown,
          momentumBonusNorm: Math.max(0, Math.min(1, 0.5 + alloc.item.momentum.sellDeltaPct / 20)),
        },
        outcome
      );
      saveFlipLearningState(next);
      return next;
    });
    const label = outcome
      ? `AI đã học: ${alloc.item.displayName} (Lãi chuẩn)`
      : `AI đã học tránh: ${alloc.item.displayName} (Kẹt/Lỗ)`;
    setFeedbackToast(label);
    if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedbackToast(null);
      feedbackTimerRef.current = null;
    }, 2200);
  };
  const copyFlipOrder = (alloc: AiFlipAllocation) => {
    const { item } = alloc;
    const text =
      item.strategyType === 'CRAFT_FLIP' && item.craftRecipe
        ? `${item.displayName} [Craft-Flip]: Buy Order ${alloc.qty * item.craftRecipe.inputQty}x ${item.craftRecipe.inputName} @ ${item.craftRecipe.inputUnitPrice.toFixed(1)}c -> Craft -> Sell Offer ${alloc.qty}x @ ${item.sellOfferPrice.toFixed(1)}c (lai ~+${Math.round(alloc.expectedProfit)}c)`
        : `${item.displayName} [${item.strategyType}]: Buy Order ${alloc.qty}x @ ${item.buyOrderPrice.toFixed(1)}c -> Sell ${alloc.qty}x @ ${item.sellOfferPrice.toFixed(1)}c (lai ~+${Math.round(alloc.expectedProfit)}c)`;
    Promise.resolve(navigator.clipboard?.writeText(text)).catch(() => {});
    const key = `${item.strategyType}:${item.id}`;
    setCopiedPlanId(key);
    if (copyPlanTimerRef.current !== null) window.clearTimeout(copyPlanTimerRef.current);
    copyPlanTimerRef.current = window.setTimeout(() => {
      setCopiedPlanId(null);
      copyPlanTimerRef.current = null;
    }, 1500);
  };
  const [fishingCfg, setFishingCfg] = useState<FishingConfig>(DEFAULT_FISHING_CONFIG);
  const fishingStats = useMemo(() => computeFishingStats(fishingCfg), [fishingCfg]);

  // 1. Bazaar Flipper
  const [budget, setBudget] = useState<number>(1_000_000);
  const [budgetInput, setBudgetInput] = useState<string>('1000000');
  const [budgetError, setBudgetError] = useState<string | null>(null);
  const [minWeeklyVolume, setMinWeeklyVolume] = useState<number>(50_000);

  const handleBudgetChange = (raw: string) => {
    setBudgetInput(raw);
    const parsed = parseBudgetInput(raw);
    if (parsed.value != null) {
      setBudget(parsed.value);
      setBudgetError(null);
    }
  };

  const commitBudgetInput = () => {
    const parsed = parseBudgetInput(budgetInput);
    if (parsed.value != null) {
      setBudget(parsed.value);
      setBudgetError(null);
    } else {
      setBudgetError(parsed.error);
    }
  };
  const [taxRate, setTaxRate] = useState<number>(0.0125);
  const [flipSort, setFlipSort] = useState<'profit' | 'hourly' | 'roi' | 'volume'>('profit');
  const [hideManipulated, setHideManipulated] = useState<boolean>(true);
  const [flipSearch, setFlipSearch] = useState<string>('');
  const [autoRefreshSec, setAutoRefreshSec] = useState<0 | 15 | 30>(30);
  const [refreshingBz, setRefreshingBz] = useState<boolean>(false);

  const handleRefreshBz = async () => {
    setRefreshingBz(true);
    try {
      await onRefreshBazaar();
    } finally {
      setRefreshingBz(false);
    }
  };

  useEffect(() => {
    if ((subTab !== 'flip' && subTab !== 'ai-flip') || autoRefreshSec <= 0) return;
    const id = window.setInterval(() => {
      onRefreshBazaar();
    }, autoRefreshSec * 1000);
    return () => window.clearInterval(id);
  }, [subTab, autoRefreshSec, onRefreshBazaar]);

  // 2. Cookie ROI
  const [fameMult, setFameMult] = useState<number>(1.0);
  const [museumBonusPct, setMuseumBonusPct] = useState<number>(0);
  const [cookieCount, setCookieCount] = useState<number>(1);
  const [hasBitsTalisman, setHasBitsTalisman] = useState<boolean>(false);

  // 3. Minion Planner
  const [minionId, setMinionId] = useState<string>('slime');
  const [minionTierMult, setMinionTierMult] = useState<number>(1.0);
  const [minionSlots, setMinionSlots] = useState<number>(16);
  const [fuelMult, setFuelMult] = useState<number>(1.25);
  const [useDiamondSpread, setUseDiamondSpread] = useState<boolean>(true);

  // 4. MP Recommender
  const [currentMp, setCurrentMp] = useState<number>(150);

  // Auto-sync MP & Minion Slots when live profile updates
  useEffect(() => {
    if (!syncedProfile) return;
    if (syncedProfile.magicalPower > 0) setCurrentMp(syncedProfile.magicalPower);
    if (syncedProfile.uniqueMinionsCount > 0) {
      setMinionSlots(Math.max(5, Math.min(31, Math.floor(syncedProfile.uniqueMinionsCount))));
    }
  }, [syncedProfile]);

  const autopilotConfig = useMemo(
    () => computeAutopilotConfig(bazaar, syncedProfile, election, flipBrain),
    [bazaar, syncedProfile, election, flipBrain]
  );

  useEffect(() => {
    if (!aiAutopilot) return;
    setBudget(autopilotConfig.budget);
    setBudgetInput(String(autopilotConfig.budget));
    setBudgetError(null);
    setAiMaxSlots(autopilotConfig.maxSlots);
    setAiRiskProfile(autopilotConfig.riskProfile);
    setAiStrategy(autopilotConfig.strategy);
  }, [aiAutopilot, autopilotConfig.budget, autopilotConfig.maxSlots, autopilotConfig.riskProfile, autopilotConfig.strategy]);

  const evaluatedPositions = useMemo(
    () => evaluateTrackedPositions(trackedPositions, bazaar, taxRate),
    [trackedPositions, bazaar, taxRate]
  );

  // 5. Damage Calculator
  const [weaponDmg, setWeaponDmg] = useState<number>(180);
  const [strength, setStrength] = useState<number>(350);
  const [critDmg, setCritDmg] = useState<number>(350);
  const [additiveBonus, setAdditiveBonus] = useState<number>(120);
  const [dmgInputs, setDmgInputs] = useState({
    weaponDmg: '180',
    strength: '350',
    critDmg: '350',
    additiveBonus: '120',
  });

  const updateDmgField = (
    key: 'weaponDmg' | 'strength' | 'critDmg' | 'additiveBonus',
    raw: string,
    setter: (v: number) => void
  ) => {
    setDmgInputs((prev) => ({ ...prev, [key]: raw }));
    if (raw.trim() === '') return;
    const n = Number(raw);
    if (Number.isFinite(n) && n >= 0) setter(n);
  };

  const commitDmgField = (
    key: 'weaponDmg' | 'strength' | 'critDmg' | 'additiveBonus',
    setter: (v: number) => void
  ) => {
    const raw = dmgInputs[key].trim();
    const n = raw === '' ? 0 : Number(raw);
    const clamped = Number.isFinite(n) ? Math.max(0, n) : 0;
    setter(clamped);
    setDmgInputs((prev) => ({ ...prev, [key]: String(clamped) }));
  };

  // 6. Skill XP Calculator
  const [skillStartLv, setSkillStartLv] = useState<number>(15);
  const [skillTargetLv, setSkillTargetLv] = useState<number>(40);
  const [xpPerHour, setXpPerHour] = useState<number>(500_000);
  const [skillInputs, setSkillInputs] = useState({
    start: '15',
    target: '40',
    xpPerHour: '500000',
  });

  const updateSkillField = (
    key: 'start' | 'target' | 'xpPerHour',
    raw: string,
    min: number,
    max: number | null,
    setter: (v: number) => void
  ) => {
    setSkillInputs((prev) => ({ ...prev, [key]: raw }));
    if (raw.trim() === '') return;
    const n = Number(raw);
    if (Number.isFinite(n) && n >= min && (max === null || n <= max)) {
      setter(n);
    }
  };

  const commitSkillField = (
    key: 'start' | 'target' | 'xpPerHour',
    min: number,
    max: number | null,
    setter: (v: number) => void
  ) => {
    const raw = skillInputs[key].trim();
    const n = raw === '' ? min : Number(raw);
    let clamped = Number.isFinite(n) ? Math.max(min, n) : min;
    if (max !== null) clamped = Math.min(max, clamped);
    setter(clamped);
    setSkillInputs((prev) => ({ ...prev, [key]: String(clamped) }));
  };

  const flipResult = useMemo(
    () =>
      computeBazaarFlips(bazaar, liveItems, {
        budget,
        minWeeklyVolume,
        taxRate,
        sortBy: flipSort,
        hideManipulated,
        searchQuery: flipSearch,
        onlyEligible,
        playerLevels,
      }),
    [bazaar, liveItems, budget, minWeeklyVolume, taxRate, flipSort, hideManipulated, flipSearch, onlyEligible, playerLevels]
  );
  const flipCandidates = flipResult.candidates;
  const flipStats = flipResult.stats;

  const aiPlan = useMemo(
    () =>
      buildAiFlipPlan(bazaar, liveItems, {
        budget,
        taxRate,
        riskProfile: aiRiskProfile,
        maxSlots: aiMaxSlots,
        election,
        searchQuery: aiSearch,
        onlyEligible,
        playerLevels,
        strategy: aiStrategy,
        snapshotHistory: bzSnapshots,
        learningState: flipBrain,
      }),
    [bazaar, liveItems, budget, taxRate, aiRiskProfile, aiMaxSlots, election, aiSearch, onlyEligible, playerLevels, aiStrategy, bzSnapshots, flipBrain]
  );

  // Autonomous walk-forward self-evaluation: runs once per new bazaarUpdatedAt
  useEffect(() => {
    if (!bazaar || Object.keys(bazaar).length === 0) return;
    const ts = bazaarUpdatedAt ?? 0;
    if (ts > 0 && lastEvaluatedBzTsRef.current === ts) return;
    lastEvaluatedBzTsRef.current = ts > 0 ? ts : Date.now();
    setFlipBrain((prev) => {
      const next = evaluateAndLearnFromMarket(bazaar, prev, aiPlan.pendingHypotheses, Date.now());
      if (next !== prev) saveFlipLearningState(next);
      return next;
    });
  }, [bazaar, bazaarUpdatedAt, aiPlan.pendingHypotheses]);

  const renderLevelFilterBar = (filteredCount: number, filteredCollectionCount = 0) => {
    const isAiFlip = subTab === 'ai-flip';
    const syncedColCount = Object.keys(
      playerLevels.collectionTiers ?? playerLevels.collections ?? {}
    ).length;

    return (
      <div className="space-y-2.5 border-t border-slate-200 pt-3 dark:border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyEligible((v) => !v)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                onlyEligible
                  ? 'border-emerald-500 bg-emerald-600 text-white dark:border-emerald-400/60 dark:bg-emerald-500/25 dark:text-emerald-100'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300'
              }`}
            >
              {isAiFlip
                ? onlyEligible
                  ? '✓ Lọc đủ cấp & Collection Craft'
                  : 'Lọc đủ cấp & Collection Craft'
                : onlyEligible
                ? '✓ Chỉ hiện đồ đủ cấp độ mua'
                : 'Chỉ hiện đồ đủ cấp độ mua'}
            </button>
            {onlyEligible && filteredCount > 0 && (
              <LiquidGlassBadge label={`Đã lọc ${filteredCount} món thiếu cấp`} tone="LEGENDARY" />
            )}
            {isAiFlip && onlyEligible && filteredCollectionCount > 0 && (
              <LiquidGlassBadge
                label={`Đã lọc ${filteredCollectionCount} Craft thiếu Collection`}
                tone="EPIC"
              />
            )}
          </div>
          {syncedProfile && (
            <button
              type="button"
              onClick={() => setPlayerLevels(levelsFromProfile(syncedProfile))}
              className="text-xs font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
            >
              Lấy cấp từ Profile ({syncedProfile.username})
            </button>
          )}
        </div>

        {isAiFlip && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-[11px] dark:border-white/10 dark:bg-white/[0.03]">
            {!syncedProfile ? (
              <>
                <span className="text-slate-600 dark:text-zinc-300">
                  Chưa đồng bộ hồ sơ SkyBlock — các công thức Craft-Flip sẽ tạm hiện kèm nhãn yêu cầu Collection.
                </span>
                {onNavigateTab && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('profile')}
                    className="font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer whitespace-nowrap"
                  >
                    Đồng bộ IGN để lọc Collection Craft
                  </button>
                )}
              </>
            ) : !playerLevels.hasCollectionData ? (
              <>
                <span className="text-amber-700 dark:text-amber-300">
                  Hồ sơ <strong>{syncedProfile.username}</strong> lưu cũ chưa có dữ liệu Collection — hãy tải lại hồ sơ để lọc chính xác công thức Craft.
                </span>
                {onRefreshProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      void onRefreshProfile();
                    }}
                    disabled={profileSyncing}
                    className="inline-flex items-center gap-1 font-semibold text-amber-800 hover:underline disabled:opacity-60 dark:text-amber-200 cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className={`h-3 w-3 ${profileSyncing ? 'animate-spin' : ''}`} />
                    <span>Tải lại hồ sơ để lấy Collection</span>
                  </button>
                )}
              </>
            ) : (
              <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                ✓ Đã đồng bộ {syncedColCount} Collection ({syncedProfile.username})
                {!syncedProfile.apiFlags.collections && (
                  <span className="ml-1 font-normal text-slate-500 dark:text-zinc-400">
                    • dùng tier mở khóa công khai
                  </span>
                )}
              </span>
            )}
          </div>
        )}

        {onlyEligible && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-zinc-300">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono">
                <span>Cata <strong>{playerLevels.catacombs}</strong></span>
                <span>Combat <strong>{playerLevels.combat}</strong></span>
                <span>HOTM <strong>{playerLevels.hotm}</strong></span>
                <span>Mining <strong>{playerLevels.mining}</strong></span>
                <span>Farming <strong>{playerLevels.farming}</strong></span>
                <span>Garden <strong>{playerLevels.garden}</strong></span>
                <span>Fishing <strong>{playerLevels.fishing}</strong></span>
              </div>
              <button
                type="button"
                onClick={() => setShowManualLevels((v) => !v)}
                className="font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
              >
                {showManualLevels ? 'Ẩn chỉnh tay cấp độ ▴' : 'Chỉnh tay cấp độ ▾'}
              </button>
            </div>
            {showManualLevels && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-7">
                {[
                  { key: 'catacombs' as const, label: 'Catacombs', max: 50 },
                  { key: 'combat' as const, label: 'Combat', max: 60 },
                  { key: 'hotm' as const, label: 'HOTM', max: 10 },
                  { key: 'mining' as const, label: 'Mining', max: 60 },
                  { key: 'farming' as const, label: 'Farming', max: 60 },
                  { key: 'garden' as const, label: 'Garden', max: 15 },
                  { key: 'fishing' as const, label: 'Fishing', max: 50 },
                ].map((f) => (
                  <label key={f.key} className="block text-[11px] text-slate-600 dark:text-zinc-400">
                    <span className="font-semibold">{f.label}</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={f.max}
                      value={playerLevels[f.key]}
                      onChange={(e) => {
                        const val = Math.max(0, Math.min(f.max, Math.floor(Number(e.target.value) || 0)));
                        setPlayerLevels((prev) => ({ ...prev, [f.key]: val }));
                      }}
                      className="mt-1 h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 font-mono text-xs text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
                    />
                  </label>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // Cookie ROI & Bits Plan
  const cookieProd = bazaar['BOOSTER_COOKIE'];
  const cookieBuyPrice = cookieProd?.buyPrice ?? 0;
  const cookiePlan = computeCookieBitsPlan({
    cookiePrice: cookieBuyPrice,
    fameMult,
    museumBonusPct,
    cookieCount,
    hasBitsTalisman,
  });

  const bitsBreakdown = BITS_SHOP_BAZAAR_ITEMS.map((item) => {
    const prod = bazaar[item.bazaarId];
    const sellPrice = prod?.sellPrice ?? 0;
    const perBit = sellPrice > 0 ? sellPrice / item.bitsCost : 0;
    const estTotal = perBit * cookiePlan.totalBits;
    return {
      ...item,
      sellPrice,
      perBit,
      estTotal,
      net: estTotal - cookiePlan.totalCookieCost,
    };
  }).sort((a, b) => b.perBit - a.perBit);

  const bestBitsItem = bitsBreakdown[0];
  const netCookieProfit = bestBitsItem ? bestBitsItem.net : 0;

  // Minion Profit
  const selectedMinion = MINION_PRESETS.find((m) => m.id === minionId) ?? MINION_PRESETS[0];
  const effectiveActionSec = (selectedMinion.actionTimeSec / minionTierMult) / fuelMult;
  const harvestsPerHour = 3600 / (effectiveActionSec * 2);
  let coinPerItem = selectedMinion.npcPriceEach;
  if (selectedMinion.bazaarId && bazaar[selectedMinion.bazaarId]) {
    coinPerItem = bazaar[selectedMinion.bazaarId].sellPrice / 160;
  }
  const diamondBonusPerHour = useDiamondSpread
    ? harvestsPerHour * selectedMinion.itemsPerHarvest * 0.1 * 8
    : 0;
  const perMinionHour =
    harvestsPerHour * selectedMinion.itemsPerHarvest * coinPerItem + diamondBonusPerHour;
  const totalDayCoins = perMinionHour * 24 * minionSlots;
  const totalWeekCoins = totalDayCoins * 7;

  // Damage Calc
  const normalDamage = (5 + weaponDmg) * (1 + strength / 100) * (1 + additiveBonus / 100);
  const critDamage = normalDamage * (1 + critDmg / 100);
  const strCdRatio = critDmg > 0 ? strength / critDmg : strength > 0 ? Infinity : 1;

  // Skill XP Calc
  const xpNeeded = Math.max(0, getXpForLevel(skillTargetLv) - getXpForLevel(skillStartLv));
  const hoursNeeded = xpPerHour > 0 ? xpNeeded / xpPerHour : 0;

  const allTabs: Array<{ id: CalcSubTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'ai-flip', label: 'AI Dự Đoán Flip', icon: Brain },
    { id: 'flip', label: 'Bazaar Flipper', icon: TrendingUp },
    { id: 'cookie', label: 'Cookie & Bits', icon: Cookie },
    { id: 'minion', label: 'Minion Profit', icon: Cpu },
    { id: 'mp', label: 'Magical Power', icon: Sparkles },
    { id: 'damage', label: 'Sát Thương', icon: Swords },
    { id: 'skillxp', label: 'Skill XP', icon: Award },
    { id: 'fishing', label: 'Fishing Meta', icon: Fish },
  ];
  const visibleTabs =
    mode === 'tools'
      ? allTabs.filter((t) => t.id !== 'ai-flip' && t.id !== 'flip')
      : mode === 'economy'
      ? []
      : allTabs;

  return (
    <div className="space-y-5">
      {mode !== 'economy' && !(mode === 'tools' && forcedSubTab) && (
        <LiquidGlassCard variant="elevated" className="p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {mode === 'tools'
                  ? 'Bộ Công Cụ Tính Toán SkyBlock (6 Máy Tính)'
                  : 'Bộ Công Cụ Tính Toán SkyBlock (8 Máy Tính)'}
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-zinc-300">
                {mode === 'tools'
                  ? 'Cookie ROI, Minion Profit, Magical Power, Sát Thương, Skill XP và tối ưu Fishing Speed / SCC.'
                  : 'AI dự đoán lật kèo Bazaar, Flipper live, Cookie ROI, Minion, Magical Power, Sát Thương, Skill XP và Fishing Meta.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {visibleTabs.map((t) => {
                const Icon = t.icon;
                return (
                  <LiquidGlassButton
                    key={t.id}
                    type="button"
                    size="sm"
                    variant={subTab === t.id ? 'primary' : 'secondary'}
                    active={subTab === t.id}
                    onClick={() => setSubTab(t.id)}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{t.label}</span>
                  </LiquidGlassButton>
                );
              })}
            </div>
          </div>
        </LiquidGlassCard>
      )}

      {subTab === 'ai-flip' && (() => {
        const signalMeta = (sig: AiSignal) => {
          if (sig === 'STRONG_BUY') return { label: 'Đặt Mua & Bán Ngay', tone: 'F2P' as const };
          if (sig === 'BUY') return { label: 'Nên Flip', tone: 'INFO' as const };
          if (sig === 'WATCH') return { label: 'Theo Dõi', tone: 'EPIC' as const };
          return { label: 'Tránh / Rủi Ro', tone: 'SPECIAL' as const };
        };

        return (
          <div className="space-y-4">
            <LiquidGlassCard variant="elevated" className="p-5 space-y-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-start gap-2">
                      <Brain className="h-5 w-5 shrink-0 mt-0.5 text-sky-600 dark:text-sky-400" />
                      <span>AI Dự Đoán Tối Ưu Bazaar Flipping v3</span>
                    </h2>
                    {aiPlan.activeMayor && (
                      <LiquidGlassBadge label={`Mayor: ${aiPlan.activeMayor}`} tone="LEGENDARY" />
                    )}
                    {aiPlan.activeMinister && (
                      <LiquidGlassBadge label={`Minister: ${aiPlan.activeMinister}`} tone="EPIC" />
                    )}
                    <LiquidGlassBadge
                      label={`${aiPlan.trackedSnapshots} mẫu Live`}
                      tone="INFO"
                    />
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-300">
                    Mô hình 9 nhân tố &amp; đa chiến lược (Order Book • Craft-Flip BZ • Sàn NPC An Toàn): theo dõi động lượng giá theo thời gian thực, đo rủi ro undercut, đa dạng hóa danh mục và dự phóng lãi kép.
                  </p>
                </div>
                <LiquidGlassButton
                  size="sm"
                  variant="secondary"
                  onClick={handleRefreshBz}
                  disabled={refreshingBz}
                  className="shrink-0"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${refreshingBz ? 'animate-spin' : ''}`} />
                  <span>Phân tích lại</span>
                </LiquidGlassButton>
              </div>

              {/* Online Self-Learning Brain Status Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-violet-200/80 bg-violet-50/70 px-3 py-2 text-[11px] dark:border-violet-400/25 dark:bg-violet-500/10">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-violet-900 dark:text-violet-100">
                  <span className="font-bold">Bộ Não Tự Học AI v3</span>
                  <span>Thế hệ <strong>#{aiPlan.brainSummary.generation}</strong></span>
                  <span>Tỉ lệ thắng: <strong>{aiPlan.brainSummary.winRatePct}%</strong></span>
                  <span>Độ chuẩn dự báo Holt: <strong>{aiPlan.brainSummary.forecastAccuracyPct}%</strong></span>
                  <span>Ưu tiên đã học: <strong>{aiPlan.brainSummary.dominantFactorLabel}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  {feedbackToast && (
                    <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                      ✓ {feedbackToast}
                    </span>
                  )}
                  {aiPlan.brainSummary.generation > 0 && (
                    <button
                      type="button"
                      onClick={() => setFlipBrain(resetFlipLearningState())}
                      className="rounded border border-violet-300 bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-violet-800 hover:bg-white dark:border-violet-400/30 dark:bg-black/30 dark:text-violet-200 cursor-pointer"
                    >
                      Reset học
                    </button>
                  )}
                </div>
              </div>

              {/* Strategy selector & Market Regime bar */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'all' as const, label: 'Tất cả AI' },
                    { id: 'order' as const, label: 'Order Book' },
                    { id: 'craft' as const, label: `Craft-Flip BZ (${aiPlan.craftOpportunitiesCount})` },
                    { id: 'npc-safe' as const, label: `Sàn NPC An Toàn (${aiPlan.npcSafeCount})` },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setAiStrategy(s.id)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        aiStrategy === s.id
                          ? 'border-sky-500 bg-sky-600 text-white dark:border-sky-400 dark:bg-sky-500/30 dark:text-sky-100'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300 dark:border-white/10 dark:bg-black/30 dark:text-zinc-300'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <LiquidGlassBadge
                    label={aiPlan.marketRegime.label}
                    tone={
                      aiPlan.marketRegime.code === 'BULLISH'
                        ? 'F2P'
                        : aiPlan.marketRegime.code === 'VOLATILE'
                        ? 'SPECIAL'
                        : 'INFO'
                    }
                  />
                  <span className="text-slate-600 dark:text-zinc-300">
                    Đa dạng hóa: <strong>{aiPlan.diversificationScore}%</strong>
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                {aiPlan.marketRegime.summary}
              </p>

              <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-4">
                <div>
                  <div className="flex min-h-[22px] items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                      Ngân sách (Coins)
                    </label>
                    {syncedProfile && (
                      <button
                        type="button"
                        onClick={() => {
                          const val = Math.max(
                            1000,
                            Math.round(syncedProfile.purse + syncedProfile.bankBalance)
                          );
                          setBudget(val);
                          setBudgetInput(String(val));
                          setBudgetError(null);
                        }}
                        className="text-[11px] font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer whitespace-nowrap"
                      >
                        Dùng Purse+Bank
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={budgetInput}
                    onChange={(e) => {
                    setAiAutopilot(false);
                    handleBudgetChange(e.target.value);
                  }}
                    onBlur={commitBudgetInput}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        commitBudgetInput();
                      }
                    }}
                    placeholder="vd: 1m, 5m, 1000000"
                    className={`mt-1.5 h-11 w-full rounded-xl border bg-slate-50 px-3.5 font-mono text-sm text-slate-900 placeholder-slate-400 outline-none dark:bg-black/40 dark:text-white ${
                      budgetError
                        ? 'border-rose-500 focus:border-rose-500 dark:border-rose-400'
                        : 'border-slate-200 focus:border-sky-500 dark:border-white/15'
                    }`}
                  />
                  {budgetError && (
                    <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400">{budgetError}</p>
                  )}
                </div>

                <div>
                  <div className="flex min-h-[22px] items-center">
                    <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                      Khẩu vị rủi ro AI
                    </label>
                  </div>
                  <CustomSelect
                    className="mt-1.5"
                    value={aiRiskProfile}
                    onChange={(v) => {
                      setAiAutopilot(false);
                      setAiRiskProfile(v as FlipRiskProfile);
                    }}
                    options={[
                      { value: 'safe', label: 'An toàn (thanh khoản cao, ổn định)' },
                      { value: 'balanced', label: 'Cân bằng (lãi/giờ & an toàn)' },
                      { value: 'aggressive', label: 'Mạo hiểm (ưu tiên ROI & biên lãi)' },
                    ]}
                  />
                </div>

                <div>
                  <div className="flex min-h-[22px] items-center">
                    <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                      Số lệnh song song
                    </label>
                  </div>
                  <CustomSelect
                    className="mt-1.5"
                    value={aiMaxSlots}
                    onChange={(v) => {
                      setAiAutopilot(false);
                      setAiMaxSlots(Number(v));
                    }}
                    options={[
                      { value: 1, label: '1 mặt hàng (tập trung vốn)' },
                      { value: 2, label: '2 mặt hàng (tập trung gọn)' },
                      { value: 3, label: '3 mặt hàng (cân bằng tối ưu)' },
                      { value: 4, label: '4 mặt hàng (phân bổ rộng)' },
                      { value: 5, label: '5 mặt hàng (đa dạng rủi ro)' },
                    ]}
                  />
                </div>

                <div>
                  <div className="flex min-h-[22px] items-center">
                    <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                      Lọc tên vật phẩm
                    </label>
                  </div>
                  <div className="relative mt-1.5">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      value={aiSearch}
                      onChange={(e) => setAiSearch(e.target.value)}
                      placeholder="vd: Gemstone, Enchanted..."
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
                    />
                  </div>
                </div>
              </div>
              {renderLevelFilterBar(aiPlan.filteredByLevelCount, aiPlan.filteredByCollectionCount)}
              {/* Autonomous AI Autopilot Control Strip */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200/80 bg-sky-50/70 px-3 py-2 text-xs dark:border-sky-400/25 dark:bg-sky-500/10">
                <div className="flex flex-wrap items-center gap-2 text-sky-900 dark:text-sky-100">
                  <button
                    type="button"
                    onClick={() => setAiAutopilot((v) => !v)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer transition-colors ${
                      aiAutopilot
                        ? 'bg-sky-600 text-white hover:bg-sky-700'
                        : 'border border-slate-300 bg-white text-slate-700 hover:border-sky-400 dark:border-white/20 dark:bg-black/30 dark:text-zinc-200'
                    }`}
                  >
                    {aiAutopilot ? '⚡ AI Autopilot: BẬT' : 'AI Autopilot: Thủ công'}
                  </button>
                  <span className="text-[11px] text-slate-700 dark:text-zinc-300">
                    {autopilotConfig.rationale}
                  </span>
                </div>
                {!aiAutopilot && (
                  <button
                    type="button"
                    onClick={() => setAiAutopilot(true)}
                    className="text-[11px] font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
                  >
                    Bật lại tự động 100%
                  </button>
                )}
              </div>
            </LiquidGlassCard>

            {/* Autonomous Live Flip Position Tracker */}
            {evaluatedPositions.length > 0 && (
              <LiquidGlassCard className="p-4 space-y-2.5 border-emerald-200/80 dark:border-emerald-400/25">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Bảng Theo Dõi Lệnh Đang Treo &amp; Tự Học PnL ({evaluatedPositions.length})
                  </h3>
                  <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                    Tự động phát hiện đè giá / chốt lời theo Bazaar live
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
                  {evaluatedPositions.map((ev) => {
                    const statusStyle =
                      ev.status === 'READY_TO_PROFIT'
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-200'
                        : ev.status === 'STOP_LOSS_WARN'
                        ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-400/35 dark:bg-rose-500/15 dark:text-rose-200'
                        : ev.status === 'UNDERCUT_BUY'
                        ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-200'
                        : 'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-400/35 dark:bg-sky-500/15 dark:text-sky-200';
                    const statusLabel =
                      ev.status === 'READY_TO_PROFIT'
                        ? 'CHỐT LỜI NGAY'
                        : ev.status === 'STOP_LOSS_WARN'
                        ? 'CẢNH BÁO CẮT LỖ'
                        : ev.status === 'UNDERCUT_BUY'
                        ? 'BỊ ĐÈ GIÁ BUY'
                        : 'ĐANG GIỮ TOP';
                    return (
                      <div
                        key={ev.position.id}
                        className="rounded-xl border border-slate-200 bg-white/90 p-3 text-xs dark:border-white/10 dark:bg-black/25 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="truncate font-bold text-slate-900 dark:text-white">
                              {ev.position.displayName} (×{ev.position.qty.toLocaleString('en-US')})
                            </div>
                            <div className="font-mono text-[10px] text-slate-500 dark:text-zinc-400">
                              Vốn: {formatCoins(ev.position.entryBuyPrice)} → Mục tiêu: {formatCoins(ev.position.targetSellPrice)}
                            </div>
                          </div>
                          <span className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${statusStyle}`}>
                            {statusLabel}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-zinc-300">{ev.actionHint}</div>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span
                            className={`font-mono font-bold ${
                              ev.unrealizedNetProfit >= 0
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            PnL tạm: {ev.unrealizedNetProfit >= 0 ? '+' : ''}
                            {formatCoins(ev.unrealizedNetProfit)} ({ev.unrealizedRoiPct}%)
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleCloseTrackedAndLearn(ev.position)}
                              className="rounded-md bg-emerald-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                            >
                              ✓ Khớp &amp; Tự dạy AI
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveTracked(ev.position.id)}
                              className="rounded-md border border-slate-200 px-1.5 py-1 text-[10px] text-slate-500 hover:text-rose-600 dark:border-white/15 cursor-pointer"
                              aria-label={`Bỏ theo dõi ${ev.position.displayName}`}
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </LiquidGlassCard>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <LiquidGlassCard className="p-4">
                <div className="text-xs text-slate-500 dark:text-zinc-400">Tổng vốn AI phân bổ</div>
                <div className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white">
                  {formatCoins(aiPlan.totalAllocated)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Ngân sách: {formatCoins(budget)} ({aiPlan.allocations.length} lệnh)
                </div>
              </LiquidGlassCard>
              <LiquidGlassCard className="p-4">
                <div className="text-xs text-slate-500 dark:text-zinc-400">Lãi ròng dự kiến / vòng</div>
                <div className="mt-1 font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                  +{formatCoins(aiPlan.totalExpectedProfit)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-zinc-400">Đã trừ thuế {(taxRate * 100).toFixed(2)}%</div>
              </LiquidGlassCard>
              <LiquidGlassCard className="p-4">
                <div className="text-xs text-slate-500 dark:text-zinc-400">Ước tính lãi / giờ</div>
                <div className="mt-1 font-mono text-2xl font-bold text-sky-700 dark:text-sky-300">
                  +{formatCoins(aiPlan.totalExpectedHourly)}/h
                </div>
                <div className="text-[11px] text-slate-500 dark:text-zinc-400">Theo lưu lượng movingWeek thật</div>
              </LiquidGlassCard>
              <LiquidGlassCard className="p-4">
                <div className="text-xs text-slate-500 dark:text-zinc-400">Điểm AI trung bình</div>
                <div className="mt-1 font-mono text-2xl font-bold text-violet-700 dark:text-violet-300">
                  {aiPlan.avgAiScore}/100
                </div>
                <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Đa dạng {aiPlan.diversificationScore}% • Live BZ
                </div>
              </LiquidGlassCard>
            </div>

            {/* Compounding Projection Strip */}
            {aiPlan.allocations.length > 0 && (
              <LiquidGlassCard className="p-3.5">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400">Dự phóng 1 vòng</div>
                    <div className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-300">
                      +{formatCoins(aiPlan.projections.oneCycle)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400">Dự phóng 1 giờ</div>
                    <div className="font-mono text-sm font-bold text-sky-700 dark:text-sky-300">
                      +{formatCoins(aiPlan.projections.oneHour)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400">Lãi kép 3 giờ</div>
                    <div className="font-mono text-sm font-bold text-violet-700 dark:text-violet-300">
                      +{formatCoins(aiPlan.projections.threeHours)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400">Ước tính 1 ngày (bảo thủ)</div>
                    <div className="font-mono text-sm font-bold text-amber-700 dark:text-amber-300">
                      +{formatCoins(aiPlan.projections.dailyConservative)}
                    </div>
                  </div>
                </div>
              </LiquidGlassCard>
            )}

            {aiPlan.allocations.length === 0 ? (
              <LiquidGlassCard className="p-8 text-center space-y-2">
                <Brain className="mx-auto h-8 w-8 text-slate-400 dark:text-zinc-500" />
                <div className="font-display text-base font-bold text-slate-800 dark:text-zinc-100">
                  Chưa tìm thấy cơ hội đủ an toàn ở bộ lọc hiện tại
                </div>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Thử tăng ngân sách, xóa từ khóa lọc hoặc chuyển khẩu vị rủi ro sang Cân bằng / Mạo hiểm.
                </p>
                {onlyEligible && aiPlan.filteredByCollectionCount > 0 && (
                  <p className="text-xs text-violet-700 dark:text-violet-300">
                    Đang ẩn <strong>{aiPlan.filteredByCollectionCount}</strong> công thức Craft-Flip vì chưa đủ Collection — tắt nút &ldquo;Lọc đủ cấp &amp; Collection Craft&rdquo; để xem trước.
                  </p>
                )}
              </LiquidGlassCard>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Kế Hoạch Đặt Lệnh AI Đề Xuất ({aiPlan.allocations.length} mặt hàng)
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-zinc-400">
                    Đặt Buy Order trước → khớp xong đặt Sell Offer
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  {aiPlan.allocations.map((alloc) => {
                    const { item } = alloc;
                    const badge = signalMeta(item.signal);
                    const planKey = `${item.strategyType}:${item.id}`;
                    const stratLabel =
                      item.strategyType === 'CRAFT_FLIP'
                        ? 'Craft-Flip'
                        : item.strategyType === 'NPC_FLOOR'
                        ? 'Sàn NPC'
                        : 'Order Flip';
                    const momentumLabel =
                      item.momentum.trendTag === 'UPTREND'
                        ? `↗ +${item.momentum.sellDeltaPct.toFixed(1)}%`
                        : item.momentum.trendTag === 'DOWNTREND'
                        ? `↘ ${item.momentum.sellDeltaPct.toFixed(1)}%`
                        : item.momentum.trendTag === 'SIDEWAYS'
                        ? '→ Ổn định'
                        : 'Mẫu mới';
                    const undercutColor =
                      item.undercutRisk === 'LOW'
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : item.undercutRisk === 'MEDIUM'
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-rose-700 dark:text-rose-300';
                    const undercutVi =
                      item.undercutRisk === 'LOW'
                        ? 'Thấp'
                        : item.undercutRisk === 'MEDIUM'
                        ? 'TB'
                        : 'Cao';
                    return (
                      <LiquidGlassCard key={planKey} className="p-4 flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenWiki({ title: item.displayName, itemId: item.id })}
                            className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer group"
                          >
                            <WikiAssetIcon assetMap={assetMap} name={item.displayName} size="sm" rounded="lg" />
                            <div className="min-w-0">
                              <div className="truncate font-semibold text-sm text-slate-900 group-hover:text-sky-700 dark:text-white dark:group-hover:text-sky-300">
                                {item.displayName}
                              </div>
                              <div className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">
                                AI: <strong>{item.aiScore}/100</strong> • Tin cậy {item.confidencePct}% • {item.itemFamily}
                              </div>
                            </div>
                          </button>
                          <LiquidGlassBadge label={badge.label} tone={badge.tone} />
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                          <span className="rounded-md border border-sky-200 bg-sky-50 px-1.5 py-0.5 text-sky-700 dark:border-sky-400/25 dark:bg-sky-500/10 dark:text-sky-300">
                            {stratLabel}
                          </span>
                          <span className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200">
                            {momentumLabel}
                          </span>
                          <span className={`rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 dark:border-white/10 dark:bg-white/5 ${undercutColor}`}>
                            Undercut: {undercutVi}
                          </span>
                          {item.npcFloorProtected && (
                            <span className="inline-flex items-center gap-0.5 rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-300">
                              <ShieldCheck className="h-3 w-3" /> Sàn NPC
                            </span>
                          )}
                          <span className="rounded-md border border-violet-200 bg-violet-50 px-1.5 py-0.5 text-violet-700 dark:border-violet-400/25 dark:bg-violet-500/10 dark:text-violet-200">
                            Thắng: {item.winProbabilityPct}%
                          </span>
                          <span className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200">
                            15p: {formatCoins(item.forecastSell15m)}
                          </span>
                          <span className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200">
                            OBI {item.orderBookImbalance >= 0 ? '+' : ''}{Math.round(item.orderBookImbalance * 100)}%
                          </span>
                          <span
                            title={`Đồng thuận 3 mô hình: ${item.ensembleBadges.join(', ') || 'Chưa đạt ngưỡng'}`}
                            className={`rounded-md border px-1.5 py-0.5 ${
                              item.ensembleVotes === 3
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-200'
                                : item.ensembleVotes === 2
                                ? 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-400/25 dark:bg-sky-500/10 dark:text-sky-300'
                                : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-300'
                            }`}
                          >
                            Ensemble {item.ensembleVotes}/3
                          </span>
                          {item.craftRecipe?.isChainCraft && (
                            <span className="rounded-md border border-fuchsia-200 bg-fuchsia-50 px-1.5 py-0.5 text-fuchsia-700 dark:border-fuchsia-400/25 dark:bg-fuchsia-500/10 dark:text-fuchsia-200">
                              Chuỗi 2 tầng
                            </span>
                          )}
                          {item.learnedScoreDelta !== 0 && (
                            <span
                              className={`rounded-md border px-1.5 py-0.5 ${
                                item.learnedScoreDelta > 0
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-300'
                                  : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-300'
                              }`}
                            >
                              AI học {item.learnedScoreDelta > 0 ? '+' : ''}{item.learnedScoreDelta}
                            </span>
                          )}
                        </div>

                        {item.strategyType === 'CRAFT_FLIP' && item.craftRecipe && (
                          <div className="space-y-1.5 rounded-lg border border-violet-200 bg-violet-50/70 px-2.5 py-1.5 text-[11px] text-violet-900 dark:border-violet-400/25 dark:bg-violet-500/10 dark:text-violet-200">
                            <div>
                              <strong>{item.craftRecipe.label}:</strong> Mua {(alloc.qty * item.craftRecipe.inputQty).toLocaleString('en-US')}×{' '}
                              <button
                                type="button"
                                onClick={() => onOpenWiki({ title: item.craftRecipe!.inputName, itemId: item.craftRecipe!.inputId })}
                                className="underline decoration-dotted font-semibold hover:text-violet-700 dark:hover:text-white cursor-pointer"
                              >
                                {item.craftRecipe.inputName}
                              </button>{' '}
                              @ {formatCoins(item.craftRecipe.inputUnitPrice)} → Craft → Bán
                            </div>
                            {(() => {
                              const { collectionReq, collectionCheck } = item.craftRecipe;
                              if (collectionCheck.status === 'NO_REQ' || !collectionReq) {
                                return (
                                  <div className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white/70 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:border-white/10 dark:bg-black/30 dark:text-zinc-300">
                                    ✓ Không yêu cầu Collection
                                  </div>
                                );
                              }
                              const reqTier = formatCollectionTier(collectionReq.requiredTier);
                              if (collectionCheck.status === 'UNLOCKED') {
                                const curTier = collectionCheck.currentTier;
                                return (
                                  <div className="inline-flex items-center gap-1 rounded border border-emerald-300/70 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200">
                                    ✓ Đủ Collection: {collectionReq.collectionName} {reqTier}
                                    {curTier !== null && curTier > collectionReq.requiredTier
                                      ? ` (hiện ${formatCollectionTier(curTier)})`
                                      : ''}
                                  </div>
                                );
                              }
                              if (collectionCheck.status === 'LOCKED') {
                                return (
                                  <div className="inline-flex items-center gap-1 rounded border border-rose-300/80 bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700 dark:border-rose-400/35 dark:bg-rose-500/15 dark:text-rose-200">
                                    <Lock className="h-3 w-3 shrink-0" />
                                    <span>{collectionCheck.reason}</span>
                                  </div>
                                );
                              }
                              return (
                                <div className="inline-flex items-center gap-1 rounded border border-amber-300/80 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200">
                                  ? Yêu cầu {collectionReq.collectionName} {reqTier} ({collectionReq.requiredAmount.toLocaleString('en-US')}) — đồng bộ IGN để xác minh
                                </div>
                              );
                            })()}
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="rounded-xl border border-sky-200 bg-sky-50/80 p-2.5 dark:border-sky-400/20 dark:bg-sky-500/10">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                              {item.strategyType === 'CRAFT_FLIP' ? '1. Vốn Craft / Món' : '1. Đặt MUA (Buy Order)'}
                            </div>
                            <div className="mt-1 font-mono font-bold text-slate-900 dark:text-white">
                              {formatCoins(item.buyOrderPrice)}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-600 dark:text-zinc-300">
                              SL: <strong>{alloc.qty.toLocaleString('en-US')}</strong> ({alloc.sharePct}% vốn)
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                              Ước tính khớp: ~{item.estBuyFillMin} phút
                            </div>
                          </div>

                          <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-2.5 dark:border-emerald-400/20 dark:bg-emerald-500/10">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                              {item.strategyType === 'NPC_FLOOR' ? '2. Bán NPC (0% Thuế)' : '2. Đặt BÁN (Sell Offer)'}
                            </div>
                            <div className="mt-1 font-mono font-bold text-slate-900 dark:text-white">
                              {formatCoins(item.sellOfferPrice)}
                            </div>
                            <div className="mt-0.5 text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">
                              Lãi: +{formatCoins(alloc.expectedProfit)} ({item.roiPct.toFixed(1)}%)
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                              Ước tính khớp: ~{item.estSellFillMin} phút
                            </div>
                          </div>
                        </div>

                        {/* 4 mini score bars */}
                        <div className="grid grid-cols-4 gap-1.5 text-[10px] text-slate-500 dark:text-zinc-400">
                          {[
                            { label: 'Lãi', val: item.scoreBreakdown.profit, color: 'bg-emerald-500' },
                            { label: 'Thanh khoản', val: item.scoreBreakdown.liquidity, color: 'bg-sky-500' },
                            { label: 'Ổn định', val: item.scoreBreakdown.stability, color: 'bg-violet-500' },
                            { label: 'Tốc độ', val: item.scoreBreakdown.speed, color: 'bg-amber-500' },
                          ].map((b) => (
                            <div key={b.label}>
                              <div className="flex justify-between">
                                <span className="truncate">{b.label}</span>
                                <span className="font-mono">{b.val}</span>
                              </div>
                              <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                                <div className={`h-full rounded-full ${b.color}`} style={{ width: `${b.val}%` }} />
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="space-y-1 text-[11px]">
                          {item.reasons.map((r, idx) => (
                            <div key={idx} className="text-slate-700 dark:text-zinc-200">
                              • {r}
                            </div>
                          ))}
                          {item.warnings.map((w, idx) => (
                            <div key={idx} className="text-amber-700 dark:text-amber-300 flex items-start gap-1">
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                              <span>{w}</span>
                            </div>
                          ))}
                        </div>

                        <div className="mt-auto pt-1 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleFlipFeedback(alloc, true)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50/80 px-2 py-1 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-300 cursor-pointer"
                            >
                              <ThumbsUp className="h-3 w-3" />
                              <span>Lãi chuẩn</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleFlipFeedback(alloc, false)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/80 px-2 py-1 text-[10px] font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-300 cursor-pointer"
                            >
                              <ThumbsDown className="h-3 w-3" />
                              <span>Kẹt/Lỗ</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTrackFlip(alloc)}
                              className="inline-flex items-center gap-1 rounded-lg border border-sky-300 bg-sky-50 px-2 py-1 text-[10px] font-semibold text-sky-800 hover:bg-sky-100 dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-200 cursor-pointer"
                            >
                              <Sparkles className="h-3 w-3" />
                              <span>Theo dõi lệnh</span>
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyFlipOrder(alloc)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-sky-400 hover:text-sky-700 dark:border-white/15 dark:bg-black/30 dark:text-zinc-200 cursor-pointer"
                          >
                            {copiedPlanId === planKey ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span>Đã sao chép</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copy kế hoạch lệnh</span>
                              </>
                            )}
                          </button>
                        </div>
                      </LiquidGlassCard>
                    );
                  })}
                </div>
              </div>
            )}

            <LiquidGlassCard className="p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Top 20 Xếp Hạng AI (Phương án thay thế)
                </h3>
                <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Nhấn tên vật phẩm để mở Wiki &amp; giá trực tiếp
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] text-left text-xs">
                  <thead className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 dark:border-white/10 dark:text-zinc-400">
                    <tr>
                      <th className="py-2 pr-3">Mặt hàng</th>
                      <th className="py-2 px-2 text-center">Tín hiệu</th>
                      <th className="py-2 px-2 text-right">Điểm AI</th>
                      <th className="py-2 px-2 text-right">Buy Order (+0.1)</th>
                      <th className="py-2 px-2 text-right">Sell Offer (-0.1)</th>
                      <th className="py-2 px-2 text-right">ROI</th>
                      <th className="py-2 px-2 text-right">Lãi/giờ</th>
                      <th className="py-2 pl-2 text-right">Khớp ước tính</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-white/5">
                    {aiPlan.rankings.map((it) => {
                      const badge = signalMeta(it.signal);
                      return (
                        <tr key={it.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.03]">
                          <td className="py-2 pr-3">
                            <button
                              type="button"
                              onClick={() => onOpenWiki({ title: it.displayName, itemId: it.id })}
                              className="flex items-center gap-2 text-left hover:text-sky-700 dark:hover:text-sky-300 cursor-pointer"
                            >
                              <WikiAssetIcon assetMap={assetMap} name={it.displayName} size="sm" rounded="lg" />
                              <div className="min-w-0">
                                <div className="font-medium text-slate-900 dark:text-white">{it.displayName}</div>
                                {it.strategyType === 'CRAFT_FLIP' && it.craftRecipe && (() => {
                                  const { collectionReq, collectionCheck } = it.craftRecipe;
                                  if (collectionCheck.status === 'NO_REQ' || !collectionReq) {
                                    return (
                                      <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                                        Craft • Không cần Collection
                                      </div>
                                    );
                                  }
                                  const label = `${collectionReq.collectionName} ${formatCollectionTier(collectionReq.requiredTier)}`;
                                  if (collectionCheck.status === 'UNLOCKED') {
                                    return (
                                      <div className="text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                                        Craft • ✓ {label}
                                      </div>
                                    );
                                  }
                                  if (collectionCheck.status === 'LOCKED') {
                                    return (
                                      <div className="text-[10px] font-medium text-rose-700 dark:text-rose-300">
                                        Craft • 🔒 Thiếu {label}
                                      </div>
                                    );
                                  }
                                  return (
                                    <div className="text-[10px] font-medium text-amber-700 dark:text-amber-300">
                                      Craft • ? {label}
                                    </div>
                                  );
                                })()}
                              </div>
                            </button>
                          </td>
                          <td className="py-2 px-2 text-center">
                            <LiquidGlassBadge label={badge.label} tone={badge.tone} />
                          </td>
                          <td className="py-2 px-2 text-right font-mono">
                            <div className="font-bold text-violet-700 dark:text-violet-300">{it.aiScore}</div>
                            <div className="text-[10px] text-slate-500 dark:text-zinc-400">{it.winProbabilityPct}%</div>
                          </td>
                          <td className="py-2 px-2 text-right font-mono text-sky-700 dark:text-sky-300">
                            {formatCoins(it.buyOrderPrice)}
                          </td>
                          <td className="py-2 px-2 text-right font-mono text-emerald-700 dark:text-emerald-300">
                            {formatCoins(it.sellOfferPrice)}
                          </td>
                          <td className="py-2 px-2 text-right font-mono">
                            {it.roiPct.toFixed(1)}%
                          </td>
                          <td className="py-2 px-2 text-right font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                            +{formatCoins(it.hourlyProfitEst)}/h
                          </td>
                          <td className="py-2 pl-2 text-right font-mono text-slate-600 dark:text-zinc-300">
                            ~{it.estBuyFillMin + it.estSellFillMin}p
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </LiquidGlassCard>
          </div>
        );
      })()}

      {subTab === 'flip' && (
        <div className="space-y-4">
          <LiquidGlassCard className="p-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>
                    Live{' '}
                    {bazaarUpdatedAt
                      ? new Date(bazaarUpdatedAt).toLocaleTimeString('vi-VN', {
                          hour12: false,
                        })
                      : '—'}
                  </span>
                </span>
                <span className="text-slate-600 dark:text-zinc-300">
                  <strong className="text-slate-900 dark:text-white">{flipStats.activeCount}</strong> sản phẩm hoạt động
                </span>
                <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-300">
                  Đã loại {flipStats.filteredOutCount} vật phẩm đã xóa / hết giao dịch
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="w-44">
                  <CustomSelect
                    value={autoRefreshSec}
                    onChange={(v) => setAutoRefreshSec(Number(v) as 0 | 15 | 30)}
                    options={[
                      { value: 0, label: 'Tự làm mới: Tắt' },
                      { value: 15, label: 'Mỗi 15 giây' },
                      { value: 30, label: 'Mỗi 30 giây' },
                    ]}
                  />
                </div>
                <LiquidGlassButton
                  size="md"
                  className="h-11 shrink-0"
                  variant="primary"
                  onClick={() => setSubTab('ai-flip')}
                >
                  <Brain className="h-4 w-4" />
                  <span>Mở AI Dự Đoán Flip</span>
                </LiquidGlassButton>
                <LiquidGlassButton
                  size="md"
                  className="h-11 shrink-0"
                  variant="secondary"
                  onClick={handleRefreshBz}
                  disabled={refreshingBz}
                >
                  <RefreshCw className={`h-4 w-4 ${refreshingBz ? 'animate-spin' : ''}`} />
                  <span>Làm mới</span>
                </LiquidGlassButton>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-200 pt-3 text-xs text-slate-600 dark:border-white/10 dark:text-zinc-300 sm:grid-cols-2 lg:grid-cols-3">
              <div><strong className="text-slate-900 dark:text-white">• Đặt mua (+0.1):</strong> Dựa trên giá đầu sổ lệnh thực tế (`sell_summary[0]`).</div>
              <div><strong className="text-slate-900 dark:text-white">• Đặt bán (-0.1):</strong> Dựa trên giá bán thấp nhất thực tế (`buy_summary[0]`).</div>
              <div><strong className="text-slate-900 dark:text-white">• Thanh khoản thật:</strong> Lọc theo lượng thực khớp 7 ngày (`movingWeek`).</div>
              <div><strong className="text-slate-900 dark:text-white">• Lọc sạch server:</strong> Đối chiếu Live Items API, loại bỏ `soulbound`, `BAZAAR_COOKIE` & sổ lệnh rỗng.</div>
              <div><strong className="text-slate-900 dark:text-white">• Chống thao túng:</strong> Gắn cờ khi số order ít hoặc giá đầu sổ lệch mạnh `quick_status`.</div>
              <div><strong className="text-slate-900 dark:text-white">• Thuế sàn:</strong> Mặc định 1.25% (có thể giảm theo nâng cấp Bazaar Flipper).</div>
            </div>
          </LiquidGlassCard>

          <LiquidGlassCard className="p-5 space-y-4">
            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-4">
              <div>
                <div className="flex min-h-[22px] items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                    Ngân sách hiện có (Coins)
                  </label>
                  {syncedProfile && (
                    <button
                      type="button"
                      onClick={() => {
                        const val = Math.max(
                          1000,
                          Math.round(syncedProfile.purse + syncedProfile.bankBalance)
                        );
                        setBudget(val);
                        setBudgetInput(String(val));
                        setBudgetError(null);
                      }}
                      className="text-[11px] font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer whitespace-nowrap"
                    >
                      Dùng Purse+Bank ({formatCoins(syncedProfile.purse + syncedProfile.bankBalance)})
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  inputMode="decimal"
                  value={budgetInput}
                  onChange={(e) => {
                    setAiAutopilot(false);
                    handleBudgetChange(e.target.value);
                  }}
                  onBlur={commitBudgetInput}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      commitBudgetInput();
                    }
                  }}
                  placeholder="vd: 500k, 2.5m, 1000000"
                  className={`mt-1.5 h-11 w-full rounded-xl border bg-slate-50 px-3.5 font-mono text-sm text-slate-900 placeholder-slate-400 outline-none dark:bg-black/40 dark:text-white ${
                    budgetError
                      ? 'border-rose-500 focus:border-rose-500 dark:border-rose-400'
                      : 'border-slate-200 focus:border-sky-500 dark:border-white/15'
                  }`}
                />
                {budgetError && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                    {budgetError}
                  </p>
                )}
              </div>

              <div>
                <div className="flex min-h-[22px] items-center">
                  <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                    Khớp tối thiểu (7 ngày)
                  </label>
                </div>
                <CustomSelect
                  className="mt-1.5"
                  value={minWeeklyVolume}
                  onChange={(v) => setMinWeeklyVolume(Number(v))}
                  options={[
                    { value: 10000, label: '10,000+ (Rộng)' },
                    { value: 50000, label: '50,000+ (Khuyên dùng)' },
                    { value: 250000, label: '250,000+ (Nhanh)' },
                    { value: 1000000, label: '1,000,000+ (Siêu thanh khoản)' },
                  ]}
                />
              </div>

              <div>
                <div className="flex min-h-[22px] items-center">
                  <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                    Thuế Bazaar
                  </label>
                </div>
                <CustomSelect
                  className="mt-1.5"
                  value={taxRate}
                  onChange={(v) => setTaxRate(Number(v))}
                  options={[
                    { value: 0.0125, label: '1.25% (Mặc định)' },
                    { value: 0.01125, label: '1.125% (Flipper I)' },
                    { value: 0.01, label: '1.0% (Flipper II)' },
                  ]}
                />
              </div>

              <div>
                <div className="flex min-h-[22px] items-center">
                  <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                    Sắp xếp theo
                  </label>
                </div>
                <CustomSelect
                  className="mt-1.5"
                  value={flipSort}
                  onChange={setFlipSort}
                  options={[
                    { value: 'profit', label: 'Lãi dự kiến (theo SL gợi ý)' },
                    { value: 'hourly', label: 'Lãi/giờ ước tính cao nhất' },
                    { value: 'roi', label: 'Tỷ suất ROI % cao nhất' },
                    { value: 'volume', label: 'Khớp lệnh 7 ngày lớn nhất' },
                  ]}
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 sm:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={flipSearch}
                  onChange={(e) => setFlipSearch(e.target.value)}
                  placeholder="Lọc tên vật phẩm hoặc ID..."
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-zinc-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hideManipulated}
                  onChange={(e) => setHideManipulated(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
                <span>Ẩn kèo nghi thao túng giá</span>
              </label>
            </div>
            {renderLevelFilterBar(flipStats.filteredByLevelCount)}
          </LiquidGlassCard>

          <LiquidGlassCard className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400">
                  <tr>
                    <th className="px-4 py-3 text-left align-middle whitespace-nowrap">Sản phẩm</th>
                    <th className="px-4 py-3 text-right align-middle whitespace-nowrap">Đặt mua (+0.1)</th>
                    <th className="px-4 py-3 text-right align-middle whitespace-nowrap">Đặt bán (-0.1)</th>
                    <th className="px-4 py-3 text-right align-middle whitespace-nowrap">Lượt mua vào</th>
                    <th className="px-4 py-3 text-right align-middle whitespace-nowrap">Lượt bán ra</th>
                    <th className="px-4 py-3 text-right align-middle whitespace-nowrap">SL gợi ý / ROI</th>
                    <th className="px-4 py-3 text-right align-middle whitespace-nowrap">
                      Lãi ròng ({(taxRate * 100).toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}%)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {flipCandidates.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-500 dark:text-zinc-400">
                        Không có kèo Bazaar Flip phù hợp với ngân sách hoặc bộ lọc hiện tại.
                      </td>
                    </tr>
                  ) : (
                    flipCandidates.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() =>
                          onOpenWiki({ title: item.displayName, itemId: item.id })
                        }
                        className="cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.05]"
                      >
                        <td className="px-4 py-3 align-middle">
                          <div className="flex items-center gap-2.5">
                            <WikiAssetIcon
                              assetMap={assetMap}
                              name={item.displayName}
                              size="xs"
                              rounded="md"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate font-semibold text-xs text-slate-900 dark:text-white">
                                  {item.displayName}
                                </span>
                                {item.isManipulated && (
                                  <span
                                    title="Nghi ngờ thao túng giá (số order ít hoặc lệch mạnh quick_status)"
                                    className="inline-flex shrink-0 items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                                  >
                                    <AlertTriangle className="h-3 w-3" /> Rủi ro
                                  </span>
                                )}
                              </div>
                              <div className="truncate font-mono text-[10px] text-slate-400 dark:text-zinc-500">
                                {item.id}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right align-middle whitespace-nowrap font-mono tabular-nums text-xs text-slate-700 dark:text-zinc-200">
                          {formatCoins(item.buyOrderPrice)}
                        </td>
                        <td className="px-4 py-3 text-right align-middle whitespace-nowrap font-mono tabular-nums text-xs text-sky-700 dark:text-sky-300">
                          {formatCoins(item.sellOfferPrice)}
                        </td>
                        <td className="px-4 py-3 text-right align-middle whitespace-nowrap font-mono tabular-nums text-xs">
                          <div className="text-emerald-700 dark:text-emerald-300">
                            {formatCoins(item.buyMovingWeek)}
                          </div>
                          <div className="text-[10px] text-slate-400 dark:text-zinc-500">
                            {item.buyOrders.toLocaleString('en-US')} lệnh
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right align-middle whitespace-nowrap font-mono tabular-nums text-xs">
                          <div className="text-sky-700 dark:text-sky-300">
                            {formatCoins(item.sellMovingWeek)}
                          </div>
                          <div className="text-[10px] text-slate-400 dark:text-zinc-500">
                            {item.sellOrders.toLocaleString('en-US')} lệnh
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right align-middle whitespace-nowrap font-mono tabular-nums text-xs">
                          <div className="font-semibold text-amber-700 dark:text-amber-300">
                            +{item.roiPct.toFixed(1)}%
                          </div>
                          <div className="text-[10px] text-slate-400 dark:text-zinc-500">
                            {item.recommendedQty.toLocaleString('en-US')}x • {formatCoins(item.hourlyFlow)}/giờ
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right align-middle whitespace-nowrap font-mono tabular-nums text-xs font-bold text-emerald-700 dark:text-emerald-300">
                          <div>+{formatCoins(item.totalProfit)}</div>
                          <div className="text-[10px] font-normal text-slate-400 dark:text-zinc-500">
                            ~{formatCoins(item.hourlyProfitEst)}/giờ
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </LiquidGlassCard>
        </div>
      )}

      {subTab === 'cookie' && (
        <div className="space-y-5">
          <LiquidGlassCard className="p-5 sm:p-6 space-y-5">
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 dark:border-sky-400/25 dark:bg-sky-500/10">
              <div className="flex items-center gap-2 text-sm font-bold text-sky-800 dark:text-sky-200">
                <HelpCircle className="h-4 w-4 shrink-0" />
                <span>Cookie ROI &amp; Tối Ưu Bits (Mọi Rank)</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-zinc-300">
                Mỗi <strong>Booster Cookie</strong> cho <strong>4 ngày Cookie Buff</strong> và mở một hồ <strong>Available Bits</strong>. Tăng <strong>Fame Rank</strong> và <strong>Museum Milestone</strong> để nâng trần Bits vĩnh viễn (có cộng bù hồi tố cho mọi Cookie đã ăn), sau đó đổi Bits lấy món Coins/Bit cao nhất trên Bazaar/AH để tự nuôi Cookie không lỗ!
              </p>
            </div>

            {/* Controls */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Fame Rank (1.0× → 2.6×)
                </label>
                <CustomSelect
                  className="mt-1.5"
                  value={fameMult}
                  onChange={setFameMult}
                  options={FAME_RANKS}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Museum Bits Bonus (%)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={100}
                  value={museumBonusPct}
                  onChange={(e) =>
                    setMuseumBonusPct(Math.max(0, Math.min(100, Math.floor(Number(e.target.value) || 0))))
                  }
                  placeholder="vd: 10"
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
                />
                <div className="mt-1 text-[10px] text-slate-500 dark:text-zinc-400">
                  +1% mỗi bậc Museum Milestone
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Số bánh Cookie ({cookiePlan.totalBuffDays} ngày buff)
                </label>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={100}
                    value={cookieCount}
                    onChange={(e) =>
                      setCookieCount(Math.max(1, Math.min(100, Math.floor(Number(e.target.value) || 1))))
                    }
                    className="h-11 w-20 rounded-xl border border-slate-200 bg-slate-50 px-2.5 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
                  />
                  {[1, 3, 5, 10].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setCookieCount(n)}
                      className={`h-11 flex-1 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        cookieCount === n
                          ? 'border-sky-500 bg-sky-600 text-white dark:border-sky-400 dark:bg-sky-500/25 dark:text-sky-100'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Tốc độ rút Bits
                </span>
                <button
                  type="button"
                  onClick={() => setHasBitsTalisman((v) => !v)}
                  className={`mt-1.5 h-11 w-full rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                    hasBitsTalisman
                      ? 'border-emerald-500 bg-emerald-600 text-white dark:border-emerald-400/60 dark:bg-emerald-500/25 dark:text-emerald-100'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300'
                  }`}
                >
                  {hasBitsTalisman ? '✓ Đang đeo Bits Talisman (+10%)' : 'Đeo Bits Talisman (+10%)'}
                </button>
                <div className="mt-1 text-[10px] text-slate-500 dark:text-zinc-400">
                  Rút nhanh hơn, không tăng trần Bits
                </div>
              </div>
            </div>

            {/* 4 KPI Cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                <div className="text-xs text-slate-500 dark:text-zinc-400">
                  Tổng chi phí ({cookieCount} Cookie)
                </div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {cookieBuyPrice ? `${formatCoins(cookiePlan.totalCookieCost)}` : 'Đang tải...'}
                </div>
                <div className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
                  {cookieBuyPrice ? `${formatCoins(cookieBuyPrice)}/bánh` : 'Giá Bazaar live'} • {cookiePlan.totalBuffDays} ngày buff
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                <div className="text-xs text-slate-500 dark:text-zinc-400">Tổng Bits nhận được</div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-sky-700 dark:text-sky-300">
                  {cookiePlan.totalBits.toLocaleString('en-US')} Bits
                </div>
                <div className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
                  Hệ số <strong>{cookiePlan.effectiveMult}×</strong> • AFK ~{cookiePlan.passiveBitsPer30Min}/30p (~{cookiePlan.estPassiveHoursPerCookie}h/bánh)
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                <div className="text-xs text-slate-500 dark:text-zinc-400">Mốc hòa vốn / 1 Bit</div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-violet-700 dark:text-violet-300">
                  {formatCoins(cookiePlan.coinsPerBitBreakEven)}/Bit
                </div>
                <div className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
                  Top BZ: {bestBitsItem?.name} (~{formatCoins(bestBitsItem?.perBit)}/Bit)
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                <div className="text-xs text-slate-500 dark:text-zinc-400">Lãi/Lỗ ròng (đổi Top 1 BZ)</div>
                <div
                  className={`mt-1 font-mono text-xl font-bold tabular-nums ${
                    netCookieProfit >= 0
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {cookieBuyPrice && bestBitsItem?.perBit > 0
                    ? `${netCookieProfit >= 0 ? '+' : ''}${formatCoins(netCookieProfit)}`
                    : '—'}
                </div>
                <div className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
                  Chưa tính +25 Wisdom &amp; +15 MF miễn phí
                </div>
              </div>
            </div>

            {/* Live Bazaar Bits Shop comparison */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  So sánh 8 vật phẩm đổi Bits lời nhất trên Bazaar (Giá Live)
                </h3>
                <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Bấm tên vật phẩm để mở Wiki • Nên đặt Sell Offer để tối đa Coins/Bit
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {bitsBreakdown.map((b, idx) => {
                  const isBest = idx === 0 && b.perBit > 0;
                  return (
                    <button
                      key={b.bazaarId}
                      type="button"
                      onClick={() => onOpenWiki({ title: b.name, itemId: b.bazaarId })}
                      className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                        isBest
                          ? 'border-emerald-400 bg-emerald-50/70 dark:border-emerald-400/40 dark:bg-emerald-500/10'
                          : 'border-slate-200 bg-slate-50 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <WikiAssetIcon assetMap={assetMap} name={b.name} size="xs" rounded="md" />
                          <span className="truncate font-semibold text-sm text-slate-900 dark:text-white">
                            {b.name}
                          </span>
                        </div>
                        {isBest && <LiquidGlassBadge label="Lời nhất" tone="F2P" />}
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
                        <span>{b.bitsCost.toLocaleString('en-US')} Bits</span>
                        <span className="font-mono font-bold tabular-nums text-sky-700 dark:text-sky-300">
                          {b.perBit > 0 ? `${formatCoins(b.perBit)}/Bit` : 'Đang tải...'}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
                        <span>BZ: {b.sellPrice > 0 ? formatCoins(b.sellPrice) : '—'}</span>
                        <span className="truncate ml-2">{b.note}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-[11px] text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300">
                <strong>Món bán trên Auction House (/ah, không có trên Bazaar):</strong>{' '}
                {BITS_SHOP_AH_NOTES.join(' • ')}
              </div>
            </div>
          </LiquidGlassCard>

          {/* Section 1: Max Bits Strategies */}
          <LiquidGlassCard className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Cách Nhận Nhiều Bits Nhất Có Thể
              </h3>
              <LiquidGlassBadge label="3 Trục Tối Ưu" tone="LEGENDARY" />
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {MAX_BITS_STRATEGIES.map((sec) => (
                <div
                  key={sec.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-2.5 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <LiquidGlassBadge label={sec.badge} tone="INFO" />
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {sec.title}
                  </h4>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-zinc-300">
                    {sec.summary}
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-zinc-200">
                    {sec.steps.map((step, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="mt-0.5 text-sky-600 dark:text-sky-400">•</span>
                        <span>
                          <WikiLinkedText text={step} onOpenWiki={onOpenWiki} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </LiquidGlassCard>

          {/* Section 2: Exhaust 100% of Cookie Buff */}
          <LiquidGlassCard className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Cookie className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Tận Dụng Triệt Để 100% Booster Cookie Buff (4 Ngày)
              </h3>
              <LiquidGlassBadge label="8 Quyền Lợi Vàng" tone="F2P" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {COOKIE_BUFF_PERKS.map((perk) => (
                <div
                  key={perk.title}
                  className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-1.5 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <div className="font-semibold text-sm text-slate-900 dark:text-white">
                    {perk.title}
                  </div>
                  {perk.command && (
                    <div className="inline-block rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-700 dark:border-sky-400/25 dark:bg-sky-500/15 dark:text-sky-300">
                      {perk.command}
                    </div>
                  )}
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-zinc-300">
                    <WikiLinkedText text={perk.howToMaximize} onOpenWiki={onOpenWiki} />
                  </p>
                </div>
              ))}
            </div>
          </LiquidGlassCard>
        </div>
      )}

      {subTab === 'minion' && (
        <LiquidGlassCard className="p-6 space-y-5">
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300">
            💡 <strong>Minion</strong> là đệ tử đặt trên Private Island giúp bạn tự động đào/farm tài nguyên 24/7 ngay cả khi tắt máy. Bảng dưới tính thu nhập thực tế dựa trên giá Bazaar & NPC hiện tại.
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div>
              <div className="flex min-h-[22px] items-center">
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Loại Minion</label>
              </div>
              <CustomSelect
                className="mt-1.5"
                value={minionId}
                onChange={setMinionId}
                options={MINION_PRESETS.map((m) => ({ value: m.id, label: m.name }))}
              />
            </div>
            <div>
              <div className="flex min-h-[22px] items-center">
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Cấp độ (Tier)</label>
              </div>
              <CustomSelect
                className="mt-1.5"
                value={minionTierMult}
                onChange={setMinionTierMult}
                options={[
                  { value: 0.78, label: 'Tier 7 (Rẻ đầu game)' },
                  { value: 0.9, label: 'Tier 9 (Tầm trung)' },
                  { value: 1.0, label: 'Tier 11 (Tiêu chuẩn)' },
                ]}
              />
            </div>
            <div>
              <div className="flex min-h-[22px] items-center">
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Nhiên liệu (Fuel)</label>
              </div>
              <CustomSelect
                className="mt-1.5"
                value={fuelMult}
                onChange={setFuelMult}
                options={MINION_FUELS}
              />
            </div>
            <div>
              <div className="flex min-h-[22px] items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Số Minion Slots: {minionSlots}
                </label>
              </div>
              <div className="mt-1.5 flex h-11 flex-col justify-center rounded-xl border border-slate-200 bg-slate-50 px-3 dark:border-white/15 dark:bg-white/[0.04]">
                <input
                  type="range"
                  min={5}
                  max={31}
                  value={minionSlots}
                  onChange={(e) => setMinionSlots(Number(e.target.value))}
                  className="w-full accent-sky-600 dark:accent-sky-400"
                />
              </div>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-zinc-200 cursor-pointer">
            <input
              type="checkbox"
              checked={useDiamondSpread}
              onChange={(e) => setUseDiamondSpread(e.target.checked)}
              className="accent-sky-600 dark:accent-sky-400"
            />
            <span>Gắn Diamond Spreading (+Kim cương phụ trợ)</span>
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Thu nhập mỗi giờ</div>
              <div className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white">
                {formatCoins(perMinionHour * minionSlots)} coins
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-400/25 dark:bg-emerald-500/10">
              <div className="text-xs text-emerald-700 dark:text-emerald-200">Thu nhập 1 Ngày (24h)</div>
              <div className="mt-1 font-mono text-xl font-bold text-emerald-700 dark:text-emerald-300">
                {formatCoins(totalDayCoins)} coins
              </div>
            </div>
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 dark:border-sky-400/25 dark:bg-sky-500/10">
              <div className="text-xs text-sky-700 dark:text-sky-200">Thu nhập 1 Tuần (7 ngày)</div>
              <div className="mt-1 font-mono text-xl font-bold text-sky-700 dark:text-sky-300">
                {formatCoins(totalWeekCoins)} coins
              </div>
            </div>
          </div>
        </LiquidGlassCard>
      )}

      {subTab === 'mp' && (
        <div className="space-y-4">
          <LiquidGlassCard className="p-5">
            <p className="mb-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300">
              💡 <strong>Magical Power (MP)</strong> là tổng điểm sức mạnh nhận được từ các phụ kiện (Talisman/Ring/Artifact) trong túi Accessory Bag. MP càng cao thì các chỉ số Crit Damage, Strength, Intelligence từ <strong>Maxwell (Hub)</strong> cộng vào càng lớn!
            </p>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Magical Power (MP) hiện tại của bạn: <strong className="text-sky-700 dark:text-sky-300">{currentMp} MP</strong>
              </label>
              {syncedProfile && (
                <button
                  onClick={() => setCurrentMp(syncedProfile.magicalPower)}
                  className="text-[11px] font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
                >
                  Dùng MP thật ({syncedProfile.magicalPower} MP)
                </button>
              )}
            </div>
            <input
              type="range"
              min={0}
              max={1400}
              step={10}
              value={currentMp}
              onChange={(e) => setCurrentMp(Number(e.target.value))}
              className="mt-3 w-full accent-sky-600 dark:accent-sky-400"
            />
          </LiquidGlassCard>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {POWER_STONES.map((ps) => {
              const bz = bazaar[ps.bazaarId];
              const reached = currentMp >= ps.recommendedMp;
              return (
                <LiquidGlassCard key={ps.goal} className="flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">{ps.goal}</h3>
                      <LiquidGlassBadge
                        label={reached ? 'Đủ MP' : `Mục tiêu ${ps.recommendedMp} MP`}
                        tone={reached ? 'F2P' : 'INFO'}
                      />
                    </div>
                    <div className="mt-2 flex items-center gap-2.5 text-sm text-sky-700 dark:text-sky-300">
                      <WikiAssetIcon
                        assetMap={assetMap}
                        name={ps.bazaarId.replace(/_/g, ' ')}
                        size="xs"
                        rounded="md"
                      />
                      <Coins className="h-4 w-4" />
                      <span>{ps.stoneName}</span>
                    </div>
                    <p className="mt-2 text-xs text-slate-600 dark:text-zinc-300">{ps.reason}</p>
                    <p className="mt-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      🎯 Tuning Points: {ps.tuningTip}
                    </p>
                  </div>
                  {bz && (
                    <p className="mt-3 border-t border-slate-200 pt-2 font-mono text-xs text-amber-700 dark:border-white/10 dark:text-amber-300">
                      Giá 1 Stone trên Bazaar: {formatCoins(bz.buyPrice)} coins (cần 9 cái)
                    </p>
                  )}
                </LiquidGlassCard>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'damage' && (
        <LiquidGlassCard className="p-6 space-y-5">
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300">
            ⚔️ <strong>Công thức Sát Thương chuẩn SkyBlock:</strong>{' '}
            <code className="font-mono">(5 + Weapon DMG) × (1 + Strength/100) × (1 + Crit DMG/100) × (1 + Enchant/Combat Bonus%)</code>. Để sát thương cao nhất, luôn giữ <strong>Strength ≈ Crit Damage</strong>!
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Weapon Damage</label>
              <input
                type="number"
                inputMode="numeric"
                value={dmgInputs.weaponDmg}
                onChange={(e) => updateDmgField('weaponDmg', e.target.value, setWeaponDmg)}
                onBlur={() => commitDmgField('weaponDmg', setWeaponDmg)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Strength</label>
              <input
                type="number"
                inputMode="numeric"
                value={dmgInputs.strength}
                onChange={(e) => updateDmgField('strength', e.target.value, setStrength)}
                onBlur={() => commitDmgField('strength', setStrength)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Crit Damage (%)</label>
              <input
                type="number"
                inputMode="numeric"
                value={dmgInputs.critDmg}
                onChange={(e) => updateDmgField('critDmg', e.target.value, setCritDmg)}
                onBlur={() => commitDmgField('critDmg', setCritDmg)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Bonus Enchant + Combat (%)</label>
              <input
                type="number"
                inputMode="numeric"
                value={dmgInputs.additiveBonus}
                onChange={(e) => updateDmgField('additiveBonus', e.target.value, setAdditiveBonus)}
                onBlur={() => commitDmgField('additiveBonus', setAdditiveBonus)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Sát thương thường (Không Crit)</div>
              <div className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white">
                {Math.round(normalDamage).toLocaleString('en-US')}
              </div>
            </div>
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 dark:border-sky-400/25 dark:bg-sky-500/10">
              <div className="text-xs text-sky-700 dark:text-sky-200">Sát thương Chí mạng (Crit Hit)</div>
              <div className="mt-1 font-mono text-2xl font-bold text-sky-700 dark:text-sky-300">
                {Math.round(critDamage).toLocaleString('en-US')}
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-400/25 dark:bg-emerald-500/10">
              <div className="text-xs text-emerald-700 dark:text-emerald-200">Cân bằng Strength : Crit DMG</div>
              <div className="mt-1 font-mono text-base font-bold text-emerald-700 dark:text-emerald-300">
                {strCdRatio > 1.25
                  ? 'Thừa Strength → Nên tăng thêm Crit DMG'
                  : strCdRatio < 0.8
                  ? 'Thừa Crit DMG → Nên tăng thêm Strength'
                  : 'Cân bằng tốt (~1:1)'}
              </div>
            </div>
          </div>
        </LiquidGlassCard>
      )}

      {subTab === 'skillxp' && (
        <LiquidGlassCard className="p-6 space-y-5">
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300">
            📈 Tính chính xác lượng <strong>Skill XP</strong> còn thiếu và số giờ cần cày để lên cấp mục tiêu (áp dụng cho Combat, Mining, Farming, Fishing, Enchanting...).
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Level hiện tại (0–59)</label>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={59}
                value={skillInputs.start}
                onChange={(e) => updateSkillField('start', e.target.value, 0, 59, setSkillStartLv)}
                onBlur={() => commitSkillField('start', 0, 59, setSkillStartLv)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Level mục tiêu (1–60)</label>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={60}
                value={skillInputs.target}
                onChange={(e) => updateSkillField('target', e.target.value, 1, 60, setSkillTargetLv)}
                onBlur={() => commitSkillField('target', 1, 60, setSkillTargetLv)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Tốc độ cày (XP / giờ)</label>
              <input
                type="number"
                inputMode="numeric"
                min={1000}
                step={50000}
                value={skillInputs.xpPerHour}
                onChange={(e) => updateSkillField('xpPerHour', e.target.value, 1000, null, setXpPerHour)}
                onBlur={() => commitSkillField('xpPerHour', 1000, null, setXpPerHour)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
              />
            </div>
          </div>

          {skillTargetLv <= skillStartLv && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>Level mục tiêu cần lớn hơn Level hiện tại để tính chính xác lượng XP còn thiếu.</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Tổng Skill XP còn thiếu</div>
              <div className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white">
                {xpNeeded.toLocaleString('en-US')} XP
              </div>
            </div>
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 dark:border-sky-400/25 dark:bg-sky-500/10">
              <div className="text-xs text-sky-700 dark:text-sky-200">Thời gian dự kiến cần cày</div>
              <div className="mt-1 font-mono text-2xl font-bold text-sky-700 dark:text-sky-300">
                {hoursNeeded.toFixed(1)} giờ
              </div>
            </div>
          </div>
        </LiquidGlassCard>
      )}
      {subTab === 'fishing' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <LiquidGlassCard className="p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
                <span>Fishing Speed</span>
                {fishingStats.fsOverflow > 0 && (
                  <LiquidGlassBadge label={`Dư +${fishingStats.fsOverflow}`} tone="EPIC" />
                )}
              </div>
              <div className="font-mono text-2xl font-bold text-sky-700 dark:text-sky-300">
                {fishingStats.effectiveFs} <span className="text-sm font-normal text-slate-500 dark:text-zinc-400">/ {fishingStats.fsCap}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-sky-500 transition-all"
                  style={{ width: `${Math.min(100, (fishingStats.effectiveFs / fishingStats.fsCap) * 100)}%` }}
                />
              </div>
            </LiquidGlassCard>

            <LiquidGlassCard className="p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
                <span>Sea Creature Chance</span>
                {fishingStats.sccOverflow > 0 && (
                  <LiquidGlassBadge label={`Dư +${fishingStats.sccOverflow}%`} tone="LEGENDARY" />
                )}
              </div>
              <div className="font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                {fishingStats.effectiveScc}% <span className="text-sm font-normal text-slate-500 dark:text-zinc-400">/ 100%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${Math.min(100, fishingStats.effectiveScc)}%` }}
                />
              </div>
            </LiquidGlassCard>

            <LiquidGlassCard className="p-4 space-y-1">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Double Hook Chance (ước tính)</div>
              <div className="font-mono text-2xl font-bold text-amber-600 dark:text-amber-300">
                {fishingStats.doubleHookChance}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-400">Cộng từ cần, giáp, Rod Parts &amp; mồi</div>
            </LiquidGlassCard>

            <LiquidGlassCard className="p-4 space-y-1">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Fishing Wisdom (ước tính)</div>
              <div className="font-mono text-2xl font-bold text-violet-700 dark:text-violet-300">
                +{fishingStats.fishingWisdom}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                {fishingCfg.marinaActive ? 'Đã cộng +50 từ Marina' : 'Chưa tính Expertise / Chumcap'}
              </div>
            </LiquidGlassCard>
          </div>

          <LiquidGlassCard className="p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Cấu Hình Tối Ưu Fishing Speed &amp; SCC
              </h2>
              <span className="text-xs text-slate-500 dark:text-zinc-400">
                Thứ tự ưu tiên: 100% SCC → Cap FS ({fishingCfg.env === 'lava' ? '350 Lava' : '300 Nước'}) → Double Hook / Wisdom
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Môi trường câu</label>
                <CustomSelect
                  className="mt-1.5"
                  value={fishingCfg.env}
                  options={[
                    { value: 'water', label: 'Nước thường / Backwater Bayou (Cap 300 FS)' },
                    { value: 'lava', label: 'Lava — Crimson Isle (Cap 350 FS)' },
                  ]}
                  onChange={(v) => setFishingCfg((c) => ({ ...c, env: v as FishingEnv }))}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Cần câu (Rod)</label>
                <CustomSelect
                  className="mt-1.5"
                  value={fishingCfg.rodId}
                  options={FISHING_RODS.map((r) => ({ value: r.id, label: r.name }))}
                  onChange={(v) => setFishingCfg((c) => ({ ...c, rodId: String(v) }))}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Reforge cần câu</label>
                <CustomSelect
                  className="mt-1.5"
                  value={fishingCfg.rodReforgeId}
                  options={ROD_REFORGES.map((r) => ({ value: r.id, label: r.name }))}
                  onChange={(v) => setFishingCfg((c) => ({ ...c, rodReforgeId: String(v) }))}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Rod Parts (NPC Roddy — Bayou)</label>
                <CustomSelect
                  className="mt-1.5"
                  value={fishingCfg.partPresetId}
                  options={ROD_PART_PRESETS.map((p) => ({ value: p.id, label: p.name }))}
                  onChange={(v) => setFishingCfg((c) => ({ ...c, partPresetId: String(v) }))}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Bộ giáp (Armor)</label>
                <CustomSelect
                  className="mt-1.5"
                  value={fishingCfg.armorId}
                  options={FISHING_ARMORS.map((a) => ({ value: a.id, label: a.name }))}
                  onChange={(v) => setFishingCfg((c) => ({ ...c, armorId: String(v) }))}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Reforge giáp</label>
                <CustomSelect
                  className="mt-1.5"
                  value={fishingCfg.armorReforgeId}
                  options={ARMOR_REFORGES.map((r) => ({ value: r.id, label: r.name }))}
                  onChange={(v) => setFishingCfg((c) => ({ ...c, armorReforgeId: String(v) }))}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Equipment (4 món)</label>
                <CustomSelect
                  className="mt-1.5"
                  value={fishingCfg.equipmentId}
                  options={FISHING_EQUIPMENTS.map((e) => ({ value: e.id, label: e.name }))}
                  onChange={(v) => setFishingCfg((c) => ({ ...c, equipmentId: String(v) }))}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Pet chính</label>
                <CustomSelect
                  className="mt-1.5"
                  value={fishingCfg.petId}
                  options={FISHING_PETS.map((p) => ({ value: p.id, label: p.name }))}
                  onChange={(v) => setFishingCfg((c) => ({ ...c, petId: String(v) }))}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Mồi câu (Bait)</label>
                <CustomSelect
                  className="mt-1.5"
                  value={fishingCfg.baitId}
                  options={FISHING_BAITS.map((b) => ({ value: b.id, label: b.name }))}
                  onChange={(v) => setFishingCfg((c) => ({ ...c, baitId: String(v) }))}
                />
              </div>
            </div>

            {fishingCfg.petId === 'dolphin' && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs text-sky-900 dark:border-sky-400/25 dark:bg-sky-500/10 dark:text-sky-100">
                <span className="font-semibold">Số người chơi gần bạn (Dolphin, 0–5):</span>
                <input
                  type="range"
                  min={0}
                  max={5}
                  value={fishingCfg.nearbyPlayers}
                  onChange={(e) => setFishingCfg((c) => ({ ...c, nearbyPlayers: Number(e.target.value) }))}
                  className="w-36 accent-sky-600"
                />
                <span className="font-mono font-bold">
                  {fishingCfg.nearbyPlayers} người (+{fishingCfg.nearbyPlayers * 5}% FS)
                </span>
              </div>
            )}

            {fishingCfg.petId === 'ammonite' && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-100">
                <span className="font-semibold">Tổng Mining + Fishing Level (Ammonite):</span>
                <input
                  type="range"
                  min={10}
                  max={110}
                  value={fishingCfg.ammoniteCombinedLv}
                  onChange={(e) => setFishingCfg((c) => ({ ...c, ammoniteCombinedLv: Number(e.target.value) }))}
                  className="w-40 accent-amber-600"
                />
                <span className="font-mono font-bold">
                  Lv.{fishingCfg.ammoniteCombinedLv} (+{Math.round(fishingCfg.ammoniteCombinedLv * 0.5)} FS / +{Math.round(fishingCfg.ammoniteCombinedLv * 0.14)}% SCC)
                </span>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {[
                { key: 'inHotspot' as const, label: 'Đang câu trong vòng Hotspot (Bayou)' },
                { key: 'marinaActive' as const, label: 'Sự kiện Marina (+15 SCC, +50 Wisdom)' },
                { key: 'buffsActive' as const, label: 'God Pot + Cookie + Mixin + Cake' },
                { key: 'washedUpSouvenir' as const, label: 'Pet Item: Washed-up Souvenir (+5 SCC)' },
              ].map((t) => {
                const active = fishingCfg[t.key];
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setFishingCfg((c) => ({ ...c, [t.key]: !c[t.key] }))}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-sky-500 bg-sky-600 text-white dark:border-sky-400/60 dark:bg-sky-500/25 dark:text-sky-100'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300'
                    }`}
                  >
                    {active ? '✓ ' : ''}{t.label}
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-1.5 dark:border-emerald-400/25 dark:bg-emerald-500/10">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-200">
                Gợi ý tối ưu tự động
              </div>
              <ul className="list-disc space-y-1 pl-4 text-xs text-emerald-900 dark:text-emerald-100">
                {fishingStats.recommendations.map((rec, i) => (
                  <li key={i}>
                    <WikiLinkedText text={rec} onOpenWiki={onOpenWiki} />
                  </li>
                ))}
              </ul>
            </div>
          </LiquidGlassCard>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <LiquidGlassCard className="p-4 space-y-2">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Backwater Bayou &amp; Hotspots
              </h3>
              <ul className="list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-zinc-300">
                <li>Ném phao <strong>trúng vòng gợn sóng Hotspot</strong> mới nhận buff FS / SCC / Double Hook.</li>
                <li>Gặp <strong>NPC Roddy</strong> gắn <em>Hotspot Hook + Hotspot Sinker + Speedy/Titan Line</em>.</li>
                <li>Đứng bờ cao / hồ sâu để kéo Sea Creature gọn, dọn nhanh bằng AOE (Fire Veil Wand / Hyperion).</li>
              </ul>
              <button
                type="button"
                onClick={() => onOpenWiki({ title: 'Backwater Bayou' })}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
              >
                <span>Mở Wiki Backwater Bayou</span>
                <ExternalLink className="h-3 w-3" />
              </button>
            </LiquidGlassCard>

            <LiquidGlassCard className="p-4 space-y-2">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Sự Kiện Marina (Fishing Festival)
              </h3>
              <ul className="list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-zinc-300">
                <li>Marina cộng sẵn <strong>+15 SCC</strong> và <strong>+50 Fishing Wisdom</strong>.</li>
                <li>Tránh dư trên 100% SCC: đổi từ <em>Spiked Bait → Shark Bait / Fish Bait</em>.</li>
                <li>
                  Mặc <strong>Shark Scale / Magma Lord</strong> kèm{' '}
                  <WikiLinkedText text="Bobbin' Time" onOpenWiki={onOpenWiki} /> ở lobby đông.
                </li>
              </ul>
              <button
                type="button"
                onClick={() => onOpenWiki({ title: 'Fishing Festival' })}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
              >
                <span>Mở Wiki Fishing Festival</span>
                <ExternalLink className="h-3 w-3" />
              </button>
            </LiquidGlassCard>

            <LiquidGlassCard className="p-4 space-y-2">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Combo Autopet Rules &amp; Pet Meta
              </h3>
              <ul className="list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-zinc-300">
                <li><strong>On Cast Rod</strong> → <em>Flying Fish</em> (thuần FS), <em>Ammonite</em> (SCC + FS) hoặc <em>Dolphin</em> (đông người).</li>
                <li><strong>On Enter Combat</strong> → <em>Squid</em> (+30% Wisdom) hoặc <em>Megalodon</em> (Shark Festival).</li>
                <li>Phụ kiện nên có: Fish Affinity Talisman, Chumming Talisman, Agarimoo Artifact.</li>
              </ul>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenWiki({ title: 'Flying Fish Pet' })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
                >
                  <span>Flying Fish</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWiki({ title: 'Ammonite Pet' })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
                >
                  <span>Ammonite</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWiki({ title: 'Dolphin Pet' })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
                >
                  <span>Dolphin</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              </div>
            </LiquidGlassCard>
          </div>
        </div>
      )}
    </div>
  );
}
