import type { BazaarProduct, ElectionData } from './hypixelApi.ts';
import type { SyncedPlayerProfile } from './playerApi.ts';
import {
  FORGE_PROFIT_RECIPES,
  MONEY_MAKING_METHODS,
  NPC_DAILY_FLIP_ITEMS,
  type ForgeProfitRecipe,
  type MoneyMakingMethod,
  type NpcDailyFlipItem,
} from '../data/moneyMakingMethods.ts';

export interface MoneyPlayerSnapshot {
  skyblockLevel: number;
  liquidCoins: number;
  networthCoins: number;
  magicalPower: number;
  catacombsLevel: number;
  hotmLevel: number;
  mithrilPowder: number;
  gemstonePowder: number;
  gardenLevel: number;
  uniqueMinions: number;
  cookieActive: boolean;
  skills: Record<string, number>;
  slayers: Record<string, number>;
}

export interface EvaluatedMoneyMethod {
  method: MoneyMakingMethod;
  readiness: 'READY_NOW' | 'ALMOST_READY' | 'LOCKED';
  readinessPct: number;
  missingRequirements: string[];
  personalizedCoinsPerHour: number;
  personalizedDailyCoins: number;
  marketMultiplier: number;
  mayorMultiplier: number;
  mayorSynergyLabel: string | null;
  fitScore: number;
}

export interface MoneyComboPlan {
  primaryActive: EvaluatedMoneyMethod | null;
  secondaryFlipOrSemi: EvaluatedMoneyMethod | null;
  passive24h: EvaluatedMoneyMethod | null;
  combinedHourlyActivePlay: number;
  combinedDailyEst: number;
  nextBreakthrough: {
    target: EvaluatedMoneyMethod;
    gainPerHour: number;
    unlockSummary: string;
  } | null;
}

export interface MoneyEvaluationResult {
  methods: EvaluatedMoneyMethod[];
  readyCount: number;
  almostReadyCount: number;
  lockedCount: number;
  optimalCombo: MoneyComboPlan;
  activeMayor: string | null;
}

export interface DailyNpcFlipRow {
  item: NpcDailyFlipItem;
  npcTotalCost: number;
  bzUnitSellOffer: number;
  bzUnitInstaSell: number;
  netProfitSellOffer: number;
  netProfitInstaSell: number;
  roiPct: number;
}

export interface LiveForgeProfitRow {
  recipe: ForgeProfitRecipe;
  unlocked: boolean;
  effectiveHours: number;
  inputCost: number;
  outputNetSell: number;
  profitPerRun: number;
  profitPerSlotHour: number;
  dailyFiveSlotProfit: number;
  roiPct: number;
  missingPrice: boolean;
}

