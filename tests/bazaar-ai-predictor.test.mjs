import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAiFlipPlan,
  computeItemMomentum,
  CRAFT_FLIP_RULES,
  predictAiBazaarFlips,
  predictCraftArbitrageFlips,
  recordBazaarSnapshot,
} from '../src/lib/bazaarAiPredictor.ts';
import { DEFAULT_PLAYER_LEVELS } from '../src/lib/itemRequirements.ts';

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
  assert.ok(plan.projections.threeHours >= plan.projections.oneHour);
  assert.ok(plan.projections.dailyConservative >= plan.projections.threeHours);
});

test('recordBazaarSnapshot và computeItemMomentum phát hiện xu hướng tăng / giảm', () => {
  const t0 = 1_000_000;
  const p0 = makeProduct({ id: 'RUBY_ITEM', topBuyOrder: 1000, topSellOffer: 1100, buyVolume: 5000, sellVolume: 5000 });
  const hist1 = recordBazaarSnapshot({ RUBY_ITEM: p0 }, [], t0);
  assert.equal(hist1.length, 1);

  const p1 = makeProduct({ id: 'RUBY_ITEM', topBuyOrder: 1050, topSellOffer: 1160, buyVolume: 6000, sellVolume: 4800 });
  const hist2 = recordBazaarSnapshot({ RUBY_ITEM: p1 }, hist1, t0 + 30_000);
  assert.equal(hist2.length, 2);

  const up = computeItemMomentum('RUBY_ITEM', p1, hist2);
  assert.equal(up.trendTag, 'UPTREND');
  assert.ok(up.sellDeltaPct > 1.5);

  const pDown = makeProduct({ id: 'RUBY_ITEM', topBuyOrder: 900, topSellOffer: 1020, buyVolume: 3000, sellVolume: 8000 });
  const hist3 = recordBazaarSnapshot({ RUBY_ITEM: pDown }, hist2, t0 + 60_000);
  const down = computeItemMomentum('RUBY_ITEM', pDown, hist3);
  assert.equal(down.trendTag, 'DOWNTREND');
  assert.ok(down.sellDeltaPct < -2.5);
});

test('predictAiBazaarFlips phát hiện sàn NPC bảo vệ và NPC Floor Arbitrage', () => {
  const bazaar = {
    NPC_GEM: makeProduct({
      id: 'NPC_GEM',
      buyPrice: 1100,
      sellPrice: 950,
      topSellOffer: 1100,
      topBuyOrder: 950,
      buyMovingWeek: 500_000,
      sellMovingWeek: 500_000,
    }),
  };
  const liveItems = new Map([
    ['NPC_GEM', { id: 'NPC_GEM', name: 'NPC Gem', npcSellPrice: 1000 }],
  ]);

  const results = predictAiBazaarFlips(bazaar, liveItems, {
    budget: 2_000_000,
    taxRate: 0.0125,
    riskProfile: 'safe',
    strategy: 'npc-safe',
  });

  assert.equal(results.length, 1);
  assert.equal(results[0].strategyType, 'NPC_FLOOR');
  assert.equal(results[0].npcFloorProtected, true);
  assert.equal(results[0].sellOfferPrice, 1000);
});

test('predictCraftArbitrageFlips tính đúng Craft-Flip 160x Cobblestone và tôn trọng bộ lọc cấp độ', () => {
  const bazaar = {
    COBBLESTONE: makeProduct({
      id: 'COBBLESTONE',
      topBuyOrder: 2,
      topSellOffer: 2.2,
      buyPrice: 2.2,
      sellPrice: 2,
      buyMovingWeek: 5_000_000,
      sellMovingWeek: 5_000_000,
    }),
    ENCHANTED_COBBLESTONE: makeProduct({
      id: 'ENCHANTED_COBBLESTONE',
      topBuyOrder: 400,
      topSellOffer: 450,
      buyPrice: 450,
      sellPrice: 400,
      buyMovingWeek: 500_000,
      sellMovingWeek: 500_000,
    }),
    ROUGH_RUBY_GEM: makeProduct({
      id: 'ROUGH_RUBY_GEM',
      topBuyOrder: 3,
      topSellOffer: 3.2,
      buyPrice: 3.2,
      sellPrice: 3,
      buyMovingWeek: 5_000_000,
      sellMovingWeek: 5_000_000,
    }),
    FLAWED_RUBY_GEM: makeProduct({
      id: 'FLAWED_RUBY_GEM',
      topBuyOrder: 300,
      topSellOffer: 360,
      buyPrice: 360,
      sellPrice: 300,
      buyMovingWeek: 500_000,
      sellMovingWeek: 500_000,
    }),
  };

  const crafts = predictCraftArbitrageFlips(bazaar, undefined, {
    budget: 5_000_000,
    taxRate: 0.0125,
    riskProfile: 'balanced',
  });

  assert.ok(crafts.some((c) => c.id === 'ENCHANTED_COBBLESTONE' && c.strategyType === 'CRAFT_FLIP'));
  assert.ok(crafts.some((c) => c.id === 'FLAWED_RUBY_GEM' && c.craftRecipe?.inputQty === 80));
});

