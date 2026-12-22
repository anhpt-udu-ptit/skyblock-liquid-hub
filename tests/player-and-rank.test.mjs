import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeProfileDelta,
  inferCompletedRoadmapIds,
  normalizePlayerInput,
  parsePlayerAndProfileInput,
  resolveMatchingProfileId,
} from '../src/lib/playerApi.ts';
import { mapApiRankToPlayerRank } from '../src/lib/rankConfig.ts';
import { resolveRecipeSlotTarget } from '../src/data/recipes.ts';

test('normalizePlayerInput xử lý IGN, UUID có gạch nối và link SkyCrypt/NameMC', () => {
  assert.equal(normalizePlayerInput('  Refraction  '), 'Refraction');
  assert.equal(
    normalizePlayerInput('069a79f4-44e9-4726-a5be-fca90e38aaf5'),
    '069a79f444e94726a5befca90e38aaf5'
  );
  assert.equal(
    normalizePlayerInput('https://sky.shiiyu.moe/stats/Technoblade/Watermelon'),
    'Technoblade'
  );
  assert.equal(
    normalizePlayerInput('https://namemc.com/profile/DeathStreeks'),
    'DeathStreeks'
  );
  assert.equal(
    normalizePlayerInput('https://eliteskyblock.com/@Refraction/Apple'),
    'Refraction'
  );
  assert.equal(normalizePlayerInput('@Technoblade'), 'Technoblade');
});

test('mapApiRankToPlayerRank ánh xạ đúng cả 6 bậc Rank Hypixel', () => {
  assert.equal(mapApiRankToPlayerRank(null), 'NON');
  assert.equal(mapApiRankToPlayerRank('VIP'), 'VIP');
  assert.equal(mapApiRankToPlayerRank('VIP_PLUS'), 'VIP_PLUS');
  assert.equal(mapApiRankToPlayerRank('MVP'), 'MVP');
  assert.equal(mapApiRankToPlayerRank('MVP_PLUS'), 'MVP_PLUS');
  assert.equal(mapApiRankToPlayerRank('SUPERSTAR'), 'MVP_PLUS_PLUS');
  assert.equal(mapApiRankToPlayerRank('MVP++'), 'MVP_PLUS_PLUS');
  assert.equal(mapApiRankToPlayerRank('YOUTUBER'), 'MVP_PLUS_PLUS');
});

test('resolveRecipeSlotTarget ánh xạ đúng các ô nguyên liệu công thức sang Wiki target', () => {
  assert.deepEqual(
    resolveRecipeSlotTarget(
      { label: 'Ench. String', count: 1, bazaarId: 'ENCHANTED_STRING' },
      [{ name: 'Enchanted String', count: 3, bazaarId: 'ENCHANTED_STRING' }]
    ),
    { title: 'Enchanted String', itemId: 'ENCHANTED_STRING' }
  );
  assert.deepEqual(
    resolveRecipeSlotTarget(
      { label: 'AOTE', count: 1 },
      [{ name: 'Aspect of the End', count: 1 }]
    ),
    { title: 'Aspect of the End', itemId: undefined }
  );
  assert.deepEqual(
    resolveRecipeSlotTarget(
      { label: 'Radiant Orb', count: 1 },
      [{ name: 'Radiant Power Orb', count: 1 }]
    ),
    { title: 'Radiant Power Orb', itemId: undefined }
  );
  assert.equal(resolveRecipeSlotTarget({ label: 'Empty', count: 1 }, []), null);
  assert.equal(resolveRecipeSlotTarget(null, []), null);
});

test('computeProfileDelta phát hiện chính xác biến động Purse+Bank, Networth, MP và Skill XP', () => {
  const base = {
    username: 'TestUser',
    uuid: 'abc',
    avatarUrl: '',
    profileId: 'p1',
    profileName: 'Apple',
    gameMode: null,
    skyblockLevel: 100,
    skyblockXp: 10000,
    purse: 1_000_000,
    bankBalance: 2_000_000,
    networthNormal: 50_000_000,
    networthLiquid: 3_000_000,
    cookieBuffActive: true,
    magicalPower: 400,
    selectedPower: 'silky',
    skillAverage: 30,
    skills: [{ key: 'combat', label: 'Combat', level: 30, maxLevel: 60, progress: 0.5, xp: 10_000_000 }],
    catacombsLevel: 20,
    selectedDungeonClass: 'archer',
    secretsFound: 100,
    slayers: [],
    hotmLevel: 5,
    mithrilPowder: 0,
    gemstonePowder: 0,
    glacitePowder: 0,
    gardenLevel: 5,
    chocolate: 0,
    fairySoulsCollected: 100,
    fairySoulsTotal: 242,
    uniqueMinionsCount: 15,
    apiFlags: { skills: true, collections: true, inventories: true, museum: true },
    syncedAt: '2026-12-20T00:00:00.000Z',
  };

  assert.equal(computeProfileDelta(base, base), null);
  assert.equal(computeProfileDelta(base, { ...base, profileId: 'p2' }), null);

  const delta = computeProfileDelta(base, {
    ...base,
    purse: 1_500_000,
    networthNormal: 50_600_000,
    magicalPower: 412,
    skyblockXp: 10020,
    skills: [{ key: 'combat', label: 'Combat', level: 30, maxLevel: 60, progress: 0.55, xp: 10_050_000 }],
    syncedAt: '2026-12-20T00:00:30.000Z',
  });
  assert.ok(delta);
  assert.equal(delta.purseBankDiff, 500_000);
  assert.equal(delta.networthDiff, 600_000);
  assert.equal(delta.mpDiff, 12);
  assert.equal(delta.skyblockXpDiff, 20);
  assert.equal(delta.skillChanges.length, 1);
  assert.equal(delta.skillChanges[0].xpDiff, 50_000);

  const deltaExt = computeProfileDelta(
    { ...base, totalCollectionTiersUnlocked: 100, mithrilPowder: 100_000 },
    {
      ...base,
      catacombsLevel: 21,
      totalCollectionTiersUnlocked: 103,
      mithrilPowder: 105_000,
      syncedAt: '2026-12-20T00:01:00.000Z',
    }
  );
  assert.ok(deltaExt);
  assert.equal(deltaExt.catacombsDiff, 1);
  assert.equal(deltaExt.collectionTierDiff, 3);
  assert.equal(deltaExt.powderDiff, 5_000);
});