export const MONEY_STAGE_PRESETS: Array<{
  id: string;
  label: string;
  snapshot: MoneyPlayerSnapshot;
}> = [
  {
    id: 'starter',
    label: 'Tân thủ (0c)',
    snapshot: {
      skyblockLevel: 5,
      liquidCoins: 50_000,
      networthCoins: 150_000,
      magicalPower: 20,
      catacombsLevel: 0,
      hotmLevel: 1,
      mithrilPowder: 0,
      gemstonePowder: 0,
      gardenLevel: 0,
      uniqueMinions: 4,
      cookieActive: false,
      skills: { combat: 6, mining: 5, farming: 5, foraging: 4, fishing: 2, taming: 3 },
      slayers: { zombie: 0, spider: 0, wolf: 0, enderman: 0, blaze: 0, vampire: 0 },
    },
  },
  {
    id: 'early',
    label: 'Early (3M)',
    snapshot: {
      skyblockLevel: 35,
      liquidCoins: 3_000_000,
      networthCoins: 18_000_000,
      magicalPower: 180,
      catacombsLevel: 8,
      hotmLevel: 3,
      mithrilPowder: 50_000,
      gemstonePowder: 10_000,
      gardenLevel: 5,
      uniqueMinions: 12,
      cookieActive: false,
      skills: { combat: 18, mining: 18, farming: 20, foraging: 10, fishing: 8, taming: 16 },
      slayers: { zombie: 3, spider: 2, wolf: 2, enderman: 0, blaze: 0, vampire: 0 },
    },
  },
  {
    id: 'mid',
    label: 'Mid (60M)',
    snapshot: {
      skyblockLevel: 115,
      liquidCoins: 60_000_000,
      networthCoins: 350_000_000,
      magicalPower: 430,
      catacombsLevel: 23,
      hotmLevel: 6,
      mithrilPowder: 1_100_000,
      gemstonePowder: 900_000,
      gardenLevel: 9,
      uniqueMinions: 20,
      cookieActive: true,
      skills: { combat: 32, mining: 36, farming: 32, foraging: 18, fishing: 20, taming: 32 },
      slayers: { zombie: 7, spider: 6, wolf: 6, enderman: 3, blaze: 0, vampire: 2 },
    },
  },
  {
    id: 'late',
    label: 'Late (400M)',
    snapshot: {
      skyblockLevel: 210,
      liquidCoins: 400_000_000,
      networthCoins: 2_600_000_000,
      magicalPower: 760,
      catacombsLevel: 32,
      hotmLevel: 8,
      mithrilPowder: 4_500_000,
      gemstonePowder: 5_000_000,
      gardenLevel: 12,
      uniqueMinions: 25,
      cookieActive: true,
      skills: { combat: 46, mining: 54, farming: 46, foraging: 26, fishing: 32, taming: 48 },
      slayers: { zombie: 8, spider: 7, wolf: 7, enderman: 7, blaze: 2, vampire: 4 },
    },
  },
  {
    id: 'endgame',
    label: 'Endgame (1.5B)',
    snapshot: {
      skyblockLevel: 310,
      liquidCoins: 1_500_000_000,
      networthCoins: 12_000_000_000,
      magicalPower: 1150,
      catacombsLevel: 42,
      hotmLevel: 10,
      mithrilPowder: 8_000_000,
      gemstonePowder: 12_000_000,
      gardenLevel: 15,
      uniqueMinions: 30,
      cookieActive: true,
      skills: { combat: 60, mining: 60, farming: 55, foraging: 35, fishing: 50, taming: 60 },
      slayers: { zombie: 9, spider: 9, wolf: 9, enderman: 9, blaze: 7, vampire: 5 },
    },
  },
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function fmtShort(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}k`;
  return String(Math.round(n));
}

export function moneySnapshotFromProfile(profile: SyncedPlayerProfile | null | undefined): MoneyPlayerSnapshot {
  if (!profile) return { ...MONEY_STAGE_PRESETS[1].snapshot };
  const skills: Record<string, number> = {};
  for (const s of profile.skills) skills[s.key.toLowerCase()] = s.level;
  const slayers: Record<string, number> = {};
  for (const sl of profile.slayers) slayers[sl.key.toLowerCase()] = sl.level;
  const liquidCoins = Math.max(0, Math.round(profile.purse + profile.bankBalance));
  return {
    skyblockLevel: profile.skyblockLevel,
    liquidCoins,
    networthCoins: Math.max(liquidCoins, Math.round(profile.networthNormal || 0)),
    magicalPower: profile.magicalPower,
    catacombsLevel: profile.catacombsLevel,
    hotmLevel: profile.hotmLevel,
    mithrilPowder: profile.mithrilPowder,
    gemstonePowder: profile.gemstonePowder,
    gardenLevel: profile.gardenLevel,
    uniqueMinions: profile.uniqueMinionsCount,
    cookieActive: Boolean(profile.cookieBuffActive),
    skills,
    slayers,
  };
}

function computeMarketMultiplier(
  method: MoneyMakingMethod,
  bazaar?: Record<string, BazaarProduct>
): number {
  if (!bazaar || !method.priceAnchors || method.priceAnchors.length === 0) return 1;
  let weightedSum = 0;
  let totalWeight = 0;
  for (const anchor of method.priceAnchors) {
    const prod = bazaar[anchor.bazaarId];
    const livePrice = prod && (prod.topSellOffer > 0 ? prod.topSellOffer : prod.sellPrice > 0 ? prod.sellPrice : prod.buyPrice);
    if (!livePrice || livePrice <= 0 || anchor.baselineSellPrice <= 0) continue;
    const ratio = clamp(livePrice / anchor.baselineSellPrice, 0.68, 1.65);
    weightedSum += ratio * anchor.weight;
    totalWeight += anchor.weight;
  }
  if (totalWeight <= 0) return 1;
  return Math.round((weightedSum / totalWeight) * 100) / 100;
}

function computeMayorMultiplier(
  method: MoneyMakingMethod,
  election?: ElectionData | null
): { multiplier: number; label: string | null } {
  if (!election || !method.mayorBoosts) return { multiplier: 1, label: null };
  let mult = 1;
  const labels: string[] = [];
  for (const role of [election.mayorName, election.ministerName]) {
    if (!role) continue;
    const boost = method.mayorBoosts[role];
    if (boost && boost > 1) {
      mult = Math.max(mult, boost);
      labels.push(`${role} ×${boost}`);
    }
  }
  return { multiplier: mult, label: labels.length > 0 ? labels.join(' • ') : null };
}

function estimateMinionSlots(uniqueMinions: number): number {
  if (uniqueMinions >= 28) return 28;
  if (uniqueMinions >= 24) return 24;
  if (uniqueMinions >= 20) return 20;
  if (uniqueMinions >= 16) return 17;
  if (uniqueMinions >= 12) return 14;
  return Math.max(5, Math.min(12, uniqueMinions || 5));
}

export function evaluateMoneyMethods(
  snapshot: MoneyPlayerSnapshot,
  options?: {
    bazaar?: Record<string, BazaarProduct>;
    election?: ElectionData | null;
    playHoursPerDay?: number;
  }
): MoneyEvaluationResult {
  const bazaar = options?.bazaar;
  const election = options?.election;
  const playHoursPerDay = clamp(options?.playHoursPerDay ?? 2.5, 0.5, 16);

  const evaluated: EvaluatedMoneyMethod[] = MONEY_MAKING_METHODS.map((method) => {
    const req = method.requirements;
    const missing: string[] = [];
    const ratios: number[] = [];

    const check = (have: number, need: number | undefined, label: string) => {
      if (!need || need <= 0) return;
      const r = clamp(have / need, 0, 1);
      ratios.push(r);
      if (have < need) missing.push(`${label} ${fmtShort(need)} (hiện ${fmtShort(have)})`);
    };

    check(snapshot.skyblockLevel, req.skyblockLevel, 'SB Lv.');
    if (req.minBudgetCoins && req.minBudgetCoins > 0) {
      const effectiveCapital =
        method.playstyle === 'flipping'
          ? snapshot.liquidCoins
          : Math.max(snapshot.liquidCoins, snapshot.networthCoins * 0.45);
      const r = clamp(effectiveCapital / req.minBudgetCoins, 0, 1);
      ratios.push(r);
      if (effectiveCapital < req.minBudgetCoins) {
        missing.push(`Vốn ${fmtShort(req.minBudgetCoins)} (hiện ${fmtShort(effectiveCapital)})`);
      }
    }
    check(snapshot.magicalPower, req.magicalPower, 'MP');
    check(snapshot.catacombsLevel, req.catacombsLevel, 'Cata');
    check(snapshot.hotmLevel, req.hotmLevel, 'HOTM');
    check(snapshot.mithrilPowder, req.mithrilPowder, 'Mithril Powder');
    check(snapshot.gemstonePowder, req.gemstonePowder, 'Gemstone Powder');
    check(snapshot.gardenLevel, req.gardenLevel, 'Garden');
    check(snapshot.uniqueMinions, req.uniqueMinions, 'Unique Minions');

    if (req.skills) {
      for (const [k, need] of Object.entries(req.skills)) {
        const have = snapshot.skills[k.toLowerCase()] ?? 0;
        const label = k.charAt(0).toUpperCase() + k.slice(1);
        check(have, need, label);
      }
    }
    if (req.slayers) {
      for (const [k, need] of Object.entries(req.slayers)) {
        const have = snapshot.slayers[k.toLowerCase()] ?? 0;
        const label = `${k.charAt(0).toUpperCase() + k.slice(1)} Slayer`;
        check(have, need, label);
      }
    }

    const readinessPct =
      ratios.length === 0 ? 100 : Math.round((ratios.reduce((a, b) => a + b, 0) / ratios.length) * 100);
    const readiness: EvaluatedMoneyMethod['readiness'] =
      missing.length === 0
        ? 'READY_NOW'
        : missing.length <= 2 && readinessPct >= 65
        ? 'ALMOST_READY'
        : 'LOCKED';

    const marketMultiplier = computeMarketMultiplier(method, bazaar);
    const { multiplier: mayorMultiplier, label: mayorSynergyLabel } = computeMayorMultiplier(
      method,
      election
    );

    // Interpolate base rate using player strength
    const powerNorm = clamp(
      (snapshot.skyblockLevel / 280) * 0.35 +
        (snapshot.magicalPower / 950) * 0.3 +
        (Math.log10(Math.max(10_000, snapshot.networthCoins)) - 5) / 5.2 * 0.35,
      0.08,
      1.0
    );

    let baseEst =
      method.baseCoinsPerHourMin + (method.baseCoinsPerHourMax - method.baseCoinsPerHourMin) * powerNorm;
    let personalizedDailyCoins = 0;

    if (method.id === 'ai-bazaar-autopilot-flip') {
      baseEst = clamp(Math.round(Math.max(500_000, snapshot.liquidCoins * 0.85) * 0.08), 1_500_000, 85_000_000);
      personalizedDailyCoins = Math.round(baseEst * Math.min(playHoursPerDay, 3));
    } else if (method.id === 'slime-minion-afk-247') {
      const slots = estimateMinionSlots(snapshot.uniqueMinions);
      personalizedDailyCoins = Math.round(slots * 190_000 * mayorMultiplier);
      baseEst = personalizedDailyCoins;
    } else if (method.id === 'booster-cookie-bits-profit') {
      personalizedDailyCoins = Math.round(
        clamp(1_600_000 + snapshot.skyblockLevel * 18_000, 1_500_000, 8_500_000) * marketMultiplier
      );
      baseEst = personalizedDailyCoins;
    } else if (method.id === 'dwarven-forge-passive') {
      const slotFactor = snapshot.hotmLevel >= 5 ? 1.25 : snapshot.hotmLevel >= 3 ? 0.9 : 0.6;
      baseEst = Math.round(baseEst * slotFactor);
      personalizedDailyCoins = Math.round(clamp(baseEst * 0.35, 1_000_000, 15_000_000) * marketMultiplier);
    } else if (method.id === 'npc-daily-buy-flip') {
      const dailyNpc = computeDailyNpcFlips(bazaar ?? {}, 0.0125).reduce(
        (acc, row) => acc + Math.max(0, row.netProfitSellOffer),
        0
      );
      personalizedDailyCoins = dailyNpc > 0 ? Math.round(dailyNpc) : 350_000;
      baseEst = Math.round(personalizedDailyCoins * 12);
    }

    const personalizedCoinsPerHour = Math.round(
      method.id === 'slime-minion-afk-247' ||
        method.id === 'booster-cookie-bits-profit' ||
        method.id === 'npc-daily-buy-flip'
        ? baseEst
        : baseEst * marketMultiplier * mayorMultiplier
    );

    if (!method.isDailyOrPassive) {
      personalizedDailyCoins = Math.round(personalizedCoinsPerHour * playHoursPerDay);
    }

    const logRate = Math.log10(Math.max(100_000, personalizedCoinsPerHour));
    const rateScore = clamp((logRate - 5.8) * 34, 0, 72);
    const fitScore = clamp(
      Math.round(
        rateScore +
          (readiness === 'READY_NOW' ? 28 : readiness === 'ALMOST_READY' ? 14 : -15) +
          (mayorMultiplier > 1 ? 6 : 0)
      ),
      5,
      100
    );

    return {
      method,
      readiness,
      readinessPct,
      missingRequirements: missing,
      personalizedCoinsPerHour,
      personalizedDailyCoins,
      marketMultiplier,
      mayorMultiplier,
      mayorSynergyLabel,
      fitScore,
    };
  });

  const orderRank = { READY_NOW: 0, ALMOST_READY: 1, LOCKED: 2 };
  evaluated.sort((a, b) => {
    const rDiff = orderRank[a.readiness] - orderRank[b.readiness];
    if (rDiff !== 0) return rDiff;
    return b.personalizedCoinsPerHour - a.personalizedCoinsPerHour;
  });

  const readyActive = evaluated.filter(
    (e) =>
      e.readiness === 'READY_NOW' &&
      !e.method.isDailyOrPassive &&
      e.method.playstyle !== 'flipping' &&
      e.method.playstyle !== 'passive'
  );
  const readySecondary = evaluated.filter(
    (e) =>
      e.readiness === 'READY_NOW' &&
      (e.method.playstyle === 'flipping' ||
        e.method.playstyle === 'semi-passive' ||
        e.method.id === 'dwarven-forge-passive')
  );
  const readyPassive = evaluated.filter(
    (e) => e.readiness === 'READY_NOW' && e.method.playstyle === 'passive'
  );

  const primaryActive = readyActive[0] ?? evaluated.find((e) => !e.method.isDailyOrPassive) ?? null;
  const secondaryFlipOrSemi =
    readySecondary.find((e) => e.method.id !== primaryActive?.method.id) ?? null;
  const passive24h = readyPassive[0] ?? null;

  const activeHourly = primaryActive?.personalizedCoinsPerHour ?? 0;
  const secondaryHourlyBonus = secondaryFlipOrSemi
    ? Math.round(
        secondaryFlipOrSemi.method.isDailyOrPassive
          ? secondaryFlipOrSemi.personalizedDailyCoins / Math.max(1, playHoursPerDay)
          : secondaryFlipOrSemi.personalizedCoinsPerHour * 0.45
      )
    : 0;
  const passiveDaily = passive24h?.personalizedDailyCoins ?? 0;

  const combinedHourlyActivePlay = activeHourly + secondaryHourlyBonus;
  const combinedDailyEst = Math.round(combinedHourlyActivePlay * playHoursPerDay + passiveDaily);

  const breakthroughCandidate = evaluated
    .filter(
      (e) =>
        e.readiness === 'ALMOST_READY' &&
        !e.method.isDailyOrPassive &&
        e.personalizedCoinsPerHour > activeHourly * 1.15
    )
    .sort((a, b) => b.personalizedCoinsPerHour - a.personalizedCoinsPerHour)[0];

  const nextBreakthrough = breakthroughCandidate
    ? {
        target: breakthroughCandidate,
        gainPerHour: breakthroughCandidate.personalizedCoinsPerHour - activeHourly,
        unlockSummary: breakthroughCandidate.missingRequirements.join(' • '),
      }
    : null;

  return {
    methods: evaluated,
    readyCount: evaluated.filter((e) => e.readiness === 'READY_NOW').length,
    almostReadyCount: evaluated.filter((e) => e.readiness === 'ALMOST_READY').length,
    lockedCount: evaluated.filter((e) => e.readiness === 'LOCKED').length,
    optimalCombo: {
      primaryActive,
      secondaryFlipOrSemi,
      passive24h,
      combinedHourlyActivePlay,
      combinedDailyEst,
      nextBreakthrough,
    },
    activeMayor: election?.mayorName ?? null,
  };
}

export function computeDailyNpcFlips(
  bazaar: Record<string, BazaarProduct>,
  taxRate = 0.0125
): DailyNpcFlipRow[] {
  const rows: DailyNpcFlipRow[] = [];
  for (const item of NPC_DAILY_FLIP_ITEMS) {
    const prod = bazaar[item.bazaarId];
    if (!prod) continue;
    const bzUnitSellOffer = prod.topSellOffer > 0 ? prod.topSellOffer : prod.buyPrice;
    const bzUnitInstaSell = prod.topBuyOrder > 0 ? prod.topBuyOrder : prod.sellPrice;
    if (bzUnitSellOffer <= 0 && bzUnitInstaSell <= 0) continue;

    const npcTotalCost = item.npcBuyPrice * item.dailyLimit;
    const netProfitSellOffer = Math.round(
      bzUnitSellOffer * (1 - taxRate) * item.dailyLimit - npcTotalCost
    );
    const netProfitInstaSell = Math.round(
      bzUnitInstaSell * (1 - taxRate) * item.dailyLimit - npcTotalCost
    );
    if (netProfitSellOffer <= 0 && netProfitInstaSell <= 0) continue;

    const roiPct = npcTotalCost > 0 ? Math.round((netProfitSellOffer / npcTotalCost) * 100) : 0;
    rows.push({
      item,
      npcTotalCost: Math.round(npcTotalCost),
      bzUnitSellOffer,
      bzUnitInstaSell,
      netProfitSellOffer,
      netProfitInstaSell,
      roiPct,
    });
  }
  return rows.sort((a, b) => b.netProfitSellOffer - a.netProfitSellOffer);
}

export function computeLiveForgeProfits(
  bazaar: Record<string, BazaarProduct>,
  hotmLevel = 7,
  quickForgePct = 0,
  taxRate = 0.0125,
  useInstaBuy = false
): LiveForgeProfitRow[] {
  const timeMult = clamp(1 - quickForgePct / 100, 0.5, 1);
  const rows: LiveForgeProfitRow[] = [];

  for (const recipe of FORGE_PROFIT_RECIPES) {
    const outProd = bazaar[recipe.outputId];
    const outPrice = outProd ? (outProd.topSellOffer > 0 ? outProd.topSellOffer : outProd.buyPrice) : 0;
    let inputCost = 0;
    let missingPrice = outPrice <= 0;

    for (const inp of recipe.inputs) {
      const p = bazaar[inp.bazaarId];
      const unitCost = p
        ? useInstaBuy
          ? p.buyPrice > 0
            ? p.buyPrice
            : p.topSellOffer
          : p.topBuyOrder > 0
          ? p.topBuyOrder
          : p.sellPrice
        : 0;
      if (unitCost <= 0) {
        missingPrice = true;
      } else {
        inputCost += unitCost * inp.qty;
      }
    }

    const effectiveHours = Math.max(0.25, Math.round(recipe.durationHours * timeMult * 100) / 100);
    const outputNetSell = Math.round(outPrice * (1 - taxRate));
    const roundedCost = Math.round(inputCost);
    const profitPerRun = missingPrice ? 0 : outputNetSell - roundedCost;
    const profitPerSlotHour = missingPrice ? 0 : Math.round(profitPerRun / effectiveHours);
    const dailyRunsPerSlot = Math.min(24, 24 / effectiveHours);
    const dailyFiveSlotProfit = missingPrice
      ? 0
      : Math.round(profitPerRun * dailyRunsPerSlot * 5);
    const roiPct = !missingPrice && roundedCost > 0 ? Math.round((profitPerRun / roundedCost) * 1000) / 10 : 0;

    rows.push({
      recipe,
      unlocked: hotmLevel >= recipe.hotmRequired,
      effectiveHours,
      inputCost: roundedCost,
      outputNetSell,
      profitPerRun,
      profitPerSlotHour,
      dailyFiveSlotProfit,
      roiPct,
      missingPrice,
    });
  }

  return rows.sort((a, b) => Number(a.missingPrice) - Number(b.missingPrice) || b.profitPerSlotHour - a.profitPerSlotHour);
}

export function computeGoalEta(
  targetCoins: number,
  currentLiquidCoins: number,
  combinedHourly: number,
  passiveDaily: number,
  playHoursPerDay = 2.5
): {
  remainingCoins: number;
  progressPct: number;
  hoursActiveOnly: number;
  daysCombined: number;
} {
  const safeTarget = Math.max(1, targetCoins);
  const safeHave = Math.max(0, currentLiquidCoins);
  const remainingCoins = Math.max(0, safeTarget - safeHave);
  const progressPct = clamp(Math.round((safeHave / safeTarget) * 100), 0, 100);
  const hoursActiveOnly =
    remainingCoins === 0
      ? 0
      : Math.round((remainingCoins / Math.max(100_000, combinedHourly)) * 10) / 10;
  const dailyTotal = Math.max(100_000, combinedHourly * Math.max(0.5, playHoursPerDay) + passiveDaily);
  const daysCombined = remainingCoins === 0 ? 0 : Math.round((remainingCoins / dailyTotal) * 10) / 10;
  return { remainingCoins, progressPct, hoursActiveOnly, daysCombined };
}
