import type { BazaarProduct } from './hypixelApi.ts';
import type { SyncedPlayerProfile } from './playerApi.ts';

export interface LearnedFeatureWeights {
  profit: number;
  liquidity: number;
  stability: number;
  speed: number;
  safety: number;
  momentum: number;
}

export interface BetaPosterior {
  alpha: number;
  beta: number;
  lastTs: number;
}

export interface PendingFlipHypothesis {
  key: string;
  itemId: string;
  itemFamily: string;
  entryBuyPrice: number;
  targetSellPrice: number;
  predictedSell15m: number;
  taxRate: number;
  ts: number;
  features: LearnedFeatureWeights;
}

export interface FlipLearningState {
  version: 3;
  generation: number;
  wins: number;
  losses: number;
  autonomousEvaluations: number;
  userFeedbackCount: number;
  emaAbsPriceErrorPct: number;
  weights: LearnedFeatureWeights;
  itemPosteriors: Record<string, BetaPosterior>;
  familyPosteriors: Record<string, BetaPosterior>;
  pending: PendingFlipHypothesis[];
  lastUpdated: number;
}

export interface FlipBrainSummary {
  generation: number;
  winRatePct: number;
  forecastAccuracyPct: number;
  dominantFactorLabel: string;
  totalSamplesLearned: number;
}

export interface AdvisorProfileSnapshot {
  ts: number;
  uuid: string;
  coins: number;
  sbXp: number;
  mp: number;
  skillAvg: number;
}

export interface AdvisorLearningState {
  version: 3;
  generation: number;
  completedRecIds: string[];
  dismissedRecIds: string[];
  helpfulCounts: Record<string, number>;
  pillarAffinities: Record<string, number>;
  profileSnapshots: AdvisorProfileSnapshot[];
  recentQueries: string[];
  lastUpdated: number;
}

const FLIP_BRAIN_KEY = 'skyblock_ai_flip_brain_v3';
const ADVISOR_BRAIN_KEY = 'skyblock_ai_advisor_brain_v3';
const MAX_ITEM_POSTERIORS = 80;
const MAX_PENDING_HYPOTHESES = 36;
const MAX_PROFILE_SNAPSHOTS = 20;
const MAX_RECENT_QUERIES = 8;

const DEFAULT_WEIGHTS: LearnedFeatureWeights = {
  profit: 1.0,
  liquidity: 1.0,
  stability: 1.0,
  speed: 1.0,
  safety: 1.0,
  momentum: 1.0,
};

