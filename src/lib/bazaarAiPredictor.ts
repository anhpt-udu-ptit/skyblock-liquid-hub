import type { BazaarProduct, ElectionData, LiveItemMeta } from './hypixelApi.ts';
import {
  formatBazaarDisplayName,
  isActiveBazaarProduct,
  type BazaarFlipCandidate,
} from './bazaarFlip.ts';
import { checkBazaarItemEligibility, type PlayerLevels } from './itemRequirements.ts';

export type FlipRiskProfile = 'safe' | 'balanced' | 'aggressive';
export type AiSignal = 'STRONG_BUY' | 'BUY' | 'WATCH' | 'AVOID';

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
  filteredByLevelCount: number;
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

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function getMayorCatalyst(itemId: string, mayorName: string | null): string | null {
  if (!mayorName) return null;
  const entry = MAYOR_KEYWORDS[mayorName];
  if (!entry) return null;
  const upper = itemId.toUpperCase();
  if (entry.patterns.some((pat) => upper.includes(pat))) {
    return entry.label;
  }
  return null;
}

const RISK_WEIGHTS: Record<
  FlipRiskProfile,
  { profit: number; liquidity: number; stability: number; speed: number; minStability: number; minOrders: number }
> = {
  safe: { profit: 0.2, liquidity: 0.35, stability: 0.3, speed: 0.15, minStability: 65, minOrders: 5 },
  balanced: { profit: 0.35, liquidity: 0.25, stability: 0.22, speed: 0.18, minStability: 45, minOrders: 3 },
  aggressive: { profit: 0.5, liquidity: 0.15, stability: 0.15, speed: 0.2, minStability: 25, minOrders: 2 },
};

