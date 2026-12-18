import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizePlayerInput } from '../src/lib/playerApi.ts';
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
