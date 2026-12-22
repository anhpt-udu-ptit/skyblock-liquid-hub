import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FORGE_PROFIT_RECIPES,
  MONEY_MAKING_METHODS,
  NPC_DAILY_FLIP_ITEMS,
} from '../src/data/moneyMakingMethods.ts';
import {
  computeDailyNpcFlips,
  computeGoalEta,
  computeLiveForgeProfits,
  evaluateMoneyMethods,
  MONEY_STAGE_PRESETS,
} from '../src/lib/moneyMakingEngine.ts';

function makeBzProduct(id, topBuyOrder, topSellOffer) {
  return {
    id,
    buyPrice: topSellOffer,
    sellPrice: topBuyOrder,
    buyVolume: 10000,
    sellVolume: 10000,
    buyOrders: 20,
    sellOrders: 20,
    buyMovingWeek: 500000,
    sellMovingWeek: 500000,
    topBuyOrder,
    topSellOffer,
    margin: Math.max(0, topSellOffer - topBuyOrder),
    lastUpdated: Date.now(),
  };
}

test('dữ liệu MONEY_MAKING_METHODS, NPC_DAILY_FLIP_ITEMS và FORGE_PROFIT_RECIPES đầy đủ và không trùng ID', () => {
  assert.equal(MONEY_MAKING_METHODS.length, 24);
  assert.equal(new Set(MONEY_MAKING_METHODS.map((m) => m.id)).size, 24);
  assert.ok(NPC_DAILY_FLIP_ITEMS.length >= 20);
  assert.equal(new Set(NPC_DAILY_FLIP_ITEMS.map((i) => i.bazaarId)).size, NPC_DAILY_FLIP_ITEMS.length);
  assert.equal(FORGE_PROFIT_RECIPES.length, 10);
  assert.equal(new Set(FORGE_PROFIT_RECIPES.map((r) => r.id)).size, 10);
});

test('evaluateMoneyMethods phân biệt rõ Tân thủ vs Endgame và cộng hưởng Mayor Cole/Derpy', () => {
  const starter = MONEY_STAGE_PRESETS.find((p) => p.id === 'starter').snapshot;
  const endgame = MONEY_STAGE_PRESETS.find((p) => p.id === 'endgame').snapshot;

  const starterEval = evaluateMoneyMethods(starter);
  const endgameEval = evaluateMoneyMethods(endgame);

  const starterKuudra = starterEval.methods.find((m) => m.method.id === 'kuudra-burning-infernal');
  const starterWheat = starterEval.methods.find((m) => m.method.id === 'hub-wheat-starter');
  assert.equal(starterKuudra.readiness, 'LOCKED');
  assert.equal(starterWheat.readiness, 'READY_NOW');

  const endgameKuudra = endgameEval.methods.find((m) => m.method.id === 'kuudra-burning-infernal');
  assert.equal(endgameKuudra.readiness, 'READY_NOW');
  assert.ok(
    endgameEval.optimalCombo.combinedHourlyActivePlay > starterEval.optimalCombo.combinedHourlyActivePlay
  );

  const withCole = evaluateMoneyMethods(endgame, {
    election: { year: 400, mayorName: 'Cole', mayorPerks: [], ministerName: null, ministerPerks: [] },
  });
  const withoutCole = evaluateMoneyMethods(endgame);
  const gemCole = withCole.methods.find((m) => m.method.id === 'gemstone-glacite-mining');
  const gemBase = withoutCole.methods.find((m) => m.method.id === 'gemstone-glacite-mining');
  assert.ok(gemCole.personalizedCoinsPerHour > gemBase.personalizedCoinsPerHour);
  assert.equal(gemCole.mayorMultiplier, 1.4);

  const withDerpy = evaluateMoneyMethods(endgame, {
    election: { year: 400, mayorName: 'Derpy', mayorPerks: [], ministerName: null, ministerPerks: [] },
  });
  const slimeDerpy = withDerpy.methods.find((m) => m.method.id === 'slime-minion-afk-247');
  const slimeBase = withoutCole.methods.find((m) => m.method.id === 'slime-minion-afk-247');
  assert.equal(slimeDerpy.personalizedDailyCoins, slimeBase.personalizedDailyCoins * 2);
});

test('computeDailyNpcFlips, computeLiveForgeProfits và computeGoalEta tính toán chính xác', () => {
  const bz = {
    PACKED_ICE: makeBzProduct('PACKED_ICE', 80, 100),
    FLINT: makeBzProduct('FLINT', 12, 16),
    REFINED_MITHRIL: makeBzProduct('REFINED_MITHRIL', 1_100_000, 1_300_000),
    ENCHANTED_MITHRIL: makeBzProduct('ENCHANTED_MITHRIL', 5_000, 5_500),
  };

  const npcRows = computeDailyNpcFlips(bz, 0.0125);
  assert.equal(npcRows.length, 2);
  assert.equal(npcRows[0].item.bazaarId, 'PACKED_ICE');
  assert.ok(npcRows[0].netProfitSellOffer > 50_000);

  const forgeBase = computeLiveForgeProfits(bz, 3, 0, 0.0125, false);
  const mithrilBase = forgeBase.find((r) => r.recipe.id === 'refined-mithril');
  assert.equal(mithrilBase.unlocked, true);
  assert.equal(mithrilBase.effectiveHours, 6);
  assert.ok(mithrilBase.profitPerRun > 400_000);

  const forgeQf = computeLiveForgeProfits(bz, 3, 30, 0.0125, false);
  const mithrilQf = forgeQf.find((r) => r.recipe.id === 'refined-mithril');
  assert.equal(mithrilQf.effectiveHours, 4.2);
  assert.ok(mithrilQf.profitPerSlotHour > mithrilBase.profitPerSlotHour);

  const eta = computeGoalEta(100_000_000, 20_000_000, 20_000_000, 4_000_000, 2);
  assert.equal(eta.remainingCoins, 80_000_000);
  assert.equal(eta.progressPct, 20);
  assert.equal(eta.hoursActiveOnly, 4);
  assert.equal(eta.daysCombined, 1.8);
});