export function predictAiBazaarFlips(
  bazaar: Record<string, BazaarProduct>,
  liveItems: Map<string, LiveItemMeta> | undefined,
  options: AiFlipOptions
): AiFlipCandidate[] {
  const weights = RISK_WEIGHTS[options.riskProfile];
  const minWeekVol = options.minWeeklyVolume ?? (options.riskProfile === 'safe' ? 100_000 : options.riskProfile === 'balanced' ? 40_000 : 10_000);
  const activeMayor = options.election?.mayorName ?? null;
  const q = (options.searchQuery || '').trim().toLowerCase();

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
    const sellOfferPrice = p.topSellOffer - 0.1;
    if (buyOrderPrice <= 1 || sellOfferPrice <= buyOrderPrice) continue;

    const profitPerUnit = sellOfferPrice * (1 - options.taxRate) - buyOrderPrice;
    if (profitPerUnit <= 0) continue;

    const roiPct = (profitPerUnit / buyOrderPrice) * 100;
    if (roiPct < 0.6) continue;

    const maxAffordableQty = Math.floor(options.budget / buyOrderPrice);
    if (maxAffordableQty < 1) continue;

    const hourlyFlow = Math.min(p.buyMovingWeek, p.sellMovingWeek) / 168;
    const recommendedQty = Math.max(
      1,
      Math.min(maxAffordableQty, 71680, Math.max(1, Math.floor(hourlyFlow)))
    );
    const totalProfit = profitPerUnit * recommendedQty;
    const hourlyProfitEst = profitPerUnit * Math.min(maxAffordableQty, hourlyFlow);

    // 1. Demand / supply pressure (0..1)
    const totalWeekFlow = p.buyMovingWeek + p.sellMovingWeek;
    const demandRatio = totalWeekFlow > 0 ? p.buyMovingWeek / totalWeekFlow : 0.5;

    // 2. Estimated fill time in minutes based on movingWeek & current book depth
    const sellFlowPerMin = Math.max(0.01, p.sellMovingWeek / 10080);
    const buyFlowPerMin = Math.max(0.01, p.buyMovingWeek / 10080);
    const estBuyFillMin = Math.round(clamp((recommendedQty + p.sellOrders) / sellFlowPerMin, 1, 999));
    const estSellFillMin = Math.round(clamp((recommendedQty + p.buyOrders) / buyFlowPerMin, 1, 999));

    // 3. Stability & manipulation detection (0..100)
    const sellDev = p.buyPrice > 0 ? Math.abs(p.topSellOffer - p.buyPrice) / p.buyPrice : 0.5;
    const buyDev = p.sellPrice > 0 ? Math.abs(p.topBuyOrder - p.sellPrice) / p.sellPrice : 0.5;
    const maxDev = Math.max(sellDev, buyDev);

    const isManipulated =
      p.buyOrders < 3 ||
      p.sellOrders < 3 ||
      (p.buyPrice > 0 && p.topSellOffer > p.buyPrice * 1.35) ||
      (p.sellPrice > 0 && p.topBuyOrder < p.sellPrice * 0.65) ||
      roiPct > 150;

    let stabilityScore = 100 - maxDev * 140;
    if (p.buyOrders < weights.minOrders || p.sellOrders < weights.minOrders) stabilityScore -= 25;
    if (roiPct > 80) stabilityScore -= Math.min(35, (roiPct - 80) * 0.5);
    if (demandRatio < 0.25 || demandRatio > 0.78) stabilityScore -= 12;
    stabilityScore = clamp(Math.round(stabilityScore), 0, 100);

    // 4. Component scores (0..100)
    const logHourly = Math.log10(Math.max(1, hourlyProfitEst));
    const profitScore = clamp((logHourly - 3.5) * 28 + Math.min(25, roiPct * (options.riskProfile === 'aggressive' ? 1.4 : 0.7)), 0, 100);

    const logVol = Math.log10(Math.max(1, Math.min(p.buyMovingWeek, p.sellMovingWeek)));
    const liquidityScore = clamp((logVol - 3.5) * 32, 0, 100);

    const totalFillMin = estBuyFillMin + estSellFillMin;
    const speedScore = clamp(100 - Math.log10(Math.max(1, totalFillMin)) * 32, 0, 100);

    // 5. Mayor catalyst bonus
    const mayorCatalyst = getMayorCatalyst(p.id, activeMayor);
    const catalystBonus = mayorCatalyst ? 8 : 0;

    // Combined AI Score
    let aiScore =
      profitScore * weights.profit +
      liquidityScore * weights.liquidity +
      stabilityScore * weights.stability +
      speedScore * weights.speed +
      catalystBonus;

    // Slight boost for balanced demand ratio (healthy 2-way market)
    if (demandRatio >= 0.42 && demandRatio <= 0.64) aiScore += 4;
    if (isManipulated) aiScore -= 28;
    if (stabilityScore < weights.minStability) aiScore -= 12;

    aiScore = clamp(Math.round(aiScore), 0, 100);

    let signal: AiSignal = 'AVOID';
    if (!isManipulated && aiScore >= 72 && stabilityScore >= 55) signal = 'STRONG_BUY';
    else if (!isManipulated && aiScore >= 56) signal = 'BUY';
    else if (aiScore >= 40) signal = 'WATCH';

    const confidencePct = clamp(
      Math.round(stabilityScore * 0.5 + liquidityScore * 0.35 + (isManipulated ? -20 : 15)),
      15,
      98
    );

    const reasons: string[] = [];
    const warnings: string[] = [];

    if (roiPct >= 10) reasons.push(`Biên lợi nhuận ròng cao (${roiPct.toFixed(1)}% sau thuế).`);
    else reasons.push(`Chênh lệch ổn định (+${roiPct.toFixed(1)}% sau thuế).`);

    if (totalFillMin <= 20) reasons.push(`Tốc độ khớp nhanh (ước tính ~${totalFillMin} phút / vòng).`);
    else if (totalFillMin <= 60) reasons.push(`Thanh khoản tốt (~${Math.round(hourlyFlow).toLocaleString('en-US')} món/giờ).`);

    if (demandRatio >= 0.56) reasons.push(`Lực mua áp đảo (${Math.round(demandRatio * 100)}% cầu), dễ xả Sell Offer.`);
    if (mayorCatalyst) reasons.push(mayorCatalyst);

    if (isManipulated) warnings.push('Cảnh báo thao túng: số lệnh thấp hoặc giá đầu sổ lệch mạnh trung bình.');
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
  let filteredByLevelCount = 0;
  if (options.onlyEligible && options.playerLevels) {
    for (const p of Object.values(bazaar)) {
      if (!isActiveBazaarProduct(p, liveItems)) continue;
      const check = checkBazaarItemEligibility(p.id, liveItems?.get(p.id), options.playerLevels);
      if (!check.eligible) filteredByLevelCount++;
    }
  }
  const rankings = predictAiBazaarFlips(bazaar, liveItems, options);
  const activeMayor = options.election?.mayorName ?? null;

  const eligible = rankings.filter((r) => r.signal === 'STRONG_BUY' || r.signal === 'BUY');
  const pool = (eligible.length > 0 ? eligible : rankings.filter((r) => !r.isManipulated)).slice(0, maxSlots);

  const scoreSum = pool.reduce((acc, it) => acc + Math.max(1, it.aiScore), 0);
  let remaining = Math.max(0, options.budget);
  const allocations: AiFlipAllocation[] = [];

  for (let i = 0; i < pool.length; i++) {
    const item = pool[i];
    if (remaining < item.buyOrderPrice) continue;
    const rawWeight = scoreSum > 0 ? Math.max(1, item.aiScore) / scoreSum : 1 / pool.length;
    const targetCoins = i === pool.length - 1 ? remaining : Math.min(remaining, options.budget * rawWeight);
    const maxByFlow = Math.max(1, Math.min(71680, Math.floor(item.hourlyFlow * 1.5)));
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

  return {
    allocations,
    rankings: rankings.slice(0, 20),
    totalAllocated,
    totalExpectedProfit,
    totalExpectedHourly,
    avgAiScore,
    activeMayor,
    filteredByLevelCount,
  };
}
