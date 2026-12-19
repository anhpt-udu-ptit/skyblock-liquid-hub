import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFishingStats,
  DEFAULT_FISHING_CONFIG,
} from '../src/lib/fishingOptimizer.ts';

test('computeFishingStats áp dụng đúng cap FS 300 (nước) và 350 (lava)', () => {
  const water = computeFishingStats({
    ...DEFAULT_FISHING_CONFIG,
    env: 'water',
    rodId: 'giant',
    partPresetId: 'hotspot',
    armorId: 'magmalord',
    equipmentId: 'gillsplash',
    petId: 'flying_fish',
    baitId: 'fish',
    inHotspot: true,
    buffsActive: true,
  });
  assert.equal(water.fsCap, 300);
  assert.equal(water.effectiveFs, 300);
  assert.ok(water.fsOverflow > 0);

  const lava = computeFishingStats({
    ...DEFAULT_FISHING_CONFIG,
    env: 'lava',
    rodId: 'hellfire',
    partPresetId: 'hotspot',
    armorId: 'magmalord',
    equipmentId: 'gillsplash',
    petId: 'flying_fish',
    baitId: 'fish',
    inHotspot: true,
    buffsActive: true,
  });
  assert.equal(lava.fsCap, 350);
  assert.ok(lava.effectiveFs <= 350);
  assert.ok(lava.rawFs > 300);
});

test('computeFishingStats cap SCC ở 100% và cảnh báo dư khi bật Marina', () => {
  const res = computeFishingStats({
    ...DEFAULT_FISHING_CONFIG,
    armorId: 'magmalord',
    armorReforgeId: 'submerged',
    equipmentId: 'gillsplash',
    petId: 'ammonite',
    ammoniteCombinedLv: 100,
    baitId: 'spiked',
    inHotspot: true,
    marinaActive: true,
    buffsActive: true,
    washedUpSouvenir: true,
  });
  assert.equal(res.effectiveScc, 100);
  assert.ok(res.sccOverflow >= 6);
  assert.ok(res.fishingWisdom >= 75);
  assert.ok(res.recommendations.some((r) => r.includes('Marina')));
});

test('computeFishingStats scale Dolphin theo số người xung quanh (tối đa 5)', () => {
  const solo = computeFishingStats({
    ...DEFAULT_FISHING_CONFIG,
    petId: 'dolphin',
    nearbyPlayers: 0,
  });
  const party = computeFishingStats({
    ...DEFAULT_FISHING_CONFIG,
    petId: 'dolphin',
    nearbyPlayers: 5,
  });
  assert.ok(party.rawFs > solo.rawFs);
});

test('computeFishingStats scale Ammonite theo tổng Mining + Fishing level', () => {
  const low = computeFishingStats({
    ...DEFAULT_FISHING_CONFIG,
    petId: 'ammonite',
    ammoniteCombinedLv: 20,
    marinaActive: false,
  });
  const high = computeFishingStats({
    ...DEFAULT_FISHING_CONFIG,
    petId: 'ammonite',
    ammoniteCombinedLv: 100,
    marinaActive: false,
  });
  assert.ok(high.rawFs > low.rawFs);
  assert.ok(high.rawScc > low.rawScc);
});
