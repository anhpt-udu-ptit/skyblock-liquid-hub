import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeOrderBookMicrostructure,
  autoDetectCompletedAdvisorRecs,
  closeTrackedPositionAndLearn,
  createDefaultAdvisorLearningState,
  createDefaultFlipLearningState,
  evaluateAndLearnFromMarket,
  evaluateTrackedPositions,
  forecastPriceHolt,
  recordAdvisorFeedback,
  recordUserFlipFeedback,
} from '../src/lib/aiSelfLearning.ts';
import { buildAiFlipPlan, computeAutopilotConfig } from '../src/lib/bazaarAiPredictor.ts';
import {
  analyzePlayerUpgrades,
  answerUpgradeQuestion,
  STAGE_PRESETS,
  synthesizeDirectAiAnswer,
} from '../src/lib/aiUpgradeAdvisor.ts';

function makeProduct(overrides) {
  return {
    id: 'TEST_ITEM',
    buyPrice: 1000,
    sellPrice: 900,
    buyVolume: 5000,
    sellVolume: 5000,
    buyOrders: 20,
    sellOrders: 20,
    buyMovingWeek: 500_000,
    sellMovingWeek: 500_000,
    buySummaryCount: 5,
    sellSummaryCount: 5,
    topSellOffer: 1000,
    topBuyOrder: 900,
    margin: 100,
    lastUpdated: Date.now(),
    ...overrides,
  };
}

test('forecastPriceHolt dự báo đúng xu hướng tăng/giảm và kẹp biên ±18%', () => {
  const t0 = 1_000_000;
  const up = forecastPriceHolt([
    { ts: t0, price: 100 },
    { ts: t0 + 60_000, price: 102 },
    { ts: t0 + 120_000, price: 104 },
    { ts: t0 + 180_000, price: 106 },
  ], 15);
  assert.ok(up.forecastPrice > 106);
  assert.ok(up.forecastPrice <= 106 * 1.18 + 0.2);
  assert.ok(up.slopePctPerMin > 0);

  const down = forecastPriceHolt([
    { ts: t0, price: 100 },
    { ts: t0 + 60_000, price: 96 },
    { ts: t0 + 120_000, price: 92 },
    { ts: t0 + 180_000, price: 88 },
  ], 15);
  assert.ok(down.forecastPrice < 88);
  assert.ok(down.forecastPrice >= 88 * 0.82 - 0.2);
});

test('analyzeOrderBookMicrostructure phát hiện tường lệnh ảo 1 món lệch >8% và tính OBI', () => {
  const trap = analyzeOrderBookMicrostructure(
    makeProduct({
      topBuyOrder: 1200,
      secondBuyOrder: 1000,
      topBuyWallQty: 1,
      top5BuyDepth: 5000,
      top5SellDepth: 1000,
    })
  );
  assert.equal(trap.spoofBuyWall, true);
  assert.equal(trap.spoofTrapDetected, true);
  assert.ok(trap.obi > 0.5);

  const clean = analyzeOrderBookMicrostructure(
    makeProduct({
      topBuyOrder: 1005,
      secondBuyOrder: 1000,
      topBuyWallQty: 500,
      topSellOffer: 1050,
      secondSellOffer: 1060,
      topSellWallQty: 500,
      top5BuyDepth: 2000,
      top5SellDepth: 2000,
    })
  );
  assert.equal(clean.spoofTrapDetected, false);
  assert.equal(clean.obi, 0);
});

