import type { BazaarProduct, ElectionData, LiveItemMeta } from './hypixelApi.ts';
import {
  formatBazaarDisplayName,
  isActiveBazaarProduct,
  type BazaarFlipCandidate,
} from './bazaarFlip.ts';
import {
  checkBazaarItemEligibility,
  checkCraftCollectionEligibility,
  type CraftCollectionCheck,
  type CraftCollectionRequirement,
  type PlayerLevels,
} from './itemRequirements.ts';
import {
  analyzeOrderBookMicrostructure,
  forecastPriceHolt,
  getPosteriorReliability,
  loadBazaarSnapshots,
  recordBazaarSnapshot,
  saveBazaarSnapshots,
  summarizeFlipBrain,
  type BazaarSnapshotEntry,
  type FlipBrainSummary,
  type FlipLearningState,
  type PendingFlipHypothesis,
} from './aiSelfLearning.ts';
import type { SyncedPlayerProfile } from './playerApi.ts';

export { loadBazaarSnapshots, recordBazaarSnapshot, saveBazaarSnapshots };
export type { BazaarSnapshotEntry };

export type FlipRiskProfile = 'safe' | 'balanced' | 'aggressive';
export type AiSignal = 'STRONG_BUY' | 'BUY' | 'WATCH' | 'AVOID';
export type FlipStrategy = 'all' | 'order' | 'craft' | 'npc-safe';
export type StrategyType = 'ORDER_FLIP' | 'CRAFT_FLIP' | 'NPC_FLOOR';
export type UndercutRisk = 'LOW' | 'MEDIUM' | 'HIGH';

export interface ItemMomentum {
  buyDeltaPct: number;
  sellDeltaPct: number;
  spreadTrend: 'EXPANDING' | 'STABLE' | 'COMPRESSING';
  trendTag: 'UPTREND' | 'DOWNTREND' | 'SIDEWAYS' | 'NEW';
  sampleCount: number;
}

export interface CraftFlipRecipeInfo {
  inputId: string;
  inputName: string;
  inputQty: number;
  inputUnitPrice: number;
  instantCraftProfit: number;
  label: string;
  collectionReq: CraftCollectionRequirement | null;
  collectionCheck: CraftCollectionCheck;
  isChainCraft?: boolean;
}

export interface AiFlipOptions {
  budget: number;
  taxRate: number;
  riskProfile: FlipRiskProfile;
  maxSlots?: number;
  minWeeklyVolume?: number;
  election?: ElectionData | null;
  searchQuery?: string;
  onlyEligible?: boolean;
  playerLevels?: PlayerLevels;
  strategy?: FlipStrategy;
  snapshotHistory?: BazaarSnapshotEntry[];
  learningState?: FlipLearningState;
}

export interface AiFlipCandidate extends BazaarFlipCandidate {
  aiScore: number;
  signal: AiSignal;
  confidencePct: number;
  demandRatio: number;
  estBuyFillMin: number;
  estSellFillMin: number;
  stabilityScore: number;
  mayorCatalyst: string | null;
  reasons: string[];
  warnings: string[];
  strategyType: StrategyType;
  itemFamily: string;
  undercutRisk: UndercutRisk;
  npcSellPrice: number | null;
  npcFloorProtected: boolean;
  maxDownsidePct: number | null;
  momentum: ItemMomentum;
  orderBookImbalance: number;
  spoofTrapDetected: boolean;
  forecastSell15m: number;
  forecastRoi15mPct: number;
  volatilityPct: number;
  winProbabilityPct: number;
  learnedScoreDelta: number;
  ensembleVotes: number;
  ensembleBadges: string[];
  scoreBreakdown: {
    profit: number;
    liquidity: number;
    stability: number;
    speed: number;
    safety: number;
  };
  craftRecipe?: CraftFlipRecipeInfo;
}

export interface AiFlipAllocation {
  item: AiFlipCandidate;
  allocatedCoins: number;
  qty: number;
  expectedProfit: number;
  expectedHourly: number;
  sharePct: number;
}

export interface AiFlipPlan {
  allocations: AiFlipAllocation[];
  rankings: AiFlipCandidate[];
  totalAllocated: number;
  totalExpectedProfit: number;
  totalExpectedHourly: number;
  avgAiScore: number;
  activeMayor: string | null;
  activeMinister: string | null;
  filteredByLevelCount: number;
  filteredByCollectionCount: number;
  diversificationScore: number;
  marketRegime: {
    code: 'BULLISH' | 'BALANCED' | 'VOLATILE';
    label: string;
    summary: string;
  };
  trackedSnapshots: number;
  craftOpportunitiesCount: number;
  npcSafeCount: number;
  brainSummary: FlipBrainSummary;
  pendingHypotheses: PendingFlipHypothesis[];
  projections: {
    oneCycle: number;
    oneHour: number;
    threeHours: number;
    dailyConservative: number;
  };
}

function computeEnsembleVoting(params: {
  forecastRoi15mPct: number;
  roiPct: number;
  slopePctPerMin: number;
  valueOk: boolean;
  spoofTrapDetected: boolean;
  obi: number;
  posteriorWinProb: number;
}): { votes: number; badges: string[]; scoreDelta: number; winProbDelta: number } {
  let votes = 0;
  const badges: string[] = [];

  if (params.forecastRoi15mPct >= Math.max(1.2, params.roiPct * 0.65) && params.slopePctPerMin >= -0.05) {
    votes++;
    badges.push('Holt ↗');
  }
  if (params.valueOk) {
    votes++;
    badges.push('Giá trị thực');
  }
  if (!params.spoofTrapDetected && params.obi >= -0.05 && params.posteriorWinProb >= 0.54) {
    votes++;
    badges.push('L2+Bayes');
  }

  let scoreDelta = 0;
  let winProbDelta = 0;
  if (votes === 3) {
    scoreDelta = 7;
    winProbDelta = 5;
  } else if (votes === 2) {
    scoreDelta = 3;
    winProbDelta = 2;
  } else if (votes === 0) {
    scoreDelta = -9;
    winProbDelta = -6;
  }
  return { votes, badges, scoreDelta, winProbDelta };
}

export interface AutopilotConfig {
  budget: number;
  maxSlots: number;
  riskProfile: FlipRiskProfile;
  strategy: FlipStrategy;
  rationale: string;
}

export function computeAutopilotConfig(
  bazaar: Record<string, BazaarProduct>,
  syncedProfile: SyncedPlayerProfile | null | undefined,
  election?: ElectionData | null,
  learningState?: FlipLearningState
): AutopilotConfig {
  const totalLiquid = syncedProfile ? Math.max(0, syncedProfile.purse + syncedProfile.bankBalance) : 0;
  const rawBudget = totalLiquid > 0 ? Math.floor(totalLiquid * 0.85) : 10_000_000;
  const budget = Math.max(50_000, Math.round(rawBudget / 10_000) * 10_000);

  const maxSlots =
    budget >= 200_000_000
      ? 5
      : budget >= 50_000_000
      ? 4
      : budget >= 5_000_000
      ? 3
      : budget >= 1_000_000
      ? 2
      : 1;

  const sample = Object.values(bazaar)
    .filter((p) => p.buyMovingWeek > 50_000 && p.topBuyOrder > 0 && p.topSellOffer > 0)
    .slice(0, 60);
  const manipCount = sample.filter((p) => p.buyOrders < 3 || p.sellOrders < 3).length;
  const isVolatile = sample.length >= 10 && manipCount / sample.length >= 0.22;

  const brain = summarizeFlipBrain(learningState);
  let riskProfile: FlipRiskProfile = 'balanced';
  if (isVolatile || budget < 1_000_000) riskProfile = 'safe';
  else if (brain.totalSamplesLearned >= 10 && brain.winRatePct >= 62 && budget >= 25_000_000) {
    riskProfile = 'aggressive';
  }

  let strategy: FlipStrategy = 'all';
  if (budget < 500_000) strategy = 'npc-safe';
  else if (isVolatile && budget < 10_000_000) strategy = 'npc-safe';

  const mayorNote = election?.mayorName ? ` • Mayor ${election.mayorName}` : '';
  const rationale = syncedProfile
    ? `Tự lấy 85% Purse+Bank (${Math.round(budget).toLocaleString('en-US')}c), ${maxSlots} slot, chế độ ${
        riskProfile === 'safe' ? 'An toàn' : riskProfile === 'aggressive' ? 'Tấn công' : 'Cân bằng'
      }${isVolatile ? ' (thị trường biến động)' : ''}${mayorNote}.`
    : `Chưa sync IGN → dùng vốn mẫu 10M, ${maxSlots} slot, chế độ ${
        riskProfile === 'safe' ? 'An toàn' : 'Cân bằng'
      }${mayorNote}.`;

  return { budget, maxSlots, riskProfile, strategy, rationale };
}

