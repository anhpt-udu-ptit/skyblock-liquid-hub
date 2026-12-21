import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDerivedCombatMetrics,
  computeProfileStats,
  SKYBLOCK_STATS,
} from '../src/data/skyblockStats.ts';

test('SKYBLOCK_STATS đủ 50 chỉ số, 4 nhóm chuẩn, không trùng ID và có đủ nội dung chi tiết', () => {
  assert.equal(SKYBLOCK_STATS.length, 50);

  const ids = new Set();
  const counts = { combat: 0, gathering: 0, wisdom: 0, misc: 0 };

  for (const s of SKYBLOCK_STATS) {
    assert.equal(ids.has(s.id), false, `Trùng stat id: ${s.id}`);
    ids.add(s.id);
    counts[s.category]++;
    assert.ok(s.perPointShort.length > 0, `Thiếu perPointShort cho ${s.id}`);
    assert.ok(s.perPointDetail.length > 20, `Thiếu perPointDetail cho ${s.id}`);
    assert.ok(s.formula.length > 0, `Thiếu formula cho ${s.id}`);
    assert.ok(s.concreteExample.length > 10, `Thiếu concreteExample cho ${s.id}`);
    assert.ok(s.breakpoints.length >= 1, `Thiếu breakpoints cho ${s.id}`);
    assert.ok(s.howToIncrease.length >= 1, `Thiếu howToIncrease cho ${s.id}`);
  }

  assert.deepEqual(counts, { combat: 14, gathering: 15, wisdom: 12, misc: 9 });
});

test('computeProfileStats(null) trả đúng toàn bộ giá trị nền mặc định Hypixel', () => {
  const stats = computeProfileStats(null);
  const byId = new Map(stats.map((s) => [s.def.id, s.value]));

  assert.equal(byId.get('health'), 100);
  assert.equal(byId.get('speed'), 100);
  assert.equal(byId.get('crit_chance'), 30);
  assert.equal(byId.get('crit_damage'), 50);
  assert.equal(byId.get('health_regen'), 100);
  assert.equal(byId.get('vitality'), 100);
  assert.equal(byId.get('mending'), 100);
  assert.equal(byId.get('swing_range'), 3);
  assert.equal(byId.get('sea_creature_chance'), 20);
  assert.equal(byId.get('treasure_chance'), 5);
  assert.equal(byId.get('respiration'), 30);
});