const FACTOR_LABELS: Record<keyof LearnedFeatureWeights, string> = {
  profit: 'Biên lợi nhuận',
  liquidity: 'Thanh khoản',
  stability: 'Độ ổn định',
  speed: 'Tốc độ khớp',
  safety: 'An toàn sàn',
  momentum: 'Động lượng giá',
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

function hasLocalStorage(): boolean {
  try {
    return typeof window !== 'undefined' && Boolean(window.localStorage);
  } catch {
    return false;
  }
}

// ============================================================
// 1. Quantitative Forecasting (Holt) & L2 Order-Book Analysis
// ============================================================

export function forecastPriceHolt(
  samples: Array<{ ts: number; price: number }>,
  horizonMin = 15
): { forecastPrice: number; slopePctPerMin: number; volatilityPct: number } {
  const valid = samples.filter(
    (s) => Number.isFinite(s.ts) && Number.isFinite(s.price) && s.price > 0
  );
  if (valid.length === 0) {
    return { forecastPrice: 0, slopePctPerMin: 0, volatilityPct: 0 };
  }
  const latestPrice = valid[valid.length - 1].price;
  if (valid.length < 2) {
    return { forecastPrice: latestPrice, slopePctPerMin: 0, volatilityPct: 0 };
  }

  const alpha = 0.55;
  const beta = 0.3;

  let level = valid[0].price;
  const firstDt = Math.max(0.2, (valid[1].ts - valid[0].ts) / 60_000);
  let trendPerMin = (valid[1].price - valid[0].price) / firstDt;

  const pctChanges: number[] = [];
  for (let i = 1; i < valid.length; i++) {
    const prev = valid[i - 1];
    const curr = valid[i];
    const dtMin = Math.max(0.2, (curr.ts - prev.ts) / 60_000);
    const pct = ((curr.price - prev.price) / prev.price) * 100;
    pctChanges.push(pct);

    const prevLevel = level;
    const expected = level + trendPerMin * dtMin;
    level = alpha * curr.price + (1 - alpha) * expected;
    const instantSlope = (level - prevLevel) / dtMin;
    trendPerMin = beta * instantSlope + (1 - beta) * trendPerMin;
  }

  const rawForecast = level + trendPerMin * Math.max(0, horizonMin);
  const forecastPrice = clamp(rawForecast, latestPrice * 0.82, latestPrice * 1.18);
  const slopePctPerMin = latestPrice > 0 ? (trendPerMin / latestPrice) * 100 : 0;

  let volatilityPct = 0;
  if (pctChanges.length >= 2) {
    const mean = pctChanges.reduce((a, b) => a + b, 0) / pctChanges.length;
    const variance =
      pctChanges.reduce((a, b) => a + (b - mean) * (b - mean), 0) / (pctChanges.length - 1);
    volatilityPct = Math.sqrt(variance);
  } else if (pctChanges.length === 1) {
    volatilityPct = Math.abs(pctChanges[0]);
  }

  return {
    forecastPrice: Math.round(forecastPrice * 10) / 10,
    slopePctPerMin: round2(clamp(slopePctPerMin, -25, 25)),
    volatilityPct: round2(clamp(volatilityPct, 0, 100)),
  };
}

export function analyzeOrderBookMicrostructure(p: BazaarProduct): {
  obi: number;
  spoofBuyWall: boolean;
  spoofSellWall: boolean;
  spoofTrapDetected: boolean;
} {
  const buyDepth = p.top5BuyDepth ?? p.buyVolume;
  const sellDepth = p.top5SellDepth ?? p.sellVolume;
  const total = buyDepth + sellDepth;
  const obi = total > 0 ? round2(clamp((buyDepth - sellDepth) / total, -1, 1)) : 0;

  const spoofBuyWall =
    p.topBuyWallQty !== undefined &&
    p.topBuyWallQty <= 3 &&
    p.secondBuyOrder !== undefined &&
    p.secondBuyOrder > 0 &&
    (p.topBuyOrder - p.secondBuyOrder) / p.secondBuyOrder >= 0.08;

  const spoofSellWall =
    p.topSellWallQty !== undefined &&
    p.topSellWallQty <= 3 &&
    p.secondSellOffer !== undefined &&
    p.secondSellOffer > 0 &&
    p.topSellOffer > 0 &&
    (p.secondSellOffer - p.topSellOffer) / p.topSellOffer >= 0.08;

  return {
    obi,
    spoofBuyWall,
    spoofSellWall,
    spoofTrapDetected: spoofBuyWall || spoofSellWall,
  };
}

// ============================================================
// 2. Online Self-Learning Flip Brain (Bayesian + Gradient)
// ============================================================

export function createDefaultFlipLearningState(): FlipLearningState {
  return {
    version: 3,
    generation: 0,
    wins: 0,
    losses: 0,
    autonomousEvaluations: 0,
    userFeedbackCount: 0,
    emaAbsPriceErrorPct: 4.5,
    weights: { ...DEFAULT_WEIGHTS },
    itemPosteriors: {},
    familyPosteriors: {},
    pending: [],
    lastUpdated: 0,
  };
}

export function loadFlipLearningState(): FlipLearningState {
  if (!hasLocalStorage()) return createDefaultFlipLearningState();
  try {
    const raw = window.localStorage.getItem(FLIP_BRAIN_KEY);
    if (!raw) return createDefaultFlipLearningState();
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 3 || typeof parsed.weights !== 'object') {
      return createDefaultFlipLearningState();
    }
    return {
      ...createDefaultFlipLearningState(),
      ...parsed,
      weights: {
        ...DEFAULT_WEIGHTS,
        ...parsed.weights,
      },
      itemPosteriors:
        parsed.itemPosteriors && typeof parsed.itemPosteriors === 'object'
          ? parsed.itemPosteriors
          : {},
      familyPosteriors:
        parsed.familyPosteriors && typeof parsed.familyPosteriors === 'object'
          ? parsed.familyPosteriors
          : {},
      pending: Array.isArray(parsed.pending) ? parsed.pending.slice(-MAX_PENDING_HYPOTHESES) : [],
    };
  } catch {
    return createDefaultFlipLearningState();
  }
}