const CHAIN_CRAFT_RULES: Array<{
  inputId: string;
  outputId: string;
  qty: number;
  label: string;
  collection: CraftCollectionRequirement;
}> = [
  { inputId: 'DIAMOND', outputId: 'ENCHANTED_DIAMOND_BLOCK', qty: 25600, label: 'Diamond → E.Diamond → Block', collection: { collectionId: 'DIAMOND', collectionName: 'Diamond', requiredTier: 8, requiredAmount: 25000 } },
  { inputId: 'GOLD_INGOT', outputId: 'ENCHANTED_GOLD_BLOCK', qty: 25600, label: 'Gold → E.Gold → Block', collection: { collectionId: 'GOLD_INGOT', collectionName: 'Gold Ingot', requiredTier: 8, requiredAmount: 25000 } },
  { inputId: 'IRON_INGOT', outputId: 'ENCHANTED_IRON_BLOCK', qty: 25600, label: 'Iron → E.Iron → Block', collection: { collectionId: 'IRON_INGOT', collectionName: 'Iron Ingot', requiredTier: 7, requiredAmount: 10000 } },
  { inputId: 'COAL', outputId: 'ENCHANTED_COAL_BLOCK', qty: 25600, label: 'Coal → E.Coal → Block', collection: { collectionId: 'COAL', collectionName: 'Coal', requiredTier: 7, requiredAmount: 10000 } },
  { inputId: 'REDSTONE', outputId: 'ENCHANTED_REDSTONE_BLOCK', qty: 25600, label: 'Redstone → E.Redstone → Block', collection: { collectionId: 'REDSTONE', collectionName: 'Redstone', requiredTier: 8, requiredAmount: 25000 } },
  { inputId: 'INK_SACK:4', outputId: 'ENCHANTED_LAPIS_LAZULI_BLOCK', qty: 25600, label: 'Lapis → E.Lapis → Block', collection: { collectionId: 'INK_SACK:4', collectionName: 'Lapis Lazuli', requiredTier: 7, requiredAmount: 10000 } },
  { inputId: 'EMERALD', outputId: 'ENCHANTED_EMERALD_BLOCK', qty: 25600, label: 'Emerald → E.Emerald → Block', collection: { collectionId: 'EMERALD', collectionName: 'Emerald', requiredTier: 8, requiredAmount: 25000 } },
  { inputId: 'QUARTZ', outputId: 'ENCHANTED_QUARTZ_BLOCK', qty: 25600, label: 'Quartz → E.Quartz → Block', collection: { collectionId: 'QUARTZ', collectionName: 'Nether Quartz', requiredTier: 6, requiredAmount: 10000 } },
  { inputId: 'SLIME_BALL', outputId: 'ENCHANTED_SLIME_BLOCK', qty: 25600, label: 'Slime → E.Slime → Block', collection: { collectionId: 'SLIME_BALL', collectionName: 'Slimeball', requiredTier: 8, requiredAmount: 25000 } },
  { inputId: 'SUGAR_CANE', outputId: 'ENCHANTED_SUGAR_CANE', qty: 25600, label: 'Sugar Cane → E.Sugar → E.Cane', collection: { collectionId: 'SUGAR_CANE', collectionName: 'Sugar Cane', requiredTier: 8, requiredAmount: 25000 } },
  { inputId: 'POTATO_ITEM', outputId: 'ENCHANTED_BAKED_POTATO', qty: 25600, label: 'Potato → E.Potato → Baked', collection: { collectionId: 'POTATO_ITEM', collectionName: 'Potato', requiredTier: 7, requiredAmount: 15000 } },
  { inputId: 'MELON', outputId: 'ENCHANTED_MELON_BLOCK', qty: 25600, label: 'Melon → E.Melon → Block', collection: { collectionId: 'MELON', collectionName: 'Melon', requiredTier: 6, requiredAmount: 25000 } },
  { inputId: 'PUMPKIN', outputId: 'POLISHED_PUMPKIN', qty: 25600, label: 'Pumpkin → E.Pumpkin → Polished', collection: { collectionId: 'PUMPKIN', collectionName: 'Pumpkin', requiredTier: 10, requiredAmount: 100000 } },
  { inputId: 'NETHER_STALK', outputId: 'MUTANT_NETHER_STALK', qty: 25600, label: 'Nether Wart → E.Wart → Mutant', collection: { collectionId: 'NETHER_STALK', collectionName: 'Nether Wart', requiredTier: 12, requiredAmount: 250000 } },
  { inputId: 'CACTUS', outputId: 'ENCHANTED_CACTUS', qty: 25600, label: 'Cactus → E.Green → E.Cactus', collection: { collectionId: 'CACTUS', collectionName: 'Cactus', requiredTier: 8, requiredAmount: 25000 } },
  { inputId: 'BONE', outputId: 'ENCHANTED_BONE_BLOCK', qty: 25600, label: 'Bone → E.Bone → Block', collection: { collectionId: 'BONE', collectionName: 'Bone', requiredTier: 10, requiredAmount: 100000 } },
  { inputId: 'ROUGH_RUBY_GEM', outputId: 'FINE_RUBY_GEM', qty: 6400, label: 'Rough → Flawed → Fine Ruby', collection: { collectionId: 'GEMSTONE_COLLECTION', collectionName: 'Gemstone', requiredTier: 5, requiredAmount: 5000 } },
  { inputId: 'ROUGH_AMBER_GEM', outputId: 'FINE_AMBER_GEM', qty: 6400, label: 'Rough → Flawed → Fine Amber', collection: { collectionId: 'GEMSTONE_COLLECTION', collectionName: 'Gemstone', requiredTier: 5, requiredAmount: 5000 } },
  { inputId: 'ROUGH_AMETHYST_GEM', outputId: 'FINE_AMETHYST_GEM', qty: 6400, label: 'Rough → Flawed → Fine Amethyst', collection: { collectionId: 'GEMSTONE_COLLECTION', collectionName: 'Gemstone', requiredTier: 5, requiredAmount: 5000 } },
  { inputId: 'ROUGH_JADE_GEM', outputId: 'FINE_JADE_GEM', qty: 6400, label: 'Rough → Flawed → Fine Jade', collection: { collectionId: 'GEMSTONE_COLLECTION', collectionName: 'Gemstone', requiredTier: 5, requiredAmount: 5000 } },
  { inputId: 'ROUGH_SAPPHIRE_GEM', outputId: 'FINE_SAPPHIRE_GEM', qty: 6400, label: 'Rough → Flawed → Fine Sapphire', collection: { collectionId: 'GEMSTONE_COLLECTION', collectionName: 'Gemstone', requiredTier: 5, requiredAmount: 5000 } },
  { inputId: 'ROUGH_TOPAZ_GEM', outputId: 'FINE_TOPAZ_GEM', qty: 6400, label: 'Rough → Flawed → Fine Topaz', collection: { collectionId: 'GEMSTONE_COLLECTION', collectionName: 'Gemstone', requiredTier: 5, requiredAmount: 5000 } },
  { inputId: 'ROUGH_JASPER_GEM', outputId: 'FINE_JASPER_GEM', qty: 6400, label: 'Rough → Flawed → Fine Jasper', collection: { collectionId: 'GEMSTONE_COLLECTION', collectionName: 'Gemstone', requiredTier: 5, requiredAmount: 5000 } },
];

export function computeItemMomentum(
  id: string,
  product: BazaarProduct,
  history?: BazaarSnapshotEntry[]
): ItemMomentum {
  if (!history || history.length < 2) {
    return {
      buyDeltaPct: 0,
      sellDeltaPct: 0,
      spreadTrend: 'STABLE',
      trendTag: 'NEW',
      sampleCount: history ? history.length : 0,
    };
  }

  const matching = history
    .map((snap) => snap.items[id])
    .filter((entry): entry is [number, number, number, number] => Boolean(entry && entry[0] > 0 && entry[1] > 0));

  if (matching.length < 2) {
    return {
      buyDeltaPct: 0,
      sellDeltaPct: 0,
      spreadTrend: 'STABLE',
      trendTag: 'NEW',
      sampleCount: matching.length,
    };
  }

  const oldest = matching[0];
  const latestBuy = product.topBuyOrder > 0 ? product.topBuyOrder : matching[matching.length - 1][0];
  const latestSell = product.topSellOffer > 0 ? product.topSellOffer : matching[matching.length - 1][1];

  const buyDeltaPct = ((latestBuy - oldest[0]) / oldest[0]) * 100;
  const sellDeltaPct = ((latestSell - oldest[1]) / oldest[1]) * 100;

  const oldSpreadPct = ((oldest[1] - oldest[0]) / oldest[0]) * 100;
  const newSpreadPct = ((latestSell - latestBuy) / latestBuy) * 100;
  const spreadDiff = newSpreadPct - oldSpreadPct;

  let spreadTrend: ItemMomentum['spreadTrend'] = 'STABLE';
  if (spreadDiff >= 0.8) spreadTrend = 'EXPANDING';
  else if (spreadDiff <= -0.8) spreadTrend = 'COMPRESSING';

  let trendTag: ItemMomentum['trendTag'] = 'SIDEWAYS';
  if (sellDeltaPct >= 1.5) trendTag = 'UPTREND';
  else if (sellDeltaPct <= -2.5) trendTag = 'DOWNTREND';

  return {
    buyDeltaPct: Math.round(buyDeltaPct * 100) / 100,
    sellDeltaPct: Math.round(sellDeltaPct * 100) / 100,
    spreadTrend,
    trendTag,
    sampleCount: matching.length,
  };
}

const MAYOR_KEYWORDS: Record<string, { label: string; patterns: string[] }> = {
  Marina: {
    label: 'Marina: nhu cầu đồ câu/Shark tăng mạnh',
    patterns: ['SHARK', 'FISH', 'SPONGE', 'PRISMARINE', 'LILY', 'INK', 'BAIT', 'MAGMA_FISH', 'TROPHY'],
  },
  Cole: {
    label: 'Cole: Mining Fiesta thúc đẩy quặng & đá quý',
    patterns: ['MITHRIL', 'TITANIUM', 'GEMSTONE', 'TOPAZ', 'JADE', 'SAPPHIRE', 'RUBY', 'AMBER', 'AMETHYST', 'JASPER', 'DIAMOND', 'GOLD', 'GLACITE', 'UMBER', 'TUNGSTEN'],
  },
  Finnegan: {
    label: 'Finnegan: mùa Farming tăng nhu cầu nông sản',
    patterns: ['WHEAT', 'CARROT', 'POTATO', 'SUGAR_CANE', 'NETHER_STALK', 'MELON', 'PUMPKIN', 'COCOA', 'MUSHROOM', 'CACTUS', 'COMPOST', 'CROPIE', 'SQUASH', 'FERMENTO'],
  },
  Aatrox: {
    label: 'Aatrox: mùa Slayer kéo mạnh giá vật liệu boss',
    patterns: ['ROTTEN_FLESH', 'REVENANT', 'STRING', 'TARANTULA', 'WOLF', 'GOLD_TOOTH', 'NULL_', 'DERELICT', 'BLAZE', 'ESSENCE_UNDEAD', 'ESSENCE_SPIDER'],
  },
  Paul: {
    label: 'Paul: Dungeon chạy dày đặc, tăng nhu cầu Essence & đồ run',
    patterns: ['ESSENCE_', 'RECOMBOBULATOR', 'KISMET', 'SPIRIT_LEAP', 'SUPERBOOM', 'STOCK_OF_STONKS', 'FUMING', 'HOT_POTATO'],
  },
  Derpy: {
    label: 'Derpy: +50% Skill XP (đóng AH, tăng mạnh giao dịch nguyên liệu BZ)',
    patterns: ['SUGAR_CANE', 'BLAZE_ROD', 'GLOWSTONE', 'REDSTONE', 'LAPIS', 'ENCHANTED_BOOK', 'EXP_BOTTLE', 'GRAND_EXP', 'TITANIC_EXP', 'SNOW', 'MELON', 'CLAY'],
  },
  Diana: {
    label: 'Diana: Mythological Event tăng mạnh đồ cổ & nguyên liệu',
    patterns: ['GRIFFIN', 'ANCIENT_CLAW', 'ENCHANTED_GOLD', 'ENCHANTED_FEATHER', 'DAEDALUS', 'MYTHOS'],
  },
};

interface CraftRule {
  inputId: string;
  outputId: string;
  qty: number;
  label: string;
  collection?: CraftCollectionRequirement;
}

const GEMSTONE_TYPES = [
  'RUBY',
  'AMBER',
  'SAPPHIRE',
  'JADE',
  'AMETHYST',
  'TOPAZ',
  'JASPER',
  'OPAL',
  'ONYX',
  'AQUAMARINE',
  'CITRINE',
  'PERIDOT',
];

const GEMSTONE_FLAWED_COLLECTION: CraftCollectionRequirement = {
  collectionId: 'GEMSTONE_COLLECTION',
  collectionName: 'Gemstone',
  requiredTier: 2,
  requiredAmount: 250,
};

const GEMSTONE_FINE_COLLECTION: CraftCollectionRequirement = {
  collectionId: 'GEMSTONE_COLLECTION',
  collectionName: 'Gemstone',
  requiredTier: 5,
  requiredAmount: 5000,
};