test('buildAiFlipPlan ưu tiên đa dạng hóa itemFamily khi phân bổ nhiều slot', () => {
  const bazaar = {
    GOLD_ESSENCE: makeProduct({ id: 'ESSENCE_GOLD', topSellOffer: 1200, topBuyOrder: 1000, buyPrice: 1200, sellPrice: 1000 }),
    ICE_ESSENCE: makeProduct({ id: 'ESSENCE_ICE', topSellOffer: 1200, topBuyOrder: 1000, buyPrice: 1200, sellPrice: 1000 }),
    WITHER_ESSENCE: makeProduct({ id: 'ESSENCE_WITHER', topSellOffer: 1200, topBuyOrder: 1000, buyPrice: 1200, sellPrice: 1000 }),
    DIAMOND_ORE: makeProduct({ id: 'ENCHANTED_DIAMOND', topSellOffer: 1180, topBuyOrder: 1000, buyPrice: 1180, sellPrice: 1000 }),
    SUGAR_CROP: makeProduct({ id: 'ENCHANTED_SUGAR', topSellOffer: 1170, topBuyOrder: 1000, buyPrice: 1170, sellPrice: 1000 }),
  };

  const plan = buildAiFlipPlan(bazaar, undefined, {
    budget: 5_000_000,
    taxRate: 0.0125,
    riskProfile: 'balanced',
    maxSlots: 3,
  });

  const families = new Set(plan.allocations.map((a) => a.item.itemFamily));
  assert.equal(plan.allocations.length, 3);
  assert.equal(families.size, 3);
  assert.equal(plan.diversificationScore, 100);
});

test('CRAFT_FLIP_RULES có đủ thông tin Collection hợp lệ (trừ ENCHANTED_SNOW_BLOCK)', () => {
  for (const rule of CRAFT_FLIP_RULES) {
    if (rule.outputId === 'ENCHANTED_SNOW_BLOCK') {
      assert.equal(rule.collection, undefined);
      continue;
    }
    assert.ok(rule.collection, `Thiếu collection cho ${rule.outputId}`);
    assert.ok(rule.collection.collectionId.length > 0);
    assert.ok(rule.collection.requiredTier >= 1);
    assert.ok(rule.collection.requiredAmount >= 1);
  }
});

test('AI Craft-Flip lọc và cảnh báo chính xác theo Collection của người dùng', () => {
  const bazaar = {
    COBBLESTONE: makeProduct({
      id: 'COBBLESTONE',
      topBuyOrder: 2,
      topSellOffer: 2.2,
      buyPrice: 2.2,
      sellPrice: 2,
      buyMovingWeek: 5_000_000,
      sellMovingWeek: 5_000_000,
    }),
    ENCHANTED_COBBLESTONE: makeProduct({
      id: 'ENCHANTED_COBBLESTONE',
      topBuyOrder: 400,
      topSellOffer: 450,
      buyPrice: 450,
      sellPrice: 400,
      buyMovingWeek: 500_000,
      sellMovingWeek: 500_000,
    }),
    ROUGH_RUBY_GEM: makeProduct({
      id: 'ROUGH_RUBY_GEM',
      topBuyOrder: 3,
      topSellOffer: 3.2,
      buyPrice: 3.2,
      sellPrice: 3,
      buyMovingWeek: 5_000_000,
      sellMovingWeek: 5_000_000,
    }),
    FLAWED_RUBY_GEM: makeProduct({
      id: 'FLAWED_RUBY_GEM',
      topBuyOrder: 300,
      topSellOffer: 360,
      buyPrice: 360,
      sellPrice: 300,
      buyMovingWeek: 500_000,
      sellMovingWeek: 500_000,
    }),
  };

  const playerLevels = {
    ...DEFAULT_PLAYER_LEVELS,
    collectionTiers: { COBBLESTONE: 5, GEMSTONE_COLLECTION: 1 },
    hasCollectionData: true,
  };

  const strictPlan = buildAiFlipPlan(bazaar, undefined, {
    budget: 5_000_000,
    taxRate: 0.0125,
    riskProfile: 'balanced',
    strategy: 'craft',
    onlyEligible: true,
    playerLevels,
  });
  assert.ok(strictPlan.rankings.some((r) => r.id === 'ENCHANTED_COBBLESTONE'));
  assert.equal(strictPlan.rankings.some((r) => r.id === 'FLAWED_RUBY_GEM'), false);
  assert.ok(strictPlan.filteredByCollectionCount >= 1);

  const unlockedAll = buildAiFlipPlan(bazaar, undefined, {
    budget: 5_000_000,
    taxRate: 0.0125,
    riskProfile: 'balanced',
    strategy: 'craft',
    onlyEligible: false,
    playerLevels,
  });
  const ruby = unlockedAll.rankings.find((r) => r.id === 'FLAWED_RUBY_GEM');
  assert.ok(ruby);
  assert.equal(ruby.craftRecipe?.collectionCheck.status, 'LOCKED');
  assert.ok(ruby.warnings[0]?.includes('Gemstone II'));
  assert.notEqual(ruby.signal, 'STRONG_BUY');
  assert.notEqual(ruby.signal, 'BUY');
});