test('parsePlayerAndProfileInput, resolveMatchingProfileId và inferCompletedRoadmapIds hoạt động chính xác', () => {
  assert.deepEqual(parsePlayerAndProfileInput('Refraction/Apple'), {
    ign: 'Refraction',
    profileHint: 'Apple',
  });
  assert.deepEqual(parsePlayerAndProfileInput('Technoblade (Watermelon)'), {
    ign: 'Technoblade',
    profileHint: 'Watermelon',
  });
  assert.deepEqual(parsePlayerAndProfileInput('https://sky.shiiyu.moe/stats/Technoblade/Watermelon'), {
    ign: 'Technoblade',
    profileHint: 'Watermelon',
  });
  assert.deepEqual(parsePlayerAndProfileInput('https://eliteskyblock.com/@Refraction/Apple'), {
    ign: 'Refraction',
    profileHint: 'Apple',
  });

  const acc = {
    uuid: 'u1',
    name: 'Refraction',
    rank: 'MVP_PLUS',
    guildName: null,
    avatarUrl: '',
    profiles: [
      { profileId: 'id-1', profileName: 'Mango', gameMode: null, selected: true },
      { profileId: 'id-2', profileName: 'Apple', gameMode: 'ironman', selected: false },
    ],
  };
  assert.equal(resolveMatchingProfileId(acc, 'apple'), 'id-2');
  assert.equal(resolveMatchingProfileId(acc, 'unknown'), undefined);

  const inferred = inferCompletedRoadmapIds({
    username: 'LatePlayer',
    uuid: 'u2',
    avatarUrl: '',
    profileId: 'p2',
    profileName: 'Apple',
    gameMode: null,
    skyblockLevel: 220,
    skyblockXp: 22000,
    purse: 200_000_000,
    bankBalance: 500_000_000,
    networthNormal: 3_000_000_000,
    networthLiquid: 700_000_000,
    cookieBuffActive: true,
    magicalPower: 820,
    selectedPower: 'sighted',
    skillAverage: 45,
    skills: [
      { key: 'combat', label: 'Combat', level: 50, maxLevel: 60, progress: 0, xp: 55_000_000 },
      { key: 'mining', label: 'Mining', level: 52, maxLevel: 60, progress: 0, xp: 60_000_000 },
      { key: 'farming', label: 'Farming', level: 40, maxLevel: 60, progress: 0, xp: 25_000_000 },
    ],
    catacombsLevel: 32,
    selectedDungeonClass: 'mage',
    secretsFound: 5000,
    slayers: [
      { key: 'zombie', label: 'Rev', level: 8, maxLevel: 9, xp: 400_000 },
      { key: 'spider', label: 'Tara', level: 7, maxLevel: 9, xp: 100_000 },
      { key: 'wolf', label: 'Sven', level: 7, maxLevel: 9, xp: 100_000 },
      { key: 'enderman', label: 'Eman', level: 7, maxLevel: 9, xp: 100_000 },
    ],
    hotmLevel: 8,
    mithrilPowder: 3_000_000,
    gemstonePowder: 4_000_000,
    glacitePowder: 0,
    gardenLevel: 12,
    chocolate: 1000,
    fairySoulsCollected: 240,
    fairySoulsTotal: 242,
    uniqueMinionsCount: 25,
    apiFlags: { skills: true, collections: true, inventories: true, museum: true },
    syncedAt: '2026-12-22T00:00:00.000Z',
  });
  assert.ok(inferred.includes('st-1'));
  assert.ok(inferred.includes('mg-1'));
  assert.ok(inferred.includes('lg-2'));
  assert.ok(inferred.includes('lg-4'));
  assert.ok(inferred.includes('end-1'));
});