export const CRAFT_FLIP_RULES: CraftRule[] = [
  // Raw -> Enchanted
  { inputId: 'COBBLESTONE', outputId: 'ENCHANTED_COBBLESTONE', qty: 160, label: 'Nén 160x', collection: { collectionId: 'COBBLESTONE', collectionName: 'Cobblestone', requiredTier: 3, requiredAmount: 250 } },
  { inputId: 'COAL', outputId: 'ENCHANTED_COAL', qty: 160, label: 'Nén 160x', collection: { collectionId: 'COAL', collectionName: 'Coal', requiredTier: 3, requiredAmount: 250 } },
  { inputId: 'IRON_INGOT', outputId: 'ENCHANTED_IRON', qty: 160, label: 'Nén 160x', collection: { collectionId: 'IRON_INGOT', collectionName: 'Iron Ingot', requiredTier: 3, requiredAmount: 250 } },
  { inputId: 'GOLD_INGOT', outputId: 'ENCHANTED_GOLD', qty: 160, label: 'Nén 160x', collection: { collectionId: 'GOLD_INGOT', collectionName: 'Gold Ingot', requiredTier: 3, requiredAmount: 250 } },
  { inputId: 'DIAMOND', outputId: 'ENCHANTED_DIAMOND', qty: 160, label: 'Nén 160x', collection: { collectionId: 'DIAMOND', collectionName: 'Diamond', requiredTier: 3, requiredAmount: 250 } },
  { inputId: 'REDSTONE', outputId: 'ENCHANTED_REDSTONE', qty: 160, label: 'Nén 160x', collection: { collectionId: 'REDSTONE', collectionName: 'Redstone', requiredTier: 2, requiredAmount: 250 } },
  { inputId: 'INK_SACK:4', outputId: 'ENCHANTED_LAPIS_LAZULI', qty: 160, label: 'Nén 160x', collection: { collectionId: 'INK_SACK:4', collectionName: 'Lapis Lazuli', requiredTier: 2, requiredAmount: 500 } },
  { inputId: 'SLIME_BALL', outputId: 'ENCHANTED_SLIME_BALL', qty: 160, label: 'Nén 160x', collection: { collectionId: 'SLIME_BALL', collectionName: 'Slimeball', requiredTier: 5, requiredAmount: 2500 } },
  { inputId: 'STRING', outputId: 'ENCHANTED_STRING', qty: 192, label: 'Nén 192x', collection: { collectionId: 'STRING', collectionName: 'String', requiredTier: 4, requiredAmount: 1000 } },
  { inputId: 'ROTTEN_FLESH', outputId: 'ENCHANTED_ROTTEN_FLESH', qty: 160, label: 'Nén 160x', collection: { collectionId: 'ROTTEN_FLESH', collectionName: 'Rotten Flesh', requiredTier: 4, requiredAmount: 1000 } },
  { inputId: 'SUGAR_CANE', outputId: 'ENCHANTED_SUGAR', qty: 160, label: 'Nén 160x', collection: { collectionId: 'SUGAR_CANE', collectionName: 'Sugar Cane', requiredTier: 3, requiredAmount: 500 } },
  { inputId: 'MITHRIL_ORE', outputId: 'ENCHANTED_MITHRIL', qty: 160, label: 'Nén 160x', collection: { collectionId: 'MITHRIL_ORE', collectionName: 'Mithril', requiredTier: 2, requiredAmount: 250 } },
  { inputId: 'CLAY_BALL', outputId: 'ENCHANTED_CLAY_BALL', qty: 160, label: 'Nén 160x', collection: { collectionId: 'CLAY_BALL', collectionName: 'Clay Ball', requiredTier: 3, requiredAmount: 250 } },
  { inputId: 'POTATO_ITEM', outputId: 'ENCHANTED_POTATO', qty: 160, label: 'Nén 160x', collection: { collectionId: 'POTATO_ITEM', collectionName: 'Potato', requiredTier: 4, requiredAmount: 1750 } },
  { inputId: 'CARROT_ITEM', outputId: 'ENCHANTED_CARROT', qty: 160, label: 'Nén 160x', collection: { collectionId: 'CARROT_ITEM', collectionName: 'Carrot', requiredTier: 4, requiredAmount: 1750 } },
  { inputId: 'NETHER_STALK', outputId: 'ENCHANTED_NETHER_STALK', qty: 160, label: 'Nén 160x', collection: { collectionId: 'NETHER_STALK', collectionName: 'Nether Wart', requiredTier: 4, requiredAmount: 1000 } },
  { inputId: 'CACTUS', outputId: 'ENCHANTED_CACTUS_GREEN', qty: 160, label: 'Nén 160x', collection: { collectionId: 'CACTUS', collectionName: 'Cactus', requiredTier: 4, requiredAmount: 1000 } },
  { inputId: 'PUMPKIN', outputId: 'ENCHANTED_PUMPKIN', qty: 160, label: 'Nén 160x', collection: { collectionId: 'PUMPKIN', collectionName: 'Pumpkin', requiredTier: 4, requiredAmount: 1000 } },
  { inputId: 'MELON', outputId: 'ENCHANTED_MELON', qty: 160, label: 'Nén 160x', collection: { collectionId: 'MELON', collectionName: 'Melon Slice', requiredTier: 4, requiredAmount: 5000 } },
  { inputId: 'MUTTON', outputId: 'ENCHANTED_MUTTON', qty: 160, label: 'Nén 160x', collection: { collectionId: 'MUTTON', collectionName: 'Raw Mutton', requiredTier: 5, requiredAmount: 2500 } },
  { inputId: 'RABBIT', outputId: 'ENCHANTED_RABBIT', qty: 160, label: 'Nén 160x', collection: { collectionId: 'RABBIT', collectionName: 'Raw Rabbit', requiredTier: 4, requiredAmount: 1000 } },
  { inputId: 'PORK', outputId: 'ENCHANTED_PORK', qty: 160, label: 'Nén 160x', collection: { collectionId: 'PORK', collectionName: 'Raw Porkchop', requiredTier: 3, requiredAmount: 250 } },
  { inputId: 'RAW_BEEF', outputId: 'ENCHANTED_RAW_BEEF', qty: 160, label: 'Nén 160x', collection: { collectionId: 'LEATHER', collectionName: 'Leather', requiredTier: 5, requiredAmount: 1000 } },
  { inputId: 'RAW_CHICKEN', outputId: 'ENCHANTED_RAW_CHICKEN', qty: 160, label: 'Nén 160x', collection: { collectionId: 'RAW_CHICKEN', collectionName: 'Raw Chicken', requiredTier: 4, requiredAmount: 1000 } },
  { inputId: 'RAW_FISH', outputId: 'ENCHANTED_RAW_FISH', qty: 160, label: 'Nén 160x', collection: { collectionId: 'RAW_FISH', collectionName: 'Raw Cod', requiredTier: 4, requiredAmount: 250 } },
  { inputId: 'RAW_FISH:1', outputId: 'ENCHANTED_RAW_SALMON', qty: 160, label: 'Nén 160x', collection: { collectionId: 'RAW_FISH:1', collectionName: 'Raw Salmon', requiredTier: 4, requiredAmount: 250 } },
  { inputId: 'RAW_FISH:2', outputId: 'ENCHANTED_CLOWNFISH', qty: 160, label: 'Nén 160x', collection: { collectionId: 'RAW_FISH:2', collectionName: 'Tropical Fish', requiredTier: 4, requiredAmount: 100 } },
  { inputId: 'RAW_FISH:3', outputId: 'ENCHANTED_PUFFERFISH', qty: 160, label: 'Nén 160x', collection: { collectionId: 'RAW_FISH:3', collectionName: 'Pufferfish', requiredTier: 3, requiredAmount: 100 } },
  { inputId: 'OBSIDIAN', outputId: 'ENCHANTED_OBSIDIAN', qty: 160, label: 'Nén 160x', collection: { collectionId: 'OBSIDIAN', collectionName: 'Obsidian', requiredTier: 4, requiredAmount: 1000 } },
  { inputId: 'GLOWSTONE_DUST', outputId: 'ENCHANTED_GLOWSTONE_DUST', qty: 160, label: 'Nén 160x', collection: { collectionId: 'GLOWSTONE_DUST', collectionName: 'Glowstone Dust', requiredTier: 3, requiredAmount: 1000 } },
  { inputId: 'QUARTZ', outputId: 'ENCHANTED_QUARTZ', qty: 160, label: 'Nén 160x', collection: { collectionId: 'QUARTZ', collectionName: 'Nether Quartz', requiredTier: 4, requiredAmount: 1000 } },
  { inputId: 'BLAZE_ROD', outputId: 'ENCHANTED_BLAZE_POWDER', qty: 160, label: 'Nén 160x', collection: { collectionId: 'BLAZE_ROD', collectionName: 'Blaze Rod', requiredTier: 3, requiredAmount: 1000 } },
  { inputId: 'BONE', outputId: 'ENCHANTED_BONE', qty: 160, label: 'Nén 160x', collection: { collectionId: 'BONE', collectionName: 'Bone', requiredTier: 5, requiredAmount: 1000 } },
  { inputId: 'SULPHUR', outputId: 'ENCHANTED_GUNPOWDER', qty: 160, label: 'Nén 160x', collection: { collectionId: 'SULPHUR', collectionName: 'Gunpowder', requiredTier: 4, requiredAmount: 1000 } },
  { inputId: 'FLINT', outputId: 'ENCHANTED_FLINT', qty: 160, label: 'Nén 160x', collection: { collectionId: 'GRAVEL', collectionName: 'Gravel', requiredTier: 5, requiredAmount: 2500 } },
  { inputId: 'SAND', outputId: 'ENCHANTED_SAND', qty: 160, label: 'Nén 160x', collection: { collectionId: 'SAND', collectionName: 'Sand', requiredTier: 3, requiredAmount: 250 } },
  { inputId: 'ICE', outputId: 'ENCHANTED_ICE', qty: 160, label: 'Nén 160x', collection: { collectionId: 'ICE', collectionName: 'Ice', requiredTier: 4, requiredAmount: 500 } },
  { inputId: 'LOG', outputId: 'ENCHANTED_OAK_LOG', qty: 160, label: 'Nén 160x', collection: { collectionId: 'LOG', collectionName: 'Oak Log', requiredTier: 3, requiredAmount: 250 } },
  { inputId: 'LOG:1', outputId: 'ENCHANTED_SPRUCE_LOG', qty: 160, label: 'Nén 160x', collection: { collectionId: 'LOG:1', collectionName: 'Spruce Log', requiredTier: 3, requiredAmount: 250 } },
  { inputId: 'LOG:2', outputId: 'ENCHANTED_BIRCH_LOG', qty: 160, label: 'Nén 160x', collection: { collectionId: 'LOG:2', collectionName: 'Birch Log', requiredTier: 5, requiredAmount: 1000 } },
  { inputId: 'LOG:3', outputId: 'ENCHANTED_JUNGLE_LOG', qty: 160, label: 'Nén 160x', collection: { collectionId: 'LOG:3', collectionName: 'Jungle Log', requiredTier: 3, requiredAmount: 250 } },
  { inputId: 'LOG_2', outputId: 'ENCHANTED_ACACIA_LOG', qty: 160, label: 'Nén 160x', collection: { collectionId: 'LOG_2', collectionName: 'Acacia Log', requiredTier: 3, requiredAmount: 250 } },
  { inputId: 'LOG_2:1', outputId: 'ENCHANTED_DARK_OAK_LOG', qty: 160, label: 'Nén 160x', collection: { collectionId: 'LOG_2:1', collectionName: 'Dark Oak Log', requiredTier: 3, requiredAmount: 250 } },
  { inputId: 'ENDER_PEARL', outputId: 'ENCHANTED_ENDER_PEARL', qty: 20, label: 'Nén 20x', collection: { collectionId: 'ENDER_PEARL', collectionName: 'Ender Pearl', requiredTier: 2, requiredAmount: 250 } },
  { inputId: 'SPONGE', outputId: 'ENCHANTED_SPONGE', qty: 40, label: 'Nén 40x', collection: { collectionId: 'SPONGE', collectionName: 'Sponge', requiredTier: 3, requiredAmount: 100 } },
  { inputId: 'SNOW_BALL', outputId: 'ENCHANTED_SNOW_BLOCK', qty: 640, label: 'Nén 640x' },
  { inputId: 'WHEAT', outputId: 'ENCHANTED_HAY_BALE', qty: 1296, label: 'Nén 1296x', collection: { collectionId: 'WHEAT', collectionName: 'Wheat', requiredTier: 11, requiredAmount: 100000 } },
  // Enchanted -> Enchanted Block / Tier 2
  { inputId: 'ENCHANTED_DIAMOND', outputId: 'ENCHANTED_DIAMOND_BLOCK', qty: 160, label: 'Craft Block 160x', collection: { collectionId: 'DIAMOND', collectionName: 'Diamond', requiredTier: 7, requiredAmount: 10000 } },
  { inputId: 'ENCHANTED_GOLD', outputId: 'ENCHANTED_GOLD_BLOCK', qty: 160, label: 'Craft Block 160x', collection: { collectionId: 'GOLD_INGOT', collectionName: 'Gold Ingot', requiredTier: 7, requiredAmount: 10000 } },
  { inputId: 'ENCHANTED_IRON', outputId: 'ENCHANTED_IRON_BLOCK', qty: 160, label: 'Craft Block 160x', collection: { collectionId: 'IRON_INGOT', collectionName: 'Iron Ingot', requiredTier: 7, requiredAmount: 10000 } },
  { inputId: 'ENCHANTED_COAL', outputId: 'ENCHANTED_COAL_BLOCK', qty: 160, label: 'Craft Block 160x', collection: { collectionId: 'COAL', collectionName: 'Coal', requiredTier: 7, requiredAmount: 10000 } },
  { inputId: 'ENCHANTED_REDSTONE', outputId: 'ENCHANTED_REDSTONE_BLOCK', qty: 160, label: 'Craft Block 160x', collection: { collectionId: 'REDSTONE', collectionName: 'Redstone', requiredTier: 5, requiredAmount: 2500 } },
  { inputId: 'ENCHANTED_LAPIS_LAZULI', outputId: 'ENCHANTED_LAPIS_LAZULI_BLOCK', qty: 160, label: 'Craft Block 160x', collection: { collectionId: 'INK_SACK:4', collectionName: 'Lapis Lazuli', requiredTier: 7, requiredAmount: 50000 } },
  { inputId: 'ENCHANTED_EMERALD', outputId: 'ENCHANTED_EMERALD_BLOCK', qty: 160, label: 'Craft Block 160x', collection: { collectionId: 'EMERALD', collectionName: 'Emerald', requiredTier: 7, requiredAmount: 10000 } },
  { inputId: 'ENCHANTED_QUARTZ', outputId: 'ENCHANTED_QUARTZ_BLOCK', qty: 160, label: 'Craft Block 160x', collection: { collectionId: 'QUARTZ', collectionName: 'Nether Quartz', requiredTier: 6, requiredAmount: 5000 } },
  { inputId: 'ENCHANTED_SLIME_BALL', outputId: 'ENCHANTED_SLIME_BLOCK', qty: 160, label: 'Craft Block 160x', collection: { collectionId: 'SLIME_BALL', collectionName: 'Slimeball', requiredTier: 8, requiredAmount: 25000 } },
  { inputId: 'ENCHANTED_SUGAR', outputId: 'ENCHANTED_SUGAR_CANE', qty: 160, label: 'Craft Tier 2 160x', collection: { collectionId: 'SUGAR_CANE', collectionName: 'Sugar Cane', requiredTier: 8, requiredAmount: 20000 } },
  { inputId: 'ENCHANTED_POTATO', outputId: 'ENCHANTED_BAKED_POTATO', qty: 160, label: 'Craft Tier 2 160x', collection: { collectionId: 'POTATO_ITEM', collectionName: 'Potato', requiredTier: 7, requiredAmount: 25000 } },
  { inputId: 'ENCHANTED_MELON', outputId: 'ENCHANTED_MELON_BLOCK', qty: 160, label: 'Craft Block 160x', collection: { collectionId: 'MELON', collectionName: 'Melon Slice', requiredTier: 6, requiredAmount: 25000 } },
  { inputId: 'ENCHANTED_PUMPKIN', outputId: 'POLISHED_PUMPKIN', qty: 160, label: 'Craft Tier 2 160x', collection: { collectionId: 'PUMPKIN', collectionName: 'Pumpkin', requiredTier: 10, requiredAmount: 100000 } },
  { inputId: 'ENCHANTED_NETHER_STALK', outputId: 'MUTANT_NETHER_STALK', qty: 160, label: 'Craft Tier 2 160x', collection: { collectionId: 'NETHER_STALK', collectionName: 'Nether Wart', requiredTier: 11, requiredAmount: 100000 } },
  { inputId: 'ENCHANTED_CACTUS_GREEN', outputId: 'ENCHANTED_CACTUS', qty: 160, label: 'Craft Tier 2 160x', collection: { collectionId: 'CACTUS', collectionName: 'Cactus', requiredTier: 8, requiredAmount: 25000 } },
  { inputId: 'ENCHANTED_BONE', outputId: 'ENCHANTED_BONE_BLOCK', qty: 160, label: 'Craft Block 160x', collection: { collectionId: 'BONE', collectionName: 'Bone', requiredTier: 10, requiredAmount: 150000 } },
  { inputId: 'ENCHANTED_ICE', outputId: 'ENCHANTED_PACKED_ICE', qty: 160, label: 'Craft Tier 2 160x', collection: { collectionId: 'ICE', collectionName: 'Ice', requiredTier: 7, requiredAmount: 10000 } },
  { inputId: 'ENCHANTED_BLAZE_POWDER', outputId: 'ENCHANTED_BLAZE_ROD', qty: 160, label: 'Craft Tier 2 160x', collection: { collectionId: 'BLAZE_ROD', collectionName: 'Blaze Rod', requiredTier: 6, requiredAmount: 10000 } },
  { inputId: 'ENCHANTED_GLOWSTONE_DUST', outputId: 'ENCHANTED_GLOWSTONE', qty: 192, label: 'Craft Block 192x', collection: { collectionId: 'GLOWSTONE_DUST', collectionName: 'Glowstone Dust', requiredTier: 5, requiredAmount: 5000 } },
  { inputId: 'ENCHANTED_PORK', outputId: 'ENCHANTED_GRILLED_PORK', qty: 160, label: 'Craft Tier 2 160x', collection: { collectionId: 'PORK', collectionName: 'Raw Porkchop', requiredTier: 7, requiredAmount: 10000 } },
  { inputId: 'ENCHANTED_MUTTON', outputId: 'ENCHANTED_COOKED_MUTTON', qty: 160, label: 'Craft Tier 2 160x', collection: { collectionId: 'MUTTON', collectionName: 'Raw Mutton', requiredTier: 8, requiredAmount: 25000 } },
  { inputId: 'ENCHANTED_RAW_FISH', outputId: 'ENCHANTED_COOKED_FISH', qty: 160, label: 'Craft Tier 2 160x', collection: { collectionId: 'RAW_FISH', collectionName: 'Raw Cod', requiredTier: 8, requiredAmount: 5000 } },
  { inputId: 'ENCHANTED_RAW_SALMON', outputId: 'ENCHANTED_COOKED_SALMON', qty: 160, label: 'Craft Tier 2 160x', collection: { collectionId: 'RAW_FISH:1', collectionName: 'Raw Salmon', requiredTier: 8, requiredAmount: 5000 } },
  { inputId: 'ENCHANTED_SPONGE', outputId: 'ENCHANTED_WET_SPONGE', qty: 40, label: 'Craft Tier 2 40x', collection: { collectionId: 'SPONGE', collectionName: 'Sponge', requiredTier: 7, requiredAmount: 2500 } },
  // Gemstones (80x)
  ...GEMSTONE_TYPES.flatMap((g) => [
    { inputId: `ROUGH_${g}_GEM`, outputId: `FLAWED_${g}_GEM`, qty: 80, label: 'Nén Gem 80x', collection: GEMSTONE_FLAWED_COLLECTION },
    { inputId: `FLAWED_${g}_GEM`, outputId: `FINE_${g}_GEM`, qty: 80, label: 'Nén Gem 80x', collection: GEMSTONE_FINE_COLLECTION },
  ]),
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function getItemFamily(id: string): string {
  const u = id.toUpperCase();
  if (u.startsWith('ESSENCE_')) return 'ESSENCE';
  if (u.startsWith('ENCHANTMENT_')) return 'ENCHANTMENT';
  if (u.startsWith('SHARD_')) return 'SHARD';
  if (
    u.includes('_GEM') ||
    ['RUBY', 'TOPAZ', 'JADE', 'SAPPHIRE', 'AMBER', 'AMETHYST', 'JASPER', 'OPAL', 'ONYX', 'AQUAMARINE', 'CITRINE', 'PERIDOT'].some((g) => u.includes(g))
  ) {
    return 'GEMSTONE';
  }
  if (
    ['WHEAT', 'HAY_BALE', 'CARROT', 'POTATO', 'SUGAR', 'NETHER_STALK', 'MELON', 'PUMPKIN', 'COCOA', 'MUSHROOM', 'CACTUS', 'COMPOST', 'CROPIE', 'SQUASH', 'FERMENTO'].some((k) => u.includes(k))
  ) {
    return 'FARMING';
  }
  if (
    ['COBBLESTONE', 'COAL', 'IRON', 'GOLD', 'DIAMOND', 'EMERALD', 'REDSTONE', 'LAPIS', 'MITHRIL', 'TITANIUM', 'OBSIDIAN', 'QUARTZ', 'GLACITE', 'UMBER', 'TUNGSTEN', 'FLINT', 'SAND', 'ICE', 'SNOW'].some((k) => u.includes(k))
  ) {
    return 'MINING';
  }
  if (
    ['FISH', 'SALMON', 'CLOWNFISH', 'PUFFERFISH', 'SHARK', 'SPONGE', 'PRISMARINE', 'LILY', 'INK', 'BAIT', 'CLAY', 'MAGMA_FISH', 'TROPHY'].some((k) => u.includes(k))
  ) {
    return 'FISHING';
  }
  if (
    ['ROTTEN_FLESH', 'REVENANT', 'STRING', 'TARANTULA', 'WOLF', 'GOLD_TOOTH', 'NULL_', 'DERELICT', 'BLAZE', 'BONE', 'SLIME', 'GUNPOWDER', 'SULPHUR', 'ENDER_PEARL', 'EYE_OF_ENDER'].some((k) => u.includes(k))
  ) {
    return 'SLAYER';
  }
  if (['LOG', 'OAK', 'SPRUCE', 'BIRCH', 'JUNGLE', 'ACACIA', 'DARK_OAK', 'FIG', 'MANGROVE'].some((k) => u.includes(k))) {
    return 'FORAGING';
  }
  if (['RECOMBOBULATOR', 'KISMET', 'SPIRIT_LEAP', 'SUPERBOOM', 'FUMING', 'HOT_POTATO', 'NECRON', 'WITHER'].some((k) => u.includes(k))) {
    return 'DUNGEON';
  }
  return 'OTHER';
}

function getMayorCatalyst(
  itemId: string,
  mayorName: string | null,
  ministerName?: string | null
): { label: string; bonus: number } | null {
  const upper = itemId.toUpperCase();
  if (mayorName && MAYOR_KEYWORDS[mayorName]) {
    const entry = MAYOR_KEYWORDS[mayorName];
    if (entry.patterns.some((pat) => upper.includes(pat))) {
      return { label: entry.label, bonus: 8 };
    }
  }
  if (ministerName && MINISTER_SAFE_NAME(ministerName) && MAYOR_KEYWORDS[ministerName]) {
    const entry = MAYOR_KEYWORDS[ministerName];
    if (entry.patterns.some((pat) => upper.includes(pat))) {
      return { label: `Minister ${entry.label}`, bonus: 5 };
    }
  }
  return null;
}

function MINISTER_SAFE_NAME(name?: string | null): boolean {
  return Boolean(name && name.trim().length > 0);
}

function computeUndercutRisk(
  buyOrders: number,
  sellOrders: number,
  buyVolume: number,
  sellVolume: number,
  hourlyFlow: number
): UndercutRisk {
  const maxOrders = Math.max(buyOrders, sellOrders);
  const wallHours = Math.max(buyVolume, sellVolume) / Math.max(1, hourlyFlow);
  if (maxOrders >= 45 || wallHours >= 18) return 'HIGH';
  if (maxOrders >= 18 || wallHours >= 6) return 'MEDIUM';
  return 'LOW';
}

const RISK_WEIGHTS: Record<
  FlipRiskProfile,
  { profit: number; liquidity: number; stability: number; speed: number; minStability: number; minOrders: number }
> = {
  safe: { profit: 0.2, liquidity: 0.35, stability: 0.3, speed: 0.15, minStability: 65, minOrders: 5 },
  balanced: { profit: 0.35, liquidity: 0.25, stability: 0.22, speed: 0.18, minStability: 45, minOrders: 3 },
  aggressive: { profit: 0.5, liquidity: 0.15, stability: 0.15, speed: 0.2, minStability: 25, minOrders: 2 },
};

function getEffectiveWeights(riskProfile: FlipRiskProfile, learning?: FlipLearningState) {
  const base = RISK_WEIGHTS[riskProfile];
  if (!learning) return base;
  const lw = learning.weights;
  const rawProfit = base.profit * lw.profit;
  const rawLiq = base.liquidity * lw.liquidity;
  const rawStab = base.stability * lw.stability;
  const rawSpeed = base.speed * lw.speed;
  const sum = rawProfit + rawLiq + rawStab + rawSpeed;
  if (sum <= 0) return base;
  return {
    ...base,
    profit: rawProfit / sum,
    liquidity: rawLiq / sum,
    stability: rawStab / sum,
    speed: rawSpeed / sum,
  };
}

function extractSellSeries(
  id: string,
  currentSell: number,
  history?: BazaarSnapshotEntry[]
): Array<{ ts: number; price: number }> {
  const series: Array<{ ts: number; price: number }> = [];
  if (history && history.length > 0) {
    for (const snap of history) {
      const entry = snap.items[id];
      if (entry && entry[1] > 0) {
        series.push({ ts: snap.ts, price: entry[1] });
      }
    }
  }
  if (currentSell > 0) {
    const last = series[series.length - 1];
    if (!last || Math.abs(last.price - currentSell) > 0.01) {
      series.push({ ts: last ? Math.max(last.ts + 15_000, Date.now()) : Date.now(), price: currentSell });
    }
  }
  return series;
}

export function predictAiBazaarFlips(
  bazaar: Record<string, BazaarProduct>,
  liveItems: Map<string, LiveItemMeta> | undefined,
  options: AiFlipOptions
): AiFlipCandidate[] {
  const weights = getEffectiveWeights(options.riskProfile, options.learningState);
  const minWeekVol =
    options.minWeeklyVolume ??
    (options.riskProfile === 'safe' ? 100_000 : options.riskProfile === 'balanced' ? 40_000 : 10_000);
  const activeMayor = options.election?.mayorName ?? null;
  const activeMinister = options.election?.ministerName ?? null;
  const q = (options.searchQuery || '').trim().toLowerCase();
  const strategy: FlipStrategy = options.strategy ?? 'all';

  const out: AiFlipCandidate[] = [];

  for (const p of Object.values(bazaar)) {
    if (!isActiveBazaarProduct(p, liveItems)) continue;
    if (options.onlyEligible && options.playerLevels) {
      const check = checkBazaarItemEligibility(p.id, liveItems?.get(p.id), options.playerLevels);
      if (!check.eligible) continue;
    }
    if (p.buyMovingWeek < minWeekVol || p.sellMovingWeek < minWeekVol) continue;

    const displayName = formatBazaarDisplayName(p.id, liveItems);
    if (q && !displayName.toLowerCase().includes(q) && !p.id.toLowerCase().includes(q)) continue;

    const buyOrderPrice = p.topBuyOrder + 0.1;
    const rawNpcPrice = liveItems?.get(p.id)?.npcSellPrice ?? null;
    const npcSellPrice = rawNpcPrice != null && rawNpcPrice > 0 ? rawNpcPrice : null;

    const bzSellOfferPrice = p.topSellOffer - 0.1;
    const bzProfitPerUnit = bzSellOfferPrice > buyOrderPrice
      ? bzSellOfferPrice * (1 - options.taxRate) - buyOrderPrice
      : -Infinity;
    const npcProfitPerUnit = npcSellPrice != null ? npcSellPrice - buyOrderPrice : -Infinity;

    let strategyType: StrategyType = 'ORDER_FLIP';
    let sellOfferPrice = bzSellOfferPrice;
    let profitPerUnit = bzProfitPerUnit;

    if (npcProfitPerUnit > 0 && (strategy === 'npc-safe' || npcProfitPerUnit >= bzProfitPerUnit)) {
      strategyType = 'NPC_FLOOR';
      sellOfferPrice = npcSellPrice!;
      profitPerUnit = npcProfitPerUnit;
    }

    if (strategy === 'npc-safe' && strategyType !== 'NPC_FLOOR' && !(npcSellPrice != null && buyOrderPrice <= npcSellPrice * 1.04)) {
      continue;
    }

    if (buyOrderPrice <= 1 || profitPerUnit <= 0) continue;

    const roiPct = (profitPerUnit / buyOrderPrice) * 100;
    const minRoi = strategyType === 'NPC_FLOOR' ? 0.3 : 0.6;
    if (roiPct < minRoi) continue;

    const maxAffordableQty = Math.floor(options.budget / buyOrderPrice);
    if (maxAffordableQty < 1) continue;

    const hourlyFlow = Math.min(p.buyMovingWeek, p.sellMovingWeek) / 168;
    const recommendedQty = Math.max(
      1,
      Math.min(maxAffordableQty, 71680, Math.max(1, Math.floor(hourlyFlow)))
    );
    const totalProfit = profitPerUnit * recommendedQty;
    const hourlyProfitEst = profitPerUnit * Math.min(maxAffordableQty, hourlyFlow);

    // Demand / supply pressure (0..1)
    const totalWeekFlow = p.buyMovingWeek + p.sellMovingWeek;
    const demandRatio = totalWeekFlow > 0 ? p.buyMovingWeek / totalWeekFlow : 0.5;

    // Estimated fill time in minutes based on movingWeek & current book depth
    const sellFlowPerMin = Math.max(0.01, p.sellMovingWeek / 10080);
    const buyFlowPerMin = Math.max(0.01, p.buyMovingWeek / 10080);
    const estBuyFillMin = Math.round(clamp((recommendedQty + p.sellOrders) / sellFlowPerMin, 1, 999));
    const estSellFillMin =
      strategyType === 'NPC_FLOOR'
        ? 1
        : Math.round(clamp((recommendedQty + p.buyOrders) / buyFlowPerMin, 1, 999));

    // Stability & manipulation detection (0..100)
    const sellDev = p.buyPrice > 0 ? Math.abs(p.topSellOffer - p.buyPrice) / p.buyPrice : 0.5;
    const buyDev = p.sellPrice > 0 ? Math.abs(p.topBuyOrder - p.sellPrice) / p.sellPrice : 0.5;
    const maxDev = Math.max(sellDev, buyDev);

    const isManipulated =
      strategyType !== 'NPC_FLOOR' &&
      (p.buyOrders < 3 ||
        p.sellOrders < 3 ||
        (p.buyPrice > 0 && p.topSellOffer > p.buyPrice * 1.35) ||
        (p.sellPrice > 0 && p.topBuyOrder < p.sellPrice * 0.65) ||
        roiPct > 150);

    let stabilityScore = 100 - maxDev * 140;
    if (p.buyOrders < weights.minOrders || p.sellOrders < weights.minOrders) stabilityScore -= 25;
    if (roiPct > 80) stabilityScore -= Math.min(35, (roiPct - 80) * 0.5);
    if (demandRatio < 0.25 || demandRatio > 0.78) stabilityScore -= 12;
    if (strategyType === 'NPC_FLOOR') stabilityScore = Math.max(stabilityScore, 92);
    stabilityScore = clamp(Math.round(stabilityScore), 0, 100);

    // NPC floor protection
    const npcFloorProtected = npcSellPrice != null && buyOrderPrice <= npcSellPrice * 1.04;
    const maxDownsidePct =
      npcSellPrice != null
        ? Math.round(Math.max(0, ((buyOrderPrice - npcSellPrice) / buyOrderPrice) * 100) * 10) / 10
        : null;

    // Momentum from session snapshot history + Holt 15m forecast + L2 microstructure
    const momentum = computeItemMomentum(p.id, p, options.snapshotHistory);
    let momentumBonus = 0;
    if (momentum.trendTag === 'UPTREND' && momentum.buyDeltaPct >= 0.5) momentumBonus = 5;
    else if (momentum.buyDeltaPct > 0.5 && momentum.sellDeltaPct >= 0) momentumBonus = 3;
    else if (momentum.sellDeltaPct <= -3) momentumBonus = momentum.sellDeltaPct <= -6 ? -16 : -10;
    momentumBonus = Math.round(momentumBonus * (options.learningState?.weights.momentum ?? 1.0));

    const micro = analyzeOrderBookMicrostructure(p);
    const sellSeries = extractSellSeries(p.id, sellOfferPrice, options.snapshotHistory);
    const holt = forecastPriceHolt(sellSeries, 15);
    const forecastSell15m = strategyType === 'NPC_FLOOR' ? sellOfferPrice : (holt.forecastPrice > 0 ? holt.forecastPrice : sellOfferPrice);
    const forecastNetRev15m = strategyType === 'NPC_FLOOR' ? sellOfferPrice : (forecastSell15m - 0.1) * (1 - options.taxRate);
    const forecastRoi15mPct = buyOrderPrice > 0 ? Math.round(((forecastNetRev15m - buyOrderPrice) / buyOrderPrice) * 1000) / 10 : 0;

    const itemFamily = getItemFamily(p.id);
    const posterior = getPosteriorReliability(options.learningState, p.id, itemFamily);

    // Undercut risk
    const undercutRisk = computeUndercutRisk(
      p.buyOrders,
      p.sellOrders,
      p.buyVolume,
      p.sellVolume,
      hourlyFlow
    );

    // Component scores (0..100)
    const logHourly = Math.log10(Math.max(1, hourlyProfitEst));
    const profitScore = clamp(
      Math.round(
        (logHourly - 3.5) * 28 +
          Math.min(25, roiPct * (options.riskProfile === 'aggressive' ? 1.4 : 0.7))
      ),
      0,
      100
    );

    const logVol = Math.log10(Math.max(1, Math.min(p.buyMovingWeek, p.sellMovingWeek)));
    const liquidityScore = clamp(Math.round((logVol - 3.5) * 32), 0, 100);

    const totalFillMin = estBuyFillMin + estSellFillMin;
    const speedScore = clamp(
      Math.round(100 - Math.log10(Math.max(1, totalFillMin)) * 32),
      0,
      100
    );

    const safetyScore =
      strategyType === 'NPC_FLOOR'
        ? 98
        : npcFloorProtected
        ? 90
        : clamp(
            Math.round(
              stabilityScore * 0.65 +
                (undercutRisk === 'LOW' ? 30 : undercutRisk === 'MEDIUM' ? 18 : 6)
            ),
            0,
            100
          );

    // Mayor/Minister catalyst bonus
    const catalyst = getMayorCatalyst(p.id, activeMayor, activeMinister);
    const mayorCatalyst = catalyst?.label ?? null;
    const catalystBonus = catalyst?.bonus ?? 0;

    // Combined AI Score
    let aiScore =
      profitScore * weights.profit +
      liquidityScore * weights.liquidity +
      stabilityScore * weights.stability +
      speedScore * weights.speed +
      catalystBonus +
      momentumBonus;

    if (demandRatio >= 0.42 && demandRatio <= 0.64) aiScore += 4;
    if (strategyType === 'NPC_FLOOR') aiScore += 10;
    else if (npcFloorProtected) aiScore += 6;
    if (undercutRisk === 'HIGH') aiScore -= 5;
    if (isManipulated) aiScore -= 28;
    if (stabilityScore < weights.minStability) aiScore -= 12;

    // Self-learning, L2 microstructure & 3-Model Ensemble adjustments
    const forecastBearish = momentum.sampleCount >= 2 && forecastRoi15mPct <= 0 && strategyType !== 'NPC_FLOOR';
    const ensemble = computeEnsembleVoting({
      forecastRoi15mPct,
      roiPct,
      slopePctPerMin: holt.slopePctPerMin,
      valueOk:
        strategyType === 'NPC_FLOOR' ||
        (p.buyPrice > 0 && sellOfferPrice <= p.buyPrice * 1.06 && roiPct >= 1.5 && !isManipulated),
      spoofTrapDetected: micro.spoofTrapDetected,
      obi: micro.obi,
      posteriorWinProb: posterior.posteriorWinProb,
    });

    aiScore += posterior.learnedScoreDelta;
    aiScore += Math.round(micro.obi * 5);
    aiScore += ensemble.scoreDelta;
    if (micro.spoofTrapDetected && strategyType !== 'NPC_FLOOR') aiScore -= 22;
    if (forecastBearish) aiScore -= 12;

    aiScore = clamp(Math.round(aiScore), 0, 100);

    let signal: AiSignal = 'AVOID';
    if (!isManipulated && !micro.spoofTrapDetected && !forecastBearish && aiScore >= 72 && stabilityScore >= 55) signal = 'STRONG_BUY';
    else if (!isManipulated && !micro.spoofTrapDetected && !forecastBearish && aiScore >= 56) signal = 'BUY';
    else if (aiScore >= 40) signal = 'WATCH';

    const confidencePct = clamp(
      Math.round(
        stabilityScore * 0.5 +
          liquidityScore * 0.35 +
          (isManipulated ? -20 : 15) +
          (strategyType === 'NPC_FLOOR' ? 10 : 0)
      ),
      15,
      98
    );

    const winProbabilityPct = clamp(
      Math.round(
        confidencePct * 0.45 +
          posterior.posteriorWinProb * 100 * 0.4 +
          (micro.spoofTrapDetected ? -18 : 8) +
          micro.obi * 6 +
          ensemble.winProbDelta -
          Math.min(12, holt.volatilityPct * 1.5)
      ),
      12,
      98
    );

    const reasons: string[] = [];
    const warnings: string[] = [];

    if (strategyType === 'NPC_FLOOR') {
      reasons.push(`Arbitrage sàn NPC: mua rẻ hơn NPC Sell (${npcSellPrice!.toLocaleString('en-US')}c), 0% thuế bán!`);
    } else if (npcFloorProtected && maxDownsidePct != null) {
      reasons.push(`Có sàn NPC bảo vệ (lỗ tối đa ≤ ${maxDownsidePct.toFixed(1)}%).`);
    }

    if (roiPct >= 10) reasons.push(`Biên lợi nhuận ròng cao (${roiPct.toFixed(1)}% sau thuế).`);
    else reasons.push(`Chênh lệch ổn định (+${roiPct.toFixed(1)}% sau thuế).`);

    if (totalFillMin <= 20) reasons.push(`Tốc độ khớp nhanh (ước tính ~${totalFillMin} phút / vòng).`);
    else if (totalFillMin <= 60)
      reasons.push(`Thanh khoản tốt (~${Math.round(hourlyFlow).toLocaleString('en-US')} món/giờ).`);

    if (momentum.trendTag === 'UPTREND') {
      reasons.push(`Động lượng tăng (+${momentum.sellDeltaPct.toFixed(1)}% giá bán qua ${momentum.sampleCount} mẫu).`);
    } else if (demandRatio >= 0.56) {
      reasons.push(`Lực mua áp đảo (${Math.round(demandRatio * 100)}% cầu), dễ xả Sell Offer.`);
    }
    if (mayorCatalyst) reasons.push(mayorCatalyst);

    if (micro.spoofTrapDetected && strategyType !== 'NPC_FLOOR') {
      warnings.push('Phát hiện tường lệnh ảo mỏng (1–3 món lệch giá >8% so với tầng 2) — tránh đặt đè mù quáng!');
    }
    if (forecastBearish) {
      warnings.push('Dự báo Holt 15 phút tới: giá bán có xu hướng thu hẹp biên lãi.');
    }
    if (isManipulated) warnings.push('Cảnh báo thao túng: số lệnh thấp hoặc giá đầu sổ lệch mạnh trung bình.');
    if (momentum.sellDeltaPct <= -3) {
      warnings.push(`Giá Sell đang giảm nhanh (${momentum.sellDeltaPct.toFixed(1)}%) — rủi ro kẹt vốn.`);
    }
    if (undercutRisk === 'HIGH') warnings.push('Cạnh tranh sổ lệnh cao (dễ bị undercut giá Buy/Sell).');
    if (demandRatio < 0.38) warnings.push('Áp lực bán lớn hơn mua — có thể phải chờ lâu để khớp Sell Offer.');
    if (roiPct > 60 && !isManipulated) warnings.push('Biên lãi quá rộng, kiểm tra lại sổ lệnh trước khi đặt vốn lớn.');
    if (p.buyOrders < 5 || p.sellOrders < 5) warnings.push('Ít lệnh cạnh tranh nhưng rủi ro kẹt vốn cao hơn.');

    out.push({
      ...p,
      displayName,
      buyOrderPrice,
      sellOfferPrice,
      profitPerUnit,
      roiPct,
      hourlyFlow,
      recommendedQty,
      totalProfit,
      hourlyProfitEst,
      isManipulated,
      aiScore,
      signal,
      confidencePct,
      demandRatio,
      estBuyFillMin,
      estSellFillMin,
      stabilityScore,
      mayorCatalyst,
      reasons: reasons.slice(0, 3),
      warnings: warnings.slice(0, 2),
      strategyType,
      itemFamily,
      undercutRisk,
      npcSellPrice,
      npcFloorProtected,
      maxDownsidePct,
      momentum,
      orderBookImbalance: micro.obi,
      spoofTrapDetected: micro.spoofTrapDetected,
      forecastSell15m,
      forecastRoi15mPct,
      volatilityPct: holt.volatilityPct,
      winProbabilityPct,
      learnedScoreDelta: posterior.learnedScoreDelta,
      ensembleVotes: ensemble.votes,
      ensembleBadges: ensemble.badges,
      scoreBreakdown: {
        profit: profitScore,
        liquidity: liquidityScore,
        stability: stabilityScore,
        speed: speedScore,
        safety: safetyScore,
      },
    });
  }

  return out.sort((a, b) => b.aiScore - a.aiScore || b.hourlyProfitEst - a.hourlyProfitEst);
}

export function predictCraftArbitrageFlips(
  bazaar: Record<string, BazaarProduct>,
  liveItems: Map<string, LiveItemMeta> | undefined,
  options: AiFlipOptions
): AiFlipCandidate[] {
  const weights = getEffectiveWeights(options.riskProfile, options.learningState);
  const minWeekVol =
    options.minWeeklyVolume ??
    (options.riskProfile === 'safe' ? 100_000 : options.riskProfile === 'balanced' ? 40_000 : 10_000);
  const activeMayor = options.election?.mayorName ?? null;
  const activeMinister = options.election?.ministerName ?? null;
  const q = (options.searchQuery || '').trim().toLowerCase();

  const out: AiFlipCandidate[] = [];
  const oneHopRoiByOutput = new Map<string, number>();

  const combinedRules: Array<{
    inputId: string;
    outputId: string;
    qty: number;
    label: string;
    collection?: CraftCollectionRequirement;
    isChainCraft: boolean;
  }> = [
    ...CRAFT_FLIP_RULES.map((r) => ({ ...r, isChainCraft: false })),
    ...CHAIN_CRAFT_RULES.map((r) => ({ ...r, isChainCraft: true })),
  ];

  for (const rule of combinedRules) {
    const input = bazaar[rule.inputId];
    const output = bazaar[rule.outputId];
    if (!input || !output) continue;
    if (!isActiveBazaarProduct(input, liveItems) || !isActiveBazaarProduct(output, liveItems)) continue;

    const collectionCheck = checkCraftCollectionEligibility(rule.collection, options.playerLevels);
    if (options.onlyEligible && !collectionCheck.eligible) continue;

    if (options.onlyEligible && options.playerLevels) {
      const inCheck = checkBazaarItemEligibility(input.id, liveItems?.get(input.id), options.playerLevels);
      const outCheck = checkBazaarItemEligibility(output.id, liveItems?.get(output.id), options.playerLevels);
      if (!inCheck.eligible || !outCheck.eligible) continue;
    }

    if (input.sellMovingWeek < minWeekVol * 0.5 || output.buyMovingWeek < Math.max(500, minWeekVol / rule.qty)) {
      continue;
    }

    const inputName = formatBazaarDisplayName(rule.inputId, liveItems);
    const displayName = formatBazaarDisplayName(rule.outputId, liveItems);
    if (
      q &&
      !displayName.toLowerCase().includes(q) &&
      !rule.outputId.toLowerCase().includes(q) &&
      !inputName.toLowerCase().includes(q)
    ) {
      continue;
    }

    const inputUnitPrice = input.topBuyOrder + 0.1;
    const buyOrderPrice = inputUnitPrice * rule.qty;
    const rawNpcPrice = liveItems?.get(rule.outputId)?.npcSellPrice ?? null;
    const npcSellPrice = rawNpcPrice != null && rawNpcPrice > 0 ? rawNpcPrice : null;

    const bzSellOffer = output.topSellOffer - 0.1;
    const bzNetRev = bzSellOffer * (1 - options.taxRate);
    const bestSellRev = npcSellPrice != null && npcSellPrice > bzNetRev ? npcSellPrice : bzNetRev;
    const sellOfferPrice = npcSellPrice != null && npcSellPrice > bzNetRev ? npcSellPrice : bzSellOffer;

    const profitPerUnit = bestSellRev - buyOrderPrice;
    if (buyOrderPrice <= 1 || profitPerUnit <= 0) continue;

    const roiPct = (profitPerUnit / buyOrderPrice) * 100;
    if (roiPct < 1.2 || roiPct > 250) continue;

    if (!rule.isChainCraft) {
      oneHopRoiByOutput.set(rule.outputId, Math.max(oneHopRoiByOutput.get(rule.outputId) ?? 0, roiPct));
    } else {
      const prevOneHop = oneHopRoiByOutput.get(rule.outputId);
      if (prevOneHop !== undefined && roiPct < prevOneHop + 1.5) continue;
    }

    const maxAffordableQty = Math.floor(options.budget / buyOrderPrice);
    if (maxAffordableQty < 1) continue;

    const outputHourlyFlow = output.buyMovingWeek / 168;
    const inputHourlyFlow = input.sellMovingWeek / 168 / rule.qty;
    const hourlyFlow = Math.min(outputHourlyFlow, inputHourlyFlow);
    const recommendedQty = Math.max(1, Math.min(maxAffordableQty, 1280, Math.max(1, Math.floor(hourlyFlow))));
    const totalProfit = profitPerUnit * recommendedQty;
    const hourlyProfitEst = profitPerUnit * Math.min(maxAffordableQty, Math.max(0.5, hourlyFlow));

    const instantCraftProfit = bestSellRev - input.topSellOffer * rule.qty;
    const totalWeekFlow = output.buyMovingWeek + output.sellMovingWeek;
    const demandRatio = totalWeekFlow > 0 ? output.buyMovingWeek / totalWeekFlow : 0.5;

    const estBuyFillMin = Math.round(clamp((recommendedQty * rule.qty) / Math.max(1, input.sellMovingWeek / 10080), 1, 999));
    const estSellFillMin =
      npcSellPrice != null && npcSellPrice > bzNetRev
        ? 1
        : Math.round(clamp((recommendedQty + output.buyOrders) / Math.max(0.05, output.buyMovingWeek / 10080), 1, 999));

    const isManipulated = output.buyOrders < 3 || input.sellOrders < 3 || roiPct > 150;
    let stabilityScore = 82 - (isManipulated ? 35 : 0);
    if (instantCraftProfit > 0) stabilityScore += 10;
    stabilityScore = clamp(Math.round(stabilityScore), 0, 100);

    const npcFloorProtected = npcSellPrice != null && buyOrderPrice <= npcSellPrice * 1.04;
    const maxDownsidePct =
      npcSellPrice != null
        ? Math.round(Math.max(0, ((buyOrderPrice - npcSellPrice) / buyOrderPrice) * 100) * 10) / 10
        : null;

    const momentum = computeItemMomentum(output.id, output, options.snapshotHistory);
    const micro = analyzeOrderBookMicrostructure(output);
    const sellSeries = extractSellSeries(output.id, sellOfferPrice, options.snapshotHistory);
    const holt = forecastPriceHolt(sellSeries, 15);
    const forecastSell15m = holt.forecastPrice > 0 ? holt.forecastPrice : sellOfferPrice;
    const forecastNetRev15m = npcSellPrice != null && npcSellPrice > bzNetRev ? npcSellPrice : (forecastSell15m - 0.1) * (1 - options.taxRate);
    const forecastRoi15mPct = buyOrderPrice > 0 ? Math.round(((forecastNetRev15m - buyOrderPrice) / buyOrderPrice) * 1000) / 10 : 0;
    const itemFamily = getItemFamily(output.id);
    const posterior = getPosteriorReliability(options.learningState, output.id, itemFamily);

    const undercutRisk = computeUndercutRisk(
      output.buyOrders,
      output.sellOrders,
      output.buyVolume,
      output.sellVolume,
      Math.max(1, outputHourlyFlow)
    );

    const logHourly = Math.log10(Math.max(1, hourlyProfitEst));
    const profitScore = clamp(Math.round((logHourly - 3.4) * 28 + Math.min(25, roiPct * 0.9)), 0, 100);
    const logVol = Math.log10(Math.max(1, Math.min(input.sellMovingWeek, output.buyMovingWeek * rule.qty)));
    const liquidityScore = clamp(Math.round((logVol - 3.5) * 30), 0, 100);
    const speedScore = clamp(Math.round(100 - Math.log10(Math.max(1, estBuyFillMin + estSellFillMin)) * 30), 0, 100);
    const safetyScore = npcFloorProtected ? 92 : clamp(Math.round(stabilityScore * 0.8), 0, 100);

    const catalyst = getMayorCatalyst(output.id, activeMayor, activeMinister);
    let aiScore =
      profitScore * weights.profit +
      liquidityScore * weights.liquidity +
      stabilityScore * weights.stability +
      speedScore * weights.speed +
      (catalyst?.bonus ?? 0) +
      (instantCraftProfit > 0 ? 10 : 0) +
      (npcFloorProtected ? 5 : 0);

    const ensemble = computeEnsembleVoting({
      forecastRoi15mPct,
      roiPct,
      slopePctPerMin: holt.slopePctPerMin,
      valueOk: (instantCraftProfit > 0 || roiPct >= 3.0) && !isManipulated,
      spoofTrapDetected: micro.spoofTrapDetected,
      obi: micro.obi,
      posteriorWinProb: posterior.posteriorWinProb,
    });

    if (isManipulated) aiScore -= 28;
    if (collectionCheck.status === 'LOCKED') aiScore -= 15;
    aiScore += posterior.learnedScoreDelta;
    aiScore += Math.round(micro.obi * 4);
    aiScore += ensemble.scoreDelta;
    if (rule.isChainCraft) aiScore += 4;
    if (micro.spoofTrapDetected) aiScore -= 20;
    aiScore = clamp(Math.round(aiScore), 0, 100);

    let signal: AiSignal = 'AVOID';
    if (!isManipulated && !micro.spoofTrapDetected && collectionCheck.status !== 'LOCKED' && aiScore >= 70 && stabilityScore >= 55) signal = 'STRONG_BUY';
    else if (!isManipulated && !micro.spoofTrapDetected && collectionCheck.status !== 'LOCKED' && aiScore >= 54) signal = 'BUY';
    else if (aiScore >= 38) signal = 'WATCH';

    const reasons: string[] = [
      rule.isChainCraft
        ? `Chuỗi 2 tầng: ${rule.qty.toLocaleString('en-US')}× ${inputName} → ${displayName} (+${roiPct.toFixed(1)}% lãi ròng + Carpentry XP).`
        : `Craft-Flip: ${rule.qty}× ${inputName} → ${displayName} (+${roiPct.toFixed(1)}% lãi ròng + Carpentry XP).`,
    ];
    if (instantCraftProfit > 0) {
      reasons.push(`Có thể Insta-buy nguyên liệu craft bán lời ngay (+${Math.round(instantCraftProfit).toLocaleString('en-US')}c/món)!`);
    }
    if (catalyst) reasons.push(catalyst.label);

    const warnings: string[] = [];
    if (collectionCheck.status === 'LOCKED' && collectionCheck.reason) {
      warnings.push(collectionCheck.reason);
    }
    if (micro.spoofTrapDetected) {
      warnings.push('Phát hiện tường lệnh ảo mỏng ở đầu ra — kiểm tra độ sâu sổ lệnh!');
    }
    if (isManipulated) warnings.push('Số lệnh nguyên liệu hoặc thành phẩm đang mỏng — kiểm tra giá trước khi gom.');
    if (estBuyFillMin > 30) warnings.push(`Gom đủ ${rule.qty}× nguyên liệu có thể mất ~${estBuyFillMin} phút.`);

    const confidencePct = clamp(Math.round(stabilityScore * 0.5 + liquidityScore * 0.35 + (instantCraftProfit > 0 ? 15 : 8)), 20, 96);
    const winProbabilityPct = clamp(
      Math.round(
        confidencePct * 0.45 +
          posterior.posteriorWinProb * 100 * 0.4 +
          (micro.spoofTrapDetected ? -18 : 8) +
          micro.obi * 5 +
          ensemble.winProbDelta -
          Math.min(12, holt.volatilityPct * 1.5)
      ),
      12,
      98
    );

    out.push({
      ...output,
      displayName,
      buyOrderPrice,
      sellOfferPrice,
      profitPerUnit,
      roiPct,
      hourlyFlow: Math.max(1, hourlyFlow),
      recommendedQty,
      totalProfit,
      hourlyProfitEst,
      isManipulated,
      aiScore,
      signal,
      confidencePct,
      demandRatio,
      estBuyFillMin,
      estSellFillMin,
      stabilityScore,
      mayorCatalyst: catalyst?.label ?? null,
      reasons: reasons.slice(0, 3),
      warnings: warnings.slice(0, 2),
      strategyType: 'CRAFT_FLIP',
      itemFamily,
      undercutRisk,
      npcSellPrice,
      npcFloorProtected,
      maxDownsidePct,
      momentum,
      orderBookImbalance: micro.obi,
      spoofTrapDetected: micro.spoofTrapDetected,
      forecastSell15m,
      forecastRoi15mPct,
      volatilityPct: holt.volatilityPct,
      winProbabilityPct,
      learnedScoreDelta: posterior.learnedScoreDelta,
      ensembleVotes: ensemble.votes,
      ensembleBadges: ensemble.badges,
      scoreBreakdown: {
        profit: profitScore,
        liquidity: liquidityScore,
        stability: stabilityScore,
        speed: speedScore,
        safety: safetyScore,
      },
      craftRecipe: {
        inputId: rule.inputId,
        inputName,
        inputQty: rule.qty,
        inputUnitPrice,
        instantCraftProfit,
        label: rule.label,
        collectionReq: rule.collection ?? null,
        collectionCheck,
        isChainCraft: rule.isChainCraft,
      },
    });
  }

  return out.sort((a, b) => b.aiScore - a.aiScore || b.hourlyProfitEst - a.hourlyProfitEst);
}

export function buildAiFlipPlan(
  bazaar: Record<string, BazaarProduct>,
  liveItems: Map<string, LiveItemMeta> | undefined,
  options: AiFlipOptions
): AiFlipPlan {
  const maxSlots = clamp(Math.round(options.maxSlots ?? 3), 1, 5);
  const strategy: FlipStrategy = options.strategy ?? 'all';
  let filteredByLevelCount = 0;
  let filteredByCollectionCount = 0;

  if (options.onlyEligible && options.playerLevels) {
    for (const p of Object.values(bazaar)) {
      if (!isActiveBazaarProduct(p, liveItems)) continue;
      const check = checkBazaarItemEligibility(p.id, liveItems?.get(p.id), options.playerLevels);
      if (!check.eligible) filteredByLevelCount++;
    }
  }

  if ((strategy === 'all' || strategy === 'craft') && options.onlyEligible && options.playerLevels) {
    for (const rule of CRAFT_FLIP_RULES) {
      const input = bazaar[rule.inputId];
      const output = bazaar[rule.outputId];
      if (!input || !output) continue;
      if (!isActiveBazaarProduct(input, liveItems) || !isActiveBazaarProduct(output, liveItems)) continue;
      const colCheck = checkCraftCollectionEligibility(rule.collection, options.playerLevels);
      if (!colCheck.eligible) filteredByCollectionCount++;
    }
  }

  const orderCandidates =
    strategy === 'craft' ? [] : predictAiBazaarFlips(bazaar, liveItems, options);
  const craftCandidates =
    strategy === 'all' || strategy === 'craft'
      ? predictCraftArbitrageFlips(bazaar, liveItems, options)
      : [];

  const craftOpportunitiesCount = craftCandidates.filter((c) => !c.isManipulated).length;
  const npcSafeCount = orderCandidates.filter((c) => c.npcFloorProtected || c.strategyType === 'NPC_FLOOR').length;

  // Merge candidates: keep highest aiScore per output item ID when in 'all' mode
  const bestById = new Map<string, AiFlipCandidate>();
  for (const c of [...orderCandidates, ...craftCandidates]) {
    const prev = bestById.get(c.id);
    if (!prev || c.aiScore > prev.aiScore || (c.aiScore === prev.aiScore && c.hourlyProfitEst > prev.hourlyProfitEst)) {
      bestById.set(c.id, c);
    }
  }

  const rankings = [...bestById.values()].sort(
    (a, b) => b.aiScore - a.aiScore || b.hourlyProfitEst - a.hourlyProfitEst
  );

  const activeMayor = options.election?.mayorName ?? null;
  const activeMinister = options.election?.ministerName ?? null;

  const eligible = rankings.filter((r) => r.signal === 'STRONG_BUY' || r.signal === 'BUY');
  const candidatePool = eligible.length > 0 ? eligible : rankings.filter((r) => !r.isManipulated);

  // Category diversification: pick at most 1 item per family first
  const pool: AiFlipCandidate[] = [];
  const usedFamilies = new Set<string>();
  const usedIds = new Set<string>();

  if (maxSlots >= 2) {
    for (const c of candidatePool) {
      if (pool.length >= maxSlots) break;
      if (usedFamilies.has(c.itemFamily)) continue;
      pool.push(c);
      usedFamilies.add(c.itemFamily);
      usedIds.add(c.id);
    }
  }
  for (const c of candidatePool) {
    if (pool.length >= maxSlots) break;
    if (usedIds.has(c.id)) continue;
    pool.push(c);
    usedIds.add(c.id);
  }

  // Fractional Kelly + Sharpe Volatility-Adjusted capital sizing
  const kellyWeights = pool.map((it) => {
    const winEdge = Math.max(0.08, 2 * (it.winProbabilityPct / 100) - 1);
    const consensusMult = 1 + (it.ensembleVotes ?? 1) * 0.1;
    const volPenalty = 1 + (it.volatilityPct ?? 0) * 0.12;
    return (Math.max(1, it.aiScore) * winEdge * consensusMult) / volPenalty;
  });
  const weightSum = kellyWeights.reduce((acc, w) => acc + w, 0);
  let remaining = Math.max(0, options.budget);
  const allocations: AiFlipAllocation[] = [];

  for (let i = 0; i < pool.length; i++) {
    const item = pool[i];
    if (remaining < item.buyOrderPrice) continue;
    const rawWeight = weightSum > 0 ? kellyWeights[i] / weightSum : 1 / pool.length;
    const targetCoins = i === pool.length - 1 ? remaining : Math.min(remaining, options.budget * rawWeight);
    const maxCap = item.strategyType === 'CRAFT_FLIP' ? 1280 : 71680;
    const maxByFlow = Math.max(1, Math.min(maxCap, Math.floor(item.hourlyFlow * 1.5)));
    const qty = Math.max(0, Math.min(Math.floor(targetCoins / item.buyOrderPrice), maxByFlow));
    if (qty < 1) continue;

    const allocatedCoins = qty * item.buyOrderPrice;
    remaining -= allocatedCoins;
    const expectedProfit = qty * item.profitPerUnit;
    const cycleHours = Math.max(0.25, (item.estBuyFillMin + item.estSellFillMin) / 60);
    const expectedHourly = Math.min(item.hourlyProfitEst, expectedProfit / cycleHours);

    allocations.push({
      item,
      allocatedCoins,
      qty,
      expectedProfit,
      expectedHourly,
      sharePct: 0,
    });
  }

  const totalAllocated = allocations.reduce((acc, a) => acc + a.allocatedCoins, 0);
  for (const a of allocations) {
    a.sharePct = totalAllocated > 0 ? Math.round((a.allocatedCoins / totalAllocated) * 100) : 0;
  }
  const totalExpectedProfit = allocations.reduce((acc, a) => acc + a.expectedProfit, 0);
  const totalExpectedHourly = allocations.reduce((acc, a) => acc + a.expectedHourly, 0);
  const avgAiScore =
    allocations.length > 0
      ? Math.round(allocations.reduce((acc, a) => acc + a.item.aiScore, 0) / allocations.length)
      : 0;

  const uniqueAllocFamilies = new Set(allocations.map((a) => a.item.itemFamily)).size;
  const diversificationScore =
    allocations.length === 0
      ? 0
      : allocations.length === 1
      ? 100
      : Math.round((uniqueAllocFamilies / allocations.length) * 100);

  // Market regime detection
  const topSlice = rankings.slice(0, 20);
  const avgDemand =
    topSlice.length > 0
      ? topSlice.reduce((s, x) => s + x.demandRatio, 0) / topSlice.length
      : 0.5;
  const manipRatio =
    topSlice.length > 0
      ? topSlice.filter((x) => x.isManipulated).length / topSlice.length
      : 0;
  const downtrendCount = topSlice.filter((x) => x.momentum.trendTag === 'DOWNTREND').length;

  let marketRegime: AiFlipPlan['marketRegime'];
  if (manipRatio >= 0.25 || downtrendCount >= 5) {
    marketRegime = {
      code: 'VOLATILE',
      label: 'Thị trường biến động',
      summary: 'Nhiều mặt hàng lệch giá hoặc đang xả — ưu tiên khẩu vị An toàn & sàn NPC.',
    };
  } else if (avgDemand >= 0.54) {
    marketRegime = {
      code: 'BULLISH',
      label: 'Sức mua khỏe',
      summary: 'Lực cầu áp đảo — thuận lợi đặt Buy Order gom nhanh và xả Sell Offer biên tốt.',
    };
  } else {
    marketRegime = {
      code: 'BALANCED',
      label: 'Thị trường cân bằng',
      summary: 'Cung cầu ổn định hai chiều — kết hợp Order Flip và Craft-Flip để tối ưu lãi/giờ.',
    };
  }

  // Compounding conservative projections (guarantee monotonic 1h <= 3h <= daily)
  const oneCycle = Math.round(totalExpectedProfit);
  const oneHour = Math.round(totalExpectedHourly);
  const roiRate = totalAllocated > 0 ? Math.min(0.18, totalExpectedHourly / totalAllocated) : 0;
  const compounded3h = totalAllocated > 0 ? totalAllocated * (Math.pow(1 + roiRate, 3) - 1) : 0;
  const threeHours = Math.round(
    totalAllocated > 0 ? Math.max(oneHour * 2.6, Math.min(oneHour * 3.5, compounded3h)) : 0
  );
  // Conservative daily projection assumes ~5.5 active flip hours / day
  const dailyConservative = Math.round(Math.max(threeHours, totalExpectedHourly * 5.5));

  const pendingSource =
    allocations.length > 0
      ? allocations.map((a) => a.item)
      : rankings.filter((r) => r.signal === 'STRONG_BUY' || r.signal === 'BUY').slice(0, 4);
  const nowTs = Date.now();
  const pendingHypotheses: PendingFlipHypothesis[] = pendingSource.map((item) => ({
    key: `${item.strategyType}:${item.id}`,
    itemId: item.id,
    itemFamily: item.itemFamily,
    entryBuyPrice: item.buyOrderPrice,
    targetSellPrice: item.sellOfferPrice,
    predictedSell15m: item.forecastSell15m,
    taxRate: item.strategyType === 'NPC_FLOOR' ? 0 : options.taxRate,
    ts: nowTs,
    features: {
      profit: clamp(item.scoreBreakdown.profit / 100, 0, 1),
      liquidity: clamp(item.scoreBreakdown.liquidity / 100, 0, 1),
      stability: clamp(item.scoreBreakdown.stability / 100, 0, 1),
      speed: clamp(item.scoreBreakdown.speed / 100, 0, 1),
      safety: clamp(item.scoreBreakdown.safety / 100, 0, 1),
      momentum: clamp(0.5 + item.momentum.sellDeltaPct / 20, 0, 1),
    },
  }));

  return {
    allocations,
    rankings: rankings.slice(0, 20),
    totalAllocated,
    totalExpectedProfit,
    totalExpectedHourly,
    avgAiScore,
    activeMayor,
    activeMinister,
    filteredByLevelCount,
    filteredByCollectionCount,
    diversificationScore,
    marketRegime,
    trackedSnapshots: options.snapshotHistory?.length ?? 0,
    craftOpportunitiesCount,
    npcSafeCount,
    brainSummary: summarizeFlipBrain(options.learningState),
    pendingHypotheses,
    projections: {
      oneCycle,
      oneHour,
      threeHours,
      dailyConservative,
    },
  };
}
