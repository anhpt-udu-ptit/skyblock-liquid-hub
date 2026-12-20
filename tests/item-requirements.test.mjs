import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkBazaarItemEligibility,
  DEFAULT_PLAYER_LEVELS,
} from '../src/lib/itemRequirements.ts';
import { computeBazaarFlips } from '../src/lib/bazaarFlip.ts';
import { buildAiFlipPlan } from '../src/lib/bazaarAiPredictor.ts';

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
    marginPct: 11.1,
    lastUpdated: Date.now(),
    ...overrides,
  };
}

test('ESSENCE_* bị chặn khi Catacombs < 20 và mở khi >= 20', () => {
  const low = checkBazaarItemEligibility('ESSENCE_GOLD', undefined, {
    ...DEFAULT_PLAYER_LEVELS,
    catacombs: 15,
  });
  assert.equal(low.eligible, false);
  assert.ok(low.reasons[0].includes('Catacombs Lv.20'));

  const ok = checkBazaarItemEligibility('ESSENCE_GOLD', undefined, {
    ...DEFAULT_PLAYER_LEVELS,
    catacombs: 20,
  });
  assert.equal(ok.eligible, true);
});

test('checkBazaarItemEligibility kiểm tra SKILL, HOTM, GARDEN_LEVEL, SLAYER và ANY_OF', () => {
  const meta = {
    id: 'TEST_REQ',
    name: 'Test Req',
    requirements: [
      { type: 'SKILL', skill: 'FARMING', level: 25 },
      { type: 'HEART_OF_THE_MOUNTAIN', tier: 5 },
      { type: 'GARDEN_LEVEL', level: 7 },
      { type: 'SLAYER', slayer_boss_type: 'spider', level: 4 },
    ],
  };

  const fail = checkBazaarItemEligibility('TEST_REQ', meta, {
    ...DEFAULT_PLAYER_LEVELS,
    farming: 10,
    hotm: 2,
    garden: 1,
    slayers: { spider: 1 },
  });
  assert.equal(fail.eligible, false);
  assert.equal(fail.reasons.length, 4);

  const pass = checkBazaarItemEligibility('TEST_REQ', meta, {
    ...DEFAULT_PLAYER_LEVELS,
    farming: 25,
    hotm: 5,
    garden: 7,
    slayers: { spider: 4 },
  });
  assert.equal(pass.eligible, true);

  const anyOfMeta = {
    id: 'BEACON_2',
    name: 'Beacon II',
    requirements: [
      {
        type: 'ANY_OF',
        requirements: [
          { type: 'HEART_OF_THE_MOUNTAIN', tier: 5 },
          { type: 'PROFILE_TYPE', profile_type: 'ISLAND' },
        ],
      },
    ],
  };
  assert.equal(
    checkBazaarItemEligibility('BEACON_2', anyOfMeta, { ...DEFAULT_PLAYER_LEVELS, hotm: 0 }).eligible,
    true
  );
});

test('computeBazaarFlips và buildAiFlipPlan lọc đúng đồ thiếu cấp độ khi onlyEligible = true', () => {
  const bazaar = {
    ESSENCE_GOLD: makeProduct({ id: 'ESSENCE_GOLD', topSellOffer: 1200, topBuyOrder: 900, buyPrice: 1200, sellPrice: 900 }),
    ENCHANTED_COAL: makeProduct({ id: 'ENCHANTED_COAL', topSellOffer: 1100, topBuyOrder: 950, buyPrice: 1100, sellPrice: 950 }),
  };

  const lowLevels = { ...DEFAULT_PLAYER_LEVELS, catacombs: 0 };
  const bzLow = computeBazaarFlips(bazaar, undefined, {
    budget: 1_000_000,
    minWeeklyVolume: 10_000,
    taxRate: 0.0125,
    sortBy: 'profit',
    hideManipulated: true,
    onlyEligible: true,
    playerLevels: lowLevels,
  });
  assert.equal(bzLow.stats.filteredByLevelCount, 1);
  assert.equal(bzLow.candidates.some((c) => c.id === 'ESSENCE_GOLD'), false);
  assert.equal(bzLow.candidates.some((c) => c.id === 'ENCHANTED_COAL'), true);

  const aiLow = buildAiFlipPlan(bazaar, undefined, {
    budget: 1_000_000,
    taxRate: 0.0125,
    riskProfile: 'balanced',
    maxSlots: 3,
    onlyEligible: true,
    playerLevels: lowLevels,
  });
  assert.equal(aiLow.filteredByLevelCount, 1);
  assert.equal(aiLow.rankings.some((r) => r.id === 'ESSENCE_GOLD'), false);

  const aiHigh = buildAiFlipPlan(bazaar, undefined, {
    budget: 1_000_000,
    taxRate: 0.0125,
    riskProfile: 'balanced',
    maxSlots: 3,
    onlyEligible: true,
    playerLevels: { ...DEFAULT_PLAYER_LEVELS, catacombs: 25 },
  });
  assert.equal(aiHigh.filteredByLevelCount, 0);
  assert.equal(aiHigh.rankings.some((r) => r.id === 'ESSENCE_GOLD'), true);
});