test('evaluateAndLearnFromMarket tự chấm Thắng/Thua và recordUserFlipFeedback dịch chuyển xác suất thắng', () => {
  const t0 = 1_000_000;
  let brain = createDefaultFlipLearningState();

  const bazaarInit = {
    GOOD_ITEM: makeProduct({ id: 'GOOD_ITEM', topBuyOrder: 900, topSellOffer: 1100, buyPrice: 1100, sellPrice: 900 }),
    BAD_ITEM: makeProduct({ id: 'BAD_ITEM', topBuyOrder: 900, topSellOffer: 1100, buyPrice: 1100, sellPrice: 900 }),
  };

  const plan0 = buildAiFlipPlan(bazaarInit, undefined, {
    budget: 2_000_000,
    taxRate: 0.0125,
    riskProfile: 'balanced',
    learningState: brain,
  });
  assert.ok(plan0.pendingHypotheses.length > 0);

  // Autonomous evaluation after 60s: GOOD_ITEM holds price, BAD_ITEM crashes
  const hyps = [
    {
      key: 'ORDER_FLIP:GOOD_ITEM',
      itemId: 'GOOD_ITEM',
      itemFamily: 'MINING',
      entryBuyPrice: 900,
      targetSellPrice: 1100,
      predictedSell15m: 1100,
      taxRate: 0.0125,
      ts: t0,
      features: { profit: 0.8, liquidity: 0.7, stability: 0.8, speed: 0.7, safety: 0.8, momentum: 0.6 },
    },
    {
      key: 'ORDER_FLIP:BAD_ITEM',
      itemId: 'BAD_ITEM',
      itemFamily: 'SLAYER',
      entryBuyPrice: 900,
      targetSellPrice: 1100,
      predictedSell15m: 1100,
      taxRate: 0.0125,
      ts: t0,
      features: { profit: 0.9, liquidity: 0.4, stability: 0.4, speed: 0.5, safety: 0.3, momentum: 0.3 },
    },
  ];
  brain = { ...brain, pending: hyps };
  const bazaarNext = {
    GOOD_ITEM: makeProduct({ id: 'GOOD_ITEM', topBuyOrder: 910, topSellOffer: 1110, buyPrice: 1110, sellPrice: 910 }),
    BAD_ITEM: makeProduct({ id: 'BAD_ITEM', topBuyOrder: 700, topSellOffer: 780, buyPrice: 780, sellPrice: 700 }),
  };

  brain = evaluateAndLearnFromMarket(bazaarNext, brain, [], t0 + 60_000, 25_000);
  assert.equal(brain.generation, 2);
  assert.equal(brain.wins, 1);
  assert.equal(brain.losses, 1);

  // User feedback strongly reinforces GOOD_ITEM and penalizes BAD_ITEM
  const sampleScore = { profit: 75, liquidity: 70, stability: 80, speed: 70, safety: 80 };
  brain = recordUserFlipFeedback(brain, { id: 'GOOD_ITEM', itemFamily: 'MINING', scoreBreakdown: sampleScore }, true);
  brain = recordUserFlipFeedback(brain, { id: 'BAD_ITEM', itemFamily: 'SLAYER', scoreBreakdown: sampleScore }, false);

  const planAfter = buildAiFlipPlan(bazaarInit, undefined, {
    budget: 2_000_000,
    taxRate: 0.0125,
    riskProfile: 'balanced',
    learningState: brain,
  });
  const good = planAfter.rankings.find((r) => r.id === 'GOOD_ITEM');
  const bad = planAfter.rankings.find((r) => r.id === 'BAD_ITEM');
  assert.ok(good && bad);
  assert.ok(good.winProbabilityPct > bad.winProbabilityPct);
  assert.ok(good.learnedScoreDelta > bad.learnedScoreDelta);
});

test('AI Cố Vấn v3 tự học từ feedback và trả lời ngữ nghĩa tiếng Việt tự nhiên', () => {
  const state = { ...STAGE_PRESETS[1].state, focusGoal: 'balanced' };
  let brain = createDefaultAdvisorLearningState();

  const before = analyzePlayerUpgrades(state, null, undefined, { learning: brain });
  const firstId = before.recommendations[0].id;
  const firstPillar = before.recommendations[0].pillar;

  brain = recordAdvisorFeedback(brain, firstId, firstPillar, 'complete');
  const after = analyzePlayerUpgrades(state, null, undefined, { learning: brain });
  assert.equal(after.brainSummary.generation, 1);
  assert.equal(after.brainSummary.completedCount, 1);
  assert.notEqual(after.recommendations[0].id, firstId);
  assert.equal(after.recommendations.find((r) => r.id === firstId)?.completedByUser, true);

  const statAnswer = answerUpgradeQuestion('strength them bao nhieu', state, after);
  assert.ok(statAnswer.some((m) => m.id === 'stat-strength'));

  const bitAnswer = answerUpgradeQuestion('cach nhan nhieu bit', state, after);
  assert.ok(bitAnswer.some((m) => m.sourceType === 'Cookie & Bits'));

  const direct = synthesizeDirectAiAnswer('lam sao kiem tien nhanh', state, after);
  assert.ok(direct && direct.includes(`SB Lv.${state.skyblockLevel}`));
  assert.equal(after.autoActionPlan.length, 3);
  assert.equal(after.autoActionPlan[0].stepNumber, 1);
});

