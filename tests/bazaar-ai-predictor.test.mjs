import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAiFlipPlan,
  predictAiBazaarFlips,
} from '../src/lib/bazaarAiPredictor.ts';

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

test('predictAiBazaarFlips xếp hạng item ổn định thanh khoản cao trên item bị thao túng', () => {
  const bazaar = {
    STABLE_GEM: makeProduct({
      id: 'STABLE_GEM',
      buyPrice: 1000,
      sellPrice: 900,
      topSellOffer: 1005,
      topBuyOrder: 895,
      buyOrders: 35,
      sellOrders: 30,
      buyMovingWeek: 800_000,
      sellMovingWeek: 750_000,
    }),
    MANIP_ITEM: makeProduct({
      id: 'MANIP_ITEM',
      buyPrice: 1000,
      sellPrice: 900,
      topSellOffer: 3000,
      topBuyOrder: 400,
      buyOrders: 1,
      sellOrders: 1,
      buyMovingWeek: 150_000,
      sellMovingWeek: 150_000,
    }),
  };

  const rankings = predictAiBazaarFlips(bazaar, undefined, {
    budget: 5_000_000,
    taxRate: 0.0125,
    riskProfile: 'balanced',
  });

  assert.equal(rankings[0].id, 'STABLE_GEM');
  assert.ok(rankings[0].aiScore > rankings[1].aiScore);
  assert.equal(rankings[1].isManipulated, true);
  assert.ok(rankings[1].warnings.length > 0);
});

test('predictAiBazaarFlips cộng điểm catalyst khi Mayor hiện tại là Marina', () => {
  const bazaar = {
    SHARK_FIN: makeProduct({
      id: 'SHARK_FIN',
      buyPrice: 5000,
      sellPrice: 4400,
      topSellOffer: 5000,
      topBuyOrder: 4400,
      buyMovingWeek: 200_000,
      sellMovingWeek: 200_000,
    }),
  };

  const withoutMayor = predictAiBazaarFlips(bazaar, undefined, {
    budget: 5_000_000,
    taxRate: 0.0125,
    riskProfile: 'balanced',
    election: null,
  });
  const withMarina = predictAiBazaarFlips(bazaar, undefined, {
    budget: 5_000_000,
    taxRate: 0.0125,
    riskProfile: 'balanced',
    election: { year: 1, mayorName: 'Marina', mayorKey: 'marina', mayorPerks: [] },
  });

  assert.ok(withMarina[0].aiScore > withoutMayor[0].aiScore);
  assert.ok(withMarina[0].mayorCatalyst && withMarina[0].mayorCatalyst.includes('Marina'));
});

test('khẩu vị safe và aggressive cho điểm khác nhau giữa item ROI cao vs thanh khoản cao', () => {
  const bazaar = {
    HIGH_VOL_LOW_ROI: makeProduct({
      id: 'HIGH_VOL_LOW_ROI',
      buyPrice: 1020,
      sellPrice: 1000,
      topSellOffer: 1020,
      topBuyOrder: 1000,
      buyMovingWeek: 5_000_000,
      sellMovingWeek: 5_000_000,
      buyOrders: 40,
      sellOrders: 40,
    }),
    LOW_VOL_HIGH_ROI: makeProduct({
      id: 'LOW_VOL_HIGH_ROI',
      buyPrice: 1500,
      sellPrice: 1000,
      topSellOffer: 1500,
      topBuyOrder: 1000,
      buyMovingWeek: 120_000,
      sellMovingWeek: 120_000,
      buyOrders: 6,
      sellOrders: 6,
    }),
  };

  const safe = predictAiBazaarFlips(bazaar, undefined, {
    budget: 2_000_000,
    taxRate: 0.0125,
    riskProfile: 'safe',
  });
  const aggressive = predictAiBazaarFlips(bazaar, undefined, {
    budget: 2_000_000,
    taxRate: 0.0125,
    riskProfile: 'aggressive',
  });

  const safeLowVol = safe.find((x) => x.id === 'LOW_VOL_HIGH_ROI');
  const aggLowVol = aggressive.find((x) => x.id === 'LOW_VOL_HIGH_ROI');
  assert.ok(aggLowVol.aiScore > safeLowVol.aiScore);
});

test('buildAiFlipPlan phân bổ vốn không vượt quá budget và tôn trọng maxSlots', () => {
  const bazaar = {
    ITEM_A: makeProduct({ id: 'ITEM_A', topSellOffer: 1100, topBuyOrder: 950, buyPrice: 1100, sellPrice: 950 }),
    ITEM_B: makeProduct({ id: 'ITEM_B', topSellOffer: 2200, topBuyOrder: 1900, buyPrice: 2200, sellPrice: 1900 }),
    ITEM_C: makeProduct({ id: 'ITEM_C', topSellOffer: 5500, topBuyOrder: 4800, buyPrice: 5500, sellPrice: 4800 }),
    ITEM_D: makeProduct({ id: 'ITEM_D', topSellOffer: 800, topBuyOrder: 700, buyPrice: 800, sellPrice: 700 }),
  };

  const budget = 1_000_000;
  const plan = buildAiFlipPlan(bazaar, undefined, {
    budget,
    taxRate: 0.0125,
    riskProfile: 'balanced',
    maxSlots: 3,
  });

  assert.ok(plan.allocations.length <= 3);
  assert.ok(plan.allocations.length > 0);
  assert.ok(plan.totalAllocated <= budget);
  assert.ok(plan.totalExpectedProfit > 0);
});