test('computeProfileStats tính chính xác cộng dồn từ Profile và tổng breakdown khớp value', () => {
  const profile = {
    username: 'StatsTester',
    uuid: 'u1',
    avatarUrl: '',
    profileId: 'p1',
    profileName: 'Apple',
    gameMode: null,
    skyblockLevel: 100,
    skyblockXp: 10000,
    purse: 0,
    bankBalance: 0,
    networthNormal: 0,
    networthLiquid: 0,
    cookieBuffActive: true,
    magicalPower: 500,
    selectedPower: 'silky',
    skillAverage: 30,
    skills: [
      { key: 'combat', label: 'Combat', level: 40, maxLevel: 60, progress: 0, xp: 0 },
      { key: 'mining', label: 'Mining', level: 30, maxLevel: 60, progress: 0, xp: 0 },
      { key: 'farming', label: 'Farming', level: 20, maxLevel: 60, progress: 0, xp: 0 },
      { key: 'foraging', label: 'Foraging', level: 20, maxLevel: 54, progress: 0, xp: 0 },
      { key: 'fishing', label: 'Fishing', level: 10, maxLevel: 50, progress: 0, xp: 0 },
      { key: 'enchanting', label: 'Enchanting', level: 40, maxLevel: 60, progress: 0, xp: 0 },
      { key: 'alchemy', label: 'Alchemy', level: 20, maxLevel: 50, progress: 0, xp: 0 },
      { key: 'taming', label: 'Taming', level: 30, maxLevel: 60, progress: 0, xp: 0 },
      { key: 'carpentry', label: 'Carpentry', level: 25, maxLevel: 50, progress: 0, xp: 0 },
    ],
    catacombsLevel: 20,
    selectedDungeonClass: 'mage',
    secretsFound: 100,
    slayers: [
      { key: 'zombie', label: 'Revenant Horror', level: 8, maxLevel: 9, xp: 0 },
      { key: 'spider', label: 'Tarantula Broodfather', level: 8, maxLevel: 9, xp: 0 },
      { key: 'wolf', label: 'Sven Packmaster', level: 6, maxLevel: 9, xp: 0 },
      { key: 'enderman', label: 'Voidgloom Seraph', level: 5, maxLevel: 9, xp: 0 },
      { key: 'blaze', label: 'Inferno Demonlord', level: 4, maxLevel: 9, xp: 0 },
    ],
    hotmLevel: 7,
    mithrilPowder: 0,
    gemstonePowder: 0,
    glacitePowder: 0,
    gardenLevel: 10,
    chocolate: 0,
    fairySoulsCollected: 100,
    fairySoulsTotal: 242,
    uniqueMinionsCount: 15,
    apiFlags: { skills: true, collections: true, inventories: true, museum: true },
    bestiaryMilestone: 50,
    petScore: 200,
    petScoreMagicFind: 7,
    tuningSlot: {
      health: 2,
      defense: 3,
      speed: 4,
      strength: 10,
      criticalDamage: 15,
      criticalChance: 5,
      intelligence: 6,
      attackSpeed: 10,
    },
    hotmNodes: {
      MINING_SPEED: 10,
      MINING_SPEED_2: 5,
      MINING_FORTUNE: 8,
      MINING_FORTUNE_2: 4,
      WARM_HEART: 25,
      KEEP_IT_COOL: 10,
    },
    gardenPlotsUnlocked: 12,
    syncedAt: '2026-12-21T00:00:00.000Z',
  };

  const stats = computeProfileStats(profile);
  const byId = new Map(stats.map((s) => [s.def.id, s]));

  // Verify breakdown sum matches value on every stat
  for (const s of stats) {
    const sum = Math.round(s.breakdown.reduce((acc, b) => acc + b.amount, 0) * 10) / 10;
    assert.equal(s.value, sum, `Tổng breakdown lệch ở ${s.def.id}`);
  }

  // Spot check key exact formulas
  // Strength: SB 100/5=20 + Foraging20 (14+12=26) + Blaze4 (1+1=2) + Tuning10 = 58
  assert.equal(byId.get('strength').value, 58);
  // Crit Chance: base 30 + Combat40*0.5(20) + Tuning5*0.2(1) = 51
  assert.equal(byId.get('crit_chance').value, 51);
  // Attack Speed: Tuning10*0.3 = 3
  assert.equal(byId.get('attack_speed').value, 3);
  // Ability Damage: Enchanting40*0.5 = 20
  assert.equal(byId.get('ability_damage').value, 20);
  // Magic Find: PetScore 7 + Cookie 15 = 22
  assert.equal(byId.get('magic_find').value, 22);
  // Pet Luck: Taming30 = 30
  assert.equal(byId.get('pet_luck').value, 30);
  // Alchemy Wisdom: Cookie 25 + Spider8 (10) = 35
  assert.equal(byId.get('alchemy_wisdom').value, 35);
  // Combat Wisdom: Cookie 25
  assert.equal(byId.get('combat_wisdom').value, 25);
  // Health Regen: base 100 + Zombie8 (50) = 150
  assert.equal(byId.get('health_regen').value, 150);
  // Mining Fortune: Mining30*4(120) + HOTM(8*5+4*5=60) = 180
  assert.equal(byId.get('mining_fortune').value, 180);
  // Mining Speed: HOTM(10*20 + 5*40) = 400
  assert.equal(byId.get('mining_speed').value, 400);
  // Farming Fortune: Farming20*4(80) + Plots12*3(36) = 116
  assert.equal(byId.get('farming_fortune').value, 116);
  // Cold Resistance: WARM_HEART 25*0.4 = 10
  assert.equal(byId.get('cold_resistance').value, 10);

  const derived = computeDerivedCombatMetrics(stats);
  assert.ok(derived.ehp > byId.get('health').value);
  assert.equal(derived.maxMana, Math.round(100 + byId.get('intelligence').value));
  assert.ok(derived.avgWisdom > 25);
});