test('AI v4: Autopilot, Ensemble 3/3, Tracked Position auto-learn & Advisor auto-detect', () => {
  const bazaar = {
    ENCHANTED_DIAMOND: makeProduct({
      id: 'ENCHANTED_DIAMOND',
      topBuyOrder: 1000,
      topSellOffer: 1120,
      buyPrice: 1120,
      sellPrice: 1000,
      buyVolume: 5000,
      sellVolume: 2000,
    }),
  };

  const mockProfile = {
    username: 'AutoUser',
    uuid: 'u1',
    avatarUrl: '',
    profileId: 'p1',
    profileName: 'Apple',
    gameMode: null,
    skyblockLevel: 150,
    skyblockXp: 15000,
    purse: 20_000_000,
    bankBalance: 80_000_000,
    networthNormal: 500_000_000,
    networthLiquid: 100_000_000,
    cookieBuffActive: true,
    magicalPower: 720,
    selectedPower: 'sighted',
    skillAverage: 38,
    skills: [
      { key: 'enchanting', label: 'Enchanting', level: 60, maxLevel: 60, progress: 0, xp: 111_672_425 },
      { key: 'combat', label: 'Combat', level: 30, maxLevel: 60, progress: 0, xp: 10_000_000 },
    ],
    catacombsLevel: 26,
    selectedDungeonClass: 'mage',
    secretsFound: 1500,
    slayers: [],
    hotmLevel: 7,
    mithrilPowder: 2_500_000,
    gemstonePowder: 3_000_000,
    glacitePowder: 0,
    gardenLevel: 10,
    chocolate: 0,
    fairySoulsCollected: 230,
    fairySoulsTotal: 242,
    uniqueMinionsCount: 24,
    apiFlags: { skills: true, collections: true, inventories: true, museum: true },
    syncedAt: '2026-12-22T00:00:00.000Z',
  };

  const ap = computeAutopilotConfig(bazaar, mockProfile, null, createDefaultFlipLearningState());
  assert.equal(ap.budget, 85_000_000);
  assert.equal(ap.maxSlots, 4);

  const plan = buildAiFlipPlan(bazaar, undefined, { budget: ap.budget, taxRate: 0.0125, riskProfile: 'balanced' });
  assert.ok(plan.rankings.length > 0);
  assert.ok(plan.rankings[0].ensembleVotes >= 0 && plan.rankings[0].ensembleVotes <= 3);
  assert.ok(Array.isArray(plan.rankings[0].ensembleBadges));

  const pos = {
    id: 'ORDER_FLIP:ENCHANTED_DIAMOND',
    itemId: 'ENCHANTED_DIAMOND',
    displayName: 'Enchanted Diamond',
    strategyType: 'ORDER_FLIP',
    itemFamily: 'MINING',
    qty: 10,
    entryBuyPrice: 1000,
    targetSellPrice: 1120,
    createdAt: Date.now(),
    features: { profit: 0.8, liquidity: 0.8, stability: 0.8, speed: 0.8, safety: 0.8, momentum: 0.6 },
  };
  const evals = evaluateTrackedPositions([pos], bazaar, 0.0125);
  assert.equal(evals[0].status, 'READY_TO_PROFIT');
  assert.ok(evals[0].unrealizedNetProfit > 0);

  const closed = closeTrackedPositionAndLearn(createDefaultFlipLearningState(), pos, bazaar, 0.0125);
  assert.equal(closed.outcome, true);
  assert.equal(closed.nextState.generation, 1);

  const detected = autoDetectCompletedAdvisorRecs(createDefaultAdvisorLearningState(), mockProfile);
  assert.ok(detected.newlyCompletedIds.includes('booster-cookie'));
  assert.ok(detected.newlyCompletedIds.includes('enchanting-60'));
  assert.ok(detected.newlyCompletedIds.includes('mp-upgrade'));
  assert.ok(detected.nextState.generation >= 3);
});