export function saveFlipLearningState(state: FlipLearningState): void {
  if (!hasLocalStorage()) return;
  try {
    window.localStorage.setItem(FLIP_BRAIN_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function resetFlipLearningState(): FlipLearningState {
  const fresh = createDefaultFlipLearningState();
  if (hasLocalStorage()) {
    try {
      window.localStorage.removeItem(FLIP_BRAIN_KEY);
    } catch {
      // ignore
    }
  }
  return fresh;
}

export function getPosteriorReliability(
  state: FlipLearningState | undefined,
  itemId: string,
  itemFamily: string
): { posteriorWinProb: number; learnedScoreDelta: number; sampleCount: number } {
  const itemP = state?.itemPosteriors[itemId];
  const famP = state?.familyPosteriors[itemFamily];

  const aItem = itemP ? itemP.alpha : 3.2;
  const bItem = itemP ? itemP.beta : 2.0;
  const aFam = famP ? famP.alpha : 4.0;
  const bFam = famP ? famP.beta : 2.5;

  const pItem = aItem / Math.max(0.001, aItem + bItem);
  const pFam = aFam / Math.max(0.001, aFam + bFam);

  const posteriorWinProb = clamp(0.65 * pItem + 0.35 * pFam, 0.1, 0.98);
  const learnedScoreDelta = Math.round(clamp((posteriorWinProb - 0.615) * 45, -14, 14));
  const sampleCount =
    Math.max(0, Math.round(aItem + bItem - 5.2)) + Math.max(0, Math.round(aFam + bFam - 6.5));

  return {
    posteriorWinProb: round2(posteriorWinProb),
    learnedScoreDelta,
    sampleCount,
  };
}

function normalizeWeights(w: LearnedFeatureWeights): LearnedFeatureWeights {
  const keys = Object.keys(DEFAULT_WEIGHTS) as Array<keyof LearnedFeatureWeights>;
  const clamped: LearnedFeatureWeights = { ...w };
  let sum = 0;
  for (const k of keys) {
    clamped[k] = clamp(Number.isFinite(clamped[k]) ? clamped[k] : 1.0, 0.55, 1.65);
    sum += clamped[k];
  }
  const scale = sum > 0 ? keys.length / sum : 1.0;
  for (const k of keys) {
    clamped[k] = round2(clamp(clamped[k] * scale, 0.55, 1.65));
  }
  return clamped;
}

function prunePosteriors(map: Record<string, BetaPosterior>, maxItems: number): Record<string, BetaPosterior> {
  const entries = Object.entries(map);
  if (entries.length <= maxItems) return map;
  entries.sort((a, b) => b[1].lastTs - a[1].lastTs);
  return Object.fromEntries(entries.slice(0, maxItems));
}

export function applyFlipOutcomeUpdate(
  state: FlipLearningState,
  params: {
    itemId: string;
    itemFamily: string;
    outcome: boolean;
    features: LearnedFeatureWeights;
    isUserFeedback: boolean;
    absErrorPct?: number;
    nowTs?: number;
  }
): FlipLearningState {
  const nowTs = params.nowTs ?? Date.now();
  const lr = params.isUserFeedback ? 0.14 : 0.045;
  const weightAmount = params.isUserFeedback ? 2.4 : 1.0;
  const decay = 0.98;

  const prevItem = state.itemPosteriors[params.itemId] ?? { alpha: 3.2, beta: 2.0, lastTs: nowTs };
  const prevFam = state.familyPosteriors[params.itemFamily] ?? { alpha: 4.0, beta: 2.5, lastTs: nowTs };

  const nextItem: BetaPosterior = {
    alpha: round2(prevItem.alpha * decay + (params.outcome ? weightAmount : 0)),
    beta: round2(prevItem.beta * decay + (params.outcome ? 0 : weightAmount)),
    lastTs: nowTs,
  };
  const nextFam: BetaPosterior = {
    alpha: round2(prevFam.alpha * decay + (params.outcome ? weightAmount : 0)),
    beta: round2(prevFam.beta * decay + (params.outcome ? 0 : weightAmount)),
    lastTs: nowTs,
  };

  const keys = Object.keys(DEFAULT_WEIGHTS) as Array<keyof LearnedFeatureWeights>;
  const meanF =
    keys.reduce((s, k) => s + clamp(params.features[k] ?? 0.5, 0, 1), 0) / keys.length;

  const nextWeights: LearnedFeatureWeights = { ...state.weights };
  for (const k of keys) {
    const fVal = clamp(params.features[k] ?? 0.5, 0, 1);
    const grad = fVal - meanF + 0.1;
    if (params.outcome) {
      nextWeights[k] += lr * grad;
    } else {
      nextWeights[k] -= lr * grad;
    }
  }

  // Self-defense mechanism: boost safety & stability after losing risky flips
  if (!params.outcome && (params.features.safety < 0.65 || params.features.stability < 0.65)) {
    nextWeights.safety += lr * 0.6;
    nextWeights.stability += lr * 0.6;
  }

  let emaAbsPriceErrorPct = state.emaAbsPriceErrorPct;
  if (params.absErrorPct !== undefined && Number.isFinite(params.absErrorPct)) {
    emaAbsPriceErrorPct = round2(
      state.emaAbsPriceErrorPct * 0.82 + clamp(params.absErrorPct, 0, 40) * 0.18
    );
  }

  return {
    ...state,
    generation: state.generation + 1,
    wins: state.wins + (params.outcome ? 1 : 0),
    losses: state.losses + (params.outcome ? 0 : 1),
    autonomousEvaluations: state.autonomousEvaluations + (params.isUserFeedback ? 0 : 1),
    userFeedbackCount: state.userFeedbackCount + (params.isUserFeedback ? 1 : 0),
    emaAbsPriceErrorPct,
    weights: normalizeWeights(nextWeights),
    itemPosteriors: prunePosteriors(
      { ...state.itemPosteriors, [params.itemId]: nextItem },
      MAX_ITEM_POSTERIORS
    ),
    familyPosteriors: { ...state.familyPosteriors, [params.itemFamily]: nextFam },
    lastUpdated: nowTs,
  };
}

export function evaluateAndLearnFromMarket(
  bazaar: Record<string, BazaarProduct>,
  state: FlipLearningState,
  newHypotheses: PendingFlipHypothesis[],
  nowTs: number = Date.now(),
  minElapsedMs = 25_000
): FlipLearningState {
  let nextState = state;
  let changed = false;
  const maxAgeMs = 7_200_000;
  const remaining: PendingFlipHypothesis[] = [];

  for (const h of state.pending) {
    const age = nowTs - h.ts;
    if (age > maxAgeMs) {
      changed = true;
      continue;
    }
    if (age >= minElapsedMs) {
      const prod = bazaar[h.itemId];
      if (prod && (prod.topSellOffer > 0 || prod.buyPrice > 0)) {
        const actualSell = prod.topSellOffer > 0 ? prod.topSellOffer : prod.buyPrice;
        const absErrorPct =
          actualSell > 0 ? (Math.abs(actualSell - h.predictedSell15m) / actualSell) * 100 : undefined;
        const netExit = (actualSell - 0.1) * (1 - h.taxRate);
        const win = netExit >= h.entryBuyPrice * 1.003 && actualSell >= h.targetSellPrice * 0.975;
        nextState = applyFlipOutcomeUpdate(nextState, {
          itemId: h.itemId,
          itemFamily: h.itemFamily,
          outcome: win,
          features: h.features,
          isUserFeedback: false,
          absErrorPct,
          nowTs,
        });
        changed = true;
        continue;
      }
    }
    remaining.push(h);
  }

  for (const h of newHypotheses) {
    const duplicateRecent = remaining.some((r) => r.key === h.key && nowTs - r.ts < 300_000);
    if (!duplicateRecent) {
      remaining.push(h);
      changed = true;
    }
  }

  const trimmed = remaining.slice(-MAX_PENDING_HYPOTHESES);
  if (!changed) return state;
  return {
    ...nextState,
    pending: trimmed,
  };
}

export function recordUserFlipFeedback(
  state: FlipLearningState,
  candidate: {
    id: string;
    itemFamily: string;
    scoreBreakdown: {
      profit: number;
      liquidity: number;
      stability: number;
      speed: number;
      safety: number;
    };
    momentumBonusNorm?: number;
  },
  outcome: boolean,
  nowTs: number = Date.now()
): FlipLearningState {
  const b = candidate.scoreBreakdown;
  return applyFlipOutcomeUpdate(state, {
    itemId: candidate.id,
    itemFamily: candidate.itemFamily,
    outcome,
    features: {
      profit: clamp(b.profit / 100, 0, 1),
      liquidity: clamp(b.liquidity / 100, 0, 1),
      stability: clamp(b.stability / 100, 0, 1),
      speed: clamp(b.speed / 100, 0, 1),
      safety: clamp(b.safety / 100, 0, 1),
      momentum: clamp(candidate.momentumBonusNorm ?? 0.5, 0, 1),
    },
    isUserFeedback: true,
    nowTs,
  });
}

export function summarizeFlipBrain(state: FlipLearningState | undefined): FlipBrainSummary {
  const s = state ?? createDefaultFlipLearningState();
  const total = s.wins + s.losses;
  const winRatePct = total > 0 ? Math.round((s.wins / total) * 100) : 62;
  const forecastAccuracyPct = Math.round(clamp(100 - s.emaAbsPriceErrorPct, 50, 99.5));

  const keys = Object.keys(DEFAULT_WEIGHTS) as Array<keyof LearnedFeatureWeights>;
  let bestKey: keyof LearnedFeatureWeights = 'profit';
  let bestVal = -Infinity;
  for (const k of keys) {
    if (s.weights[k] > bestVal) {
      bestVal = s.weights[k];
      bestKey = k;
    }
  }

  return {
    generation: s.generation,
    winRatePct,
    forecastAccuracyPct,
    dominantFactorLabel: s.generation === 0 ? 'Cân bằng mặc định' : FACTOR_LABELS[bestKey],
    totalSamplesLearned: total,
  };
}

// ============================================================
// 3. Online Self-Learning Upgrade Advisor Brain
// ============================================================

export function createDefaultAdvisorLearningState(): AdvisorLearningState {
  return {
    version: 3,
    generation: 0,
    completedRecIds: [],
    dismissedRecIds: [],
    helpfulCounts: {},
    pillarAffinities: {
      skills: 1.0,
      mp: 1.0,
      collections_minions: 1.0,
      combat_slayer_cata: 1.0,
      mining_garden: 1.0,
      foundations_xp: 1.0,
    },
    profileSnapshots: [],
    recentQueries: [],
    lastUpdated: 0,
  };
}

export function loadAdvisorLearningState(): AdvisorLearningState {
  if (!hasLocalStorage()) return createDefaultAdvisorLearningState();
  try {
    const raw = window.localStorage.getItem(ADVISOR_BRAIN_KEY);
    if (!raw) return createDefaultAdvisorLearningState();
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 3) return createDefaultAdvisorLearningState();
    const base = createDefaultAdvisorLearningState();
    return {
      ...base,
      ...parsed,
      completedRecIds: Array.isArray(parsed.completedRecIds) ? parsed.completedRecIds : [],
      dismissedRecIds: Array.isArray(parsed.dismissedRecIds) ? parsed.dismissedRecIds : [],
      helpfulCounts:
        parsed.helpfulCounts && typeof parsed.helpfulCounts === 'object' ? parsed.helpfulCounts : {},
      pillarAffinities: {
        ...base.pillarAffinities,
        ...(parsed.pillarAffinities && typeof parsed.pillarAffinities === 'object'
          ? parsed.pillarAffinities
          : {}),
      },
      profileSnapshots: Array.isArray(parsed.profileSnapshots)
        ? parsed.profileSnapshots.slice(-MAX_PROFILE_SNAPSHOTS)
        : [],
      recentQueries: Array.isArray(parsed.recentQueries)
        ? parsed.recentQueries.slice(0, MAX_RECENT_QUERIES)
        : [],
    };
  } catch {
    return createDefaultAdvisorLearningState();
  }
}

export function saveAdvisorLearningState(state: AdvisorLearningState): void {
  if (!hasLocalStorage()) return;
  try {
    window.localStorage.setItem(ADVISOR_BRAIN_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function resetAdvisorLearningState(): AdvisorLearningState {
  const fresh = createDefaultAdvisorLearningState();
  if (hasLocalStorage()) {
    try {
      window.localStorage.removeItem(ADVISOR_BRAIN_KEY);
    } catch {
      // ignore
    }
  }
  return fresh;
}

export function recordAdvisorFeedback(
  state: AdvisorLearningState,
  recId: string,
  pillar: string | null,
  action: 'complete' | 'helpful' | 'dismiss' | 'restore',
  nowTs: number = Date.now()
): AdvisorLearningState {
  const completed = new Set(state.completedRecIds);
  const dismissed = new Set(state.dismissedRecIds);
  const helpful = { ...state.helpfulCounts };
  const affinities = { ...state.pillarAffinities };

  if (action === 'complete') {
    completed.add(recId);
    dismissed.delete(recId);
    if (pillar) {
      affinities[pillar] = round2(clamp((affinities[pillar] ?? 1.0) + 0.08, 0.75, 1.35));
    }
  } else if (action === 'helpful') {
    helpful[recId] = (helpful[recId] ?? 0) + 1;
    if (pillar) {
      affinities[pillar] = round2(clamp((affinities[pillar] ?? 1.0) + 0.06, 0.75, 1.35));
    }
  } else if (action === 'dismiss') {
    dismissed.add(recId);
    completed.delete(recId);
    if (pillar) {
      affinities[pillar] = round2(clamp((affinities[pillar] ?? 1.0) - 0.07, 0.75, 1.35));
    }
  } else if (action === 'restore') {
    completed.delete(recId);
    dismissed.delete(recId);
  }

  return {
    ...state,
    generation: state.generation + 1,
    completedRecIds: [...completed],
    dismissedRecIds: [...dismissed],
    helpfulCounts: helpful,
    pillarAffinities: affinities,
    lastUpdated: nowTs,
  };
}

export function recordProfileVelocitySnapshot(
  state: AdvisorLearningState,
  profile: SyncedPlayerProfile | null | undefined,
  nowTs: number = Date.now()
): AdvisorLearningState {
  if (!profile) return state;
  const last = state.profileSnapshots[state.profileSnapshots.length - 1];
  if (last && last.uuid === profile.uuid && nowTs - last.ts < 60_000) {
    return state;
  }

  const snap: AdvisorProfileSnapshot = {
    ts: nowTs,
    uuid: profile.uuid,
    coins: Math.max(0, Math.round(profile.purse + profile.bankBalance)),
    sbXp: Math.max(0, Math.round(profile.skyblockXp)),
    mp: Math.max(0, Math.round(profile.magicalPower)),
    skillAvg: round2(profile.skillAverage || 0),
  };

  return {
    ...state,
    profileSnapshots: [...state.profileSnapshots, snap].slice(-MAX_PROFILE_SNAPSHOTS),
    lastUpdated: nowTs,
  };
}

export function computePlayerVelocity(
  state: AdvisorLearningState | undefined,
  uuid?: string
): { coinsPerHour: number | null; sbXpPerDay: number | null; sampleCount: number } {
  if (!state || state.profileSnapshots.length < 2) {
    return { coinsPerHour: null, sbXpPerDay: null, sampleCount: state?.profileSnapshots.length ?? 0 };
  }
  const list = uuid
    ? state.profileSnapshots.filter((s) => s.uuid === uuid)
    : state.profileSnapshots;
  if (list.length < 2) {
    return { coinsPerHour: null, sbXpPerDay: null, sampleCount: list.length };
  }
  const oldest = list[0];
  const latest = list[list.length - 1];
  const elapsedHours = (latest.ts - oldest.ts) / 3_600_000;
  if (elapsedHours < 0.01) {
    return { coinsPerHour: null, sbXpPerDay: null, sampleCount: list.length };
  }
  const coinsPerHour = Math.round((latest.coins - oldest.coins) / elapsedHours);
  const sbXpPerDay = Math.round(((latest.sbXp - oldest.sbXp) / elapsedHours) * 24);
  return {
    coinsPerHour: coinsPerHour > 0 ? coinsPerHour : null,
    sbXpPerDay: sbXpPerDay > 0 ? sbXpPerDay : null,
    sampleCount: list.length,
  };
}

export function recordAdvisorQuery(
  state: AdvisorLearningState,
  query: string,
  nowTs: number = Date.now()
): AdvisorLearningState {
  const clean = query.trim();
  if (clean.length < 2) return state;
  const dedup = [clean, ...state.recentQueries.filter((q) => q.toLowerCase() !== clean.toLowerCase())].slice(
    0,
    MAX_RECENT_QUERIES
  );
  return {
    ...state,
    recentQueries: dedup,
    lastUpdated: nowTs,
  };
}

// ============================================================
// 4. Global Bazaar Snapshot Ring Buffer (kept lightweight for App.tsx)
// ============================================================

export interface BazaarSnapshotEntry {
  ts: number;
  // [topBuyOrder, topSellOffer, buyVolume, sellVolume]
  items: Record<string, [number, number, number, number]>;
}

const SNAPSHOT_STORAGE_KEY = 'skyblock_bz_snapshots_v2';
const LEGACY_SNAPSHOT_STORAGE_KEY = 'skyblock_bz_snapshots_v1';
const MAX_SNAPSHOTS = 24;

export function loadBazaarSnapshots(): BazaarSnapshotEntry[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw =
      window.localStorage?.getItem(SNAPSHOT_STORAGE_KEY) ||
      window.sessionStorage?.getItem(LEGACY_SNAPSHOT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((s) => s && typeof s.ts === 'number' && s.items && typeof s.items === 'object')
      .slice(-MAX_SNAPSHOTS);
  } catch {
    return [];
  }
}

export function saveBazaarSnapshots(history: BazaarSnapshotEntry[]): void {
  try {
    if (typeof window === 'undefined') return;
    const payload = JSON.stringify(history.slice(-MAX_SNAPSHOTS));
    if (window.localStorage) {
      window.localStorage.setItem(SNAPSHOT_STORAGE_KEY, payload);
    } else if (window.sessionStorage) {
      window.sessionStorage.setItem(LEGACY_SNAPSHOT_STORAGE_KEY, payload);
    }
  } catch {
    // ignore quota errors
  }
}

export function recordBazaarSnapshot(
  bazaar: Record<string, BazaarProduct>,
  existingHistory: BazaarSnapshotEntry[] = [],
  nowTs: number = Date.now()
): BazaarSnapshotEntry[] {
  const entries = Object.values(bazaar);
  if (entries.length === 0) return existingHistory;

  const last = existingHistory[existingHistory.length - 1];
  if (last && nowTs - last.ts < 10_000) {
    return existingHistory;
  }

  const items: Record<string, [number, number, number, number]> = {};
  for (const p of entries) {
    if (p.topBuyOrder > 0 && p.topSellOffer > 0) {
      items[p.id] = [
        Math.round(p.topBuyOrder * 10) / 10,
        Math.round(p.topSellOffer * 10) / 10,
        Math.round(p.buyVolume),
        Math.round(p.sellVolume),
      ];
    }
  }
  if (Object.keys(items).length === 0) return existingHistory;

  const next = [...existingHistory, { ts: nowTs, items }];
  return next.length > MAX_SNAPSHOTS ? next.slice(next.length - MAX_SNAPSHOTS) : next;
}

// ============================================================
// 5. Autonomous Live Flip Position Tracker & Real PnL Learning
// ============================================================

export interface TrackedFlipPosition {
  id: string;
  itemId: string;
  displayName: string;
  strategyType: 'ORDER_FLIP' | 'CRAFT_FLIP' | 'NPC_FLOOR';
  itemFamily: string;
  qty: number;
  entryBuyPrice: number;
  targetSellPrice: number;
  npcSellPrice?: number | null;
  craftInputId?: string;
  craftInputQty?: number;
  createdAt: number;
  features: LearnedFeatureWeights;
}

export type FlipPositionStatus =
  | 'READY_TO_PROFIT'
  | 'UNDERCUT_BUY'
  | 'STOP_LOSS_WARN'
  | 'HOLDING';

export interface EvaluatedFlipPosition {
  position: TrackedFlipPosition;
  status: FlipPositionStatus;
  currentBuyTop: number;
  currentSellTop: number;
  unrealizedNetProfit: number;
  unrealizedRoiPct: number;
  actionHint: string;
}

const TRACKED_FLIPS_KEY = 'skyblock_ai_tracked_flips_v1';
const MAX_TRACKED_FLIPS = 12;

export function loadTrackedPositions(): TrackedFlipPosition[] {
  if (!hasLocalStorage()) return [];
  try {
    const raw = window.localStorage.getItem(TRACKED_FLIPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((p) => p && typeof p.id === 'string' && typeof p.itemId === 'string' && p.qty > 0)
      .slice(0, MAX_TRACKED_FLIPS);
  } catch {
    return [];
  }
}

export function saveTrackedPositions(list: TrackedFlipPosition[]): void {
  if (!hasLocalStorage()) return;
  try {
    window.localStorage.setItem(TRACKED_FLIPS_KEY, JSON.stringify(list.slice(0, MAX_TRACKED_FLIPS)));
  } catch {
    // ignore
  }
}

export function addTrackedPosition(
  existing: TrackedFlipPosition[],
  pos: TrackedFlipPosition
): TrackedFlipPosition[] {
  const dedup = existing.filter(
    (p) => !(p.itemId === pos.itemId && p.strategyType === pos.strategyType)
  );
  return [pos, ...dedup].slice(0, MAX_TRACKED_FLIPS);
}

export function removeTrackedPosition(
  existing: TrackedFlipPosition[],
  id: string
): TrackedFlipPosition[] {
  return existing.filter((p) => p.id !== id);
}

function computeLivePositionExit(
  pos: TrackedFlipPosition,
  bazaar: Record<string, BazaarProduct>,
  taxRate: number
): { currentBuyTop: number; currentSellTop: number; netSellUnit: number; unrealizedNetProfit: number; unrealizedRoiPct: number } {
  const prod = bazaar[pos.itemId];
  const currentBuyTop = prod?.topBuyOrder ?? 0;
  const currentSellTop = prod?.topSellOffer ?? 0;
  const bzNetSell = currentSellTop > 0 ? currentSellTop * (1 - taxRate) : 0;
  const npcFloor = pos.npcSellPrice && pos.npcSellPrice > 0 ? pos.npcSellPrice : 0;
  const netSellUnit =
    pos.strategyType === 'NPC_FLOOR' || npcFloor > bzNetSell
      ? Math.max(npcFloor, bzNetSell)
      : bzNetSell;
  const unitExit = netSellUnit > 0 ? netSellUnit : pos.targetSellPrice * (1 - taxRate);
  const costTotal = pos.entryBuyPrice * pos.qty;
  const unrealizedNetProfit = Math.round((unitExit - pos.entryBuyPrice) * pos.qty);
  const unrealizedRoiPct = costTotal > 0 ? round2((unrealizedNetProfit / costTotal) * 100) : 0;
  return { currentBuyTop, currentSellTop, netSellUnit: unitExit, unrealizedNetProfit, unrealizedRoiPct };
}

export function evaluateTrackedPositions(
  positions: TrackedFlipPosition[],
  bazaar: Record<string, BazaarProduct>,
  taxRate = 0.0125
): EvaluatedFlipPosition[] {
  return positions.map((pos) => {
    const { currentBuyTop, currentSellTop, unrealizedNetProfit, unrealizedRoiPct } =
      computeLivePositionExit(pos, bazaar, taxRate);

    const buyCheckTop =
      pos.strategyType === 'CRAFT_FLIP' && pos.craftInputId
        ? bazaar[pos.craftInputId]?.topBuyOrder ?? 0
        : currentBuyTop;
    const entryUnitBuy =
      pos.strategyType === 'CRAFT_FLIP' && pos.craftInputQty
        ? pos.entryBuyPrice / Math.max(1, pos.craftInputQty)
        : pos.entryBuyPrice;

    let status: FlipPositionStatus = 'HOLDING';
    let actionHint = 'Giữ lệnh — vẫn đang đứng đầu sổ lệnh.';

    if (unrealizedRoiPct <= -3.5) {
      status = 'STOP_LOSS_WARN';
      actionHint = `Cảnh báo giảm ${unrealizedRoiPct}% so với vốn — cân nhắc hạ giá hoặc xả NPC nếu có.`;
    } else if (pos.strategyType === 'NPC_FLOOR' || unrealizedNetProfit > 0 && currentSellTop >= pos.targetSellPrice * 0.995) {
      status = 'READY_TO_PROFIT';
      actionHint =
        pos.strategyType === 'NPC_FLOOR'
          ? 'Sẵn sàng xả thẳng NPC nhận lãi chắc chắn!'
          : `Đạt vùng chốt lời (+${unrealizedRoiPct}%) — đặt/xả Sell Offer ngay.`;
    } else if (buyCheckTop > entryUnitBuy + 0.2) {
      status = 'UNDERCUT_BUY';
      actionHint = `Bị đè giá Buy Order (+${(buyCheckTop - entryUnitBuy).toFixed(1)}c) — nâng lên ${(buyCheckTop + 0.1).toFixed(1)}c để khớp nhanh.`;
    }

    return {
      position: pos,
      status,
      currentBuyTop,
      currentSellTop,
      unrealizedNetProfit,
      unrealizedRoiPct,
      actionHint,
    };
  });
}

export function closeTrackedPositionAndLearn(
  state: FlipLearningState,
  pos: TrackedFlipPosition,
  bazaar: Record<string, BazaarProduct>,
  taxRate = 0.0125,
  nowTs: number = Date.now()
): { nextState: FlipLearningState; realizedProfit: number; realizedRoiPct: number; outcome: boolean } {
  const { netSellUnit, unrealizedNetProfit, unrealizedRoiPct } = computeLivePositionExit(
    pos,
    bazaar,
    taxRate
  );
  const outcome = unrealizedNetProfit > 0;
  const absErrorPct =
    pos.targetSellPrice > 0
      ? clamp(Math.abs(netSellUnit - pos.targetSellPrice) / pos.targetSellPrice * 100, 0, 80)
      : 0;

  const updated = recordUserFlipFeedback(
    state,
    {
      id: pos.itemId,
      itemFamily: pos.itemFamily,
      scoreBreakdown: {
        profit: Math.round(pos.features.profit * 100),
        liquidity: Math.round(pos.features.liquidity * 100),
        stability: Math.round(pos.features.stability * 100),
        speed: Math.round(pos.features.speed * 100),
        safety: Math.round(pos.features.safety * 100),
      },
      momentumBonusNorm: pos.features.momentum,
    },
    outcome,
    nowTs
  );

  const nextEma =
    state.autonomousEvaluations + state.userFeedbackCount === 0
      ? absErrorPct
      : state.emaAbsPriceErrorPct * 0.8 + absErrorPct * 0.2;

  return {
    nextState: {
      ...updated,
      emaAbsPriceErrorPct: round2(nextEma),
    },
    realizedProfit: unrealizedNetProfit,
    realizedRoiPct: unrealizedRoiPct,
    outcome,
  };
}

// ============================================================
// 6. Auto-Detect Completed Advisor Milestones from Live Profile
// ============================================================

export function autoDetectCompletedAdvisorRecs(
  state: AdvisorLearningState,
  profile: SyncedPlayerProfile | null | undefined
): { nextState: AdvisorLearningState; newlyCompletedIds: string[] } {
  if (!profile) return { nextState: state, newlyCompletedIds: [] };

  const sk = (k: string) => profile.skills.find((s) => s.key.toLowerCase() === k)?.level ?? 0;
  const sl = (k: string) => profile.slayers.find((s) => s.key.toLowerCase() === k)?.level ?? 0;
  const colTier = (k: string) => profile.collectionTiers?.[k.toUpperCase()] ?? 0;
  const completed = new Set(state.completedRecIds);

  const checks: Array<{ id: string; pillar: string; done: boolean }> = [
    { id: 'booster-cookie', pillar: 'foundations_xp', done: Boolean(profile.cookieBuffActive) },
    { id: 'enchanting-60', pillar: 'skills', done: sk('enchanting') >= 60 },
    { id: 'mp-upgrade', pillar: 'mp', done: profile.magicalPower >= 700 },
    { id: 'minion-slots-redstone', pillar: 'collections_minions', done: profile.uniqueMinionsCount >= 22 },
    { id: 'fairy-souls-xp', pillar: 'foundations_xp', done: profile.fairySoulsCollected >= 220 },
    { id: 'combat-cata-24', pillar: 'combat_slayer_cata', done: sk('combat') >= 24 && profile.catacombsLevel >= 24 },
    { id: 'hotm-powder-path', pillar: 'mining_garden', done: profile.hotmLevel >= 7 && profile.gemstonePowder >= 2_000_000 },
    { id: 'garden-farming-fast', pillar: 'mining_garden', done: profile.gardenLevel >= 12 && sk('farming') >= 40 },
    {
      id: 'slayer-milestones',
      pillar: 'combat_slayer_cata',
      done: sl('zombie') >= 7 && sl('spider') >= 6 && sl('wolf') >= 6,
    },
    { id: 'alchemy-50', pillar: 'skills', done: sk('alchemy') >= 50 },
    { id: 'carpentry-craft-flip', pillar: 'skills', done: sk('carpentry') >= 40 },
    { id: 'collection-redstone-bag', pillar: 'collections_minions', done: colTier('REDSTONE') >= 16 },
  ];

  let next = state;
  const newlyCompletedIds: string[] = [];
  for (const c of checks) {
    if (c.done && !completed.has(c.id)) {
      next = recordAdvisorFeedback(next, c.id, c.pillar, 'complete');
      newlyCompletedIds.push(c.id);
    }
  }
  return { nextState: next, newlyCompletedIds };
}
