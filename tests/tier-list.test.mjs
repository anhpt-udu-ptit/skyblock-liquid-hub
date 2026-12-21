import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TIER_LIST_ITEMS,
  TIER_ORDER,
} from '../src/data/tierList.ts';
import {
  checkTierItemEligibility,
  filterAndGroupTierList,
} from '../src/lib/tierListEngine.ts';

const LOW_LEVELS = {
  skyblock: 10,
  catacombs: 0,
  hotm: 2,
  garden: 0,
  combat: 10,
  mining: 12,
  farming: 8,
  fishing: 8,
  enchanting: 10,
  foraging: 8,
  alchemy: 5,
  slayers: { enderman: 0, wolf: 0, zombie: 0, blaze: 0 },
};

const ENDGAME_LEVELS = {
  skyblock: 350,
  catacombs: 45,
  hotm: 10,
  garden: 15,
  combat: 60,
  mining: 60,
  farming: 60,
  fishing: 50,
  enchanting: 60,
  foraging: 50,
  alchemy: 50,
  slayers: { enderman: 9, wolf: 9, zombie: 9, blaze: 9 },
};

test('TIER_LIST_ITEMS đủ 9 bậc S+++ -> F, đủ 7 danh mục và không trùng ID', () => {
  const ids = new Set();
  for (const item of TIER_LIST_ITEMS) {
    assert.ok(!ids.has(item.id), `Trùng ID: ${item.id}`);
    ids.add(item.id);
    assert.ok(TIER_ORDER.includes(item.tier), `Tier không hợp lệ: ${item.tier}`);
  }

  for (const tier of TIER_ORDER) {
    const count = TIER_LIST_ITEMS.filter((i) => i.tier === tier).length;
    assert.ok(count >= 1, `Thiếu vật phẩm ở tier ${tier}`);
  }

  for (const cat of ['weapons', 'armor', 'equipment', 'pets', 'arrows', 'tools', 'utility']) {
    const count = TIER_LIST_ITEMS.filter((i) => i.category === cat).length;
    assert.ok(count >= 5, `Danh mục ${cat} quá ít vật phẩm: ${count}`);
  }
});

test('filterAndGroupTierList luôn sắp xếp đúng thứ tự S+++ -> F và lọc chính xác', () => {
  const all = filterAndGroupTierList(
    TIER_LIST_ITEMS,
    { category: 'all', context: 'all', tier: 'all', stage: 'all', query: '', onlyEligible: false },
    LOW_LEVELS
  );
  assert.equal(all.filtered.length, TIER_LIST_ITEMS.length);
  assert.deepEqual(
    all.groupedByTier.map((g) => g.tier),
    TIER_ORDER
  );

  // Kiểm tra thứ tự mảng phẳng
  for (let i = 1; i < all.filtered.length; i++) {
    const prevIdx = TIER_ORDER.indexOf(all.filtered[i - 1].tier);
    const curIdx = TIER_ORDER.indexOf(all.filtered[i].tier);
    assert.ok(prevIdx <= curIdx, `Sai thứ tự tier tại index ${i}`);
  }

  // Lọc mũi tên
  const arrows = filterAndGroupTierList(
    TIER_LIST_ITEMS,
    { category: 'arrows', context: 'all', tier: 'all', stage: 'all', query: '', onlyEligible: false },
    LOW_LEVELS
  );
  assert.ok(arrows.filtered.length >= 10);
  assert.ok(arrows.filtered.every((i) => i.category === 'arrows'));
  assert.equal(arrows.filtered[0].name, 'Armorshred Arrow');
  assert.equal(arrows.filtered[0].tier, 'S+++');

  // Lọc chỉ đủ cấp dùng ở cấp độ thấp không được chứa Terminator / Divan's Drill
  const lowElig = filterAndGroupTierList(
    TIER_LIST_ITEMS,
    { category: 'all', context: 'all', tier: 'all', stage: 'all', query: '', onlyEligible: true },
    LOW_LEVELS
  );
  assert.ok(lowElig.filtered.every((i) => checkTierItemEligibility(i, LOW_LEVELS).eligible));
  assert.ok(!lowElig.filtered.some((i) => i.name === 'Terminator'));
  assert.ok(!lowElig.filtered.some((i) => i.name === "Divan's Drill"));

  // Lọc ở cấp độ Endgame phải đủ dùng toàn bộ
  const endElig = filterAndGroupTierList(
    TIER_LIST_ITEMS,
    { category: 'all', context: 'all', tier: 'all', stage: 'all', query: '', onlyEligible: true },
    ENDGAME_LEVELS
  );
  assert.equal(endElig.filtered.length, TIER_LIST_ITEMS.length);
});

test('checkTierItemEligibility kiểm tra đúng Slayer, Catacombs, HotM, Fishing', () => {
  const term = TIER_LIST_ITEMS.find((i) => i.name === 'Terminator');
  const divan = TIER_LIST_ITEMS.find((i) => i.name === 'Armor of Divan');
  const hyp = TIER_LIST_ITEMS.find((i) => i.name === 'Hyperion');
  const cookie = TIER_LIST_ITEMS.find((i) => i.name === 'Booster Cookie');

  assert.equal(checkTierItemEligibility(term, LOW_LEVELS).eligible, false);
  assert.equal(checkTierItemEligibility(divan, LOW_LEVELS).eligible, false);
  assert.equal(checkTierItemEligibility(hyp, LOW_LEVELS).eligible, false);
  assert.equal(checkTierItemEligibility(cookie, LOW_LEVELS).eligible, true);

  assert.equal(checkTierItemEligibility(term, ENDGAME_LEVELS).eligible, true);
  assert.equal(checkTierItemEligibility(divan, ENDGAME_LEVELS).eligible, true);
  assert.equal(checkTierItemEligibility(hyp, ENDGAME_LEVELS).eligible, true);
});
