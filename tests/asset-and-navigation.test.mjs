import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAssetUrl } from '../src/lib/assetMap.ts';
import {
  formatHashRoute,
  GROUP_META,
  GROUP_SUB_TABS,
  parseHashRoute,
  resolveNavTarget,
} from '../src/lib/navigation.ts';

test('resolveAssetUrl xử lý alias, bỏ ngoặc đơn, đổi equipment->set và fallback danh mục', () => {
  const sampleMap = {
    'armor of divan': '/divan.png',
    'strong dragon armor': '/strong.png',
    'finwave set': '/finwave.png',
    essence: '/essence.png',
    'enchantment nerd': '/book.png',
    'prismarine shard': '/shard.png',
    'aspect of the end': '/aote.png',
  };

  assert.equal(resolveAssetUrl(sampleMap, 'Divan Armor'), '/divan.png');
  assert.equal(resolveAssetUrl(sampleMap, 'Dragon Armor'), '/strong.png');
  assert.equal(resolveAssetUrl(sampleMap, 'Finwave Equipment'), '/finwave.png');
  assert.equal(resolveAssetUrl(sampleMap, 'Aspect of the End (AOTE)'), '/aote.png');
  assert.equal(resolveAssetUrl(sampleMap, 'Wither Essence'), '/essence.png');
  assert.equal(resolveAssetUrl(sampleMap, 'Ultimate Wise V (Book)'), '/book.png');
  assert.equal(resolveAssetUrl(sampleMap, 'Test Shard'), '/shard.png');
  assert.equal(resolveAssetUrl(sampleMap, 'Nonexistent Unique Widget'), undefined);
});

test('resolveNavTarget ánh xạ đúng route cũ và 6 nhóm mới', () => {
  assert.deepEqual(resolveNavTarget('dashboard'), { main: 'dashboard' });
  assert.deepEqual(resolveNavTarget('roadmap'), { main: 'progression', sub: 'roadmap' });
  assert.deepEqual(resolveNavTarget('ai-advisor'), { main: 'progression', sub: 'ai-advisor' });
  assert.deepEqual(resolveNavTarget('quests'), { main: 'progression', sub: 'quests' });
  assert.deepEqual(resolveNavTarget('profile'), { main: 'progression', sub: 'profile' });
  assert.deepEqual(resolveNavTarget('map'), { main: 'world', sub: 'map' });
  assert.deepEqual(resolveNavTarget('events'), { main: 'world', sub: 'events' });
  assert.deepEqual(resolveNavTarget('crafting'), { main: 'codex', sub: 'crafting' });
  assert.deepEqual(resolveNavTarget('tierlist'), { main: 'codex', sub: 'tierlist' });
  assert.deepEqual(resolveNavTarget('encyclopedia'), { main: 'codex', sub: 'encyclopedia' });
  assert.deepEqual(resolveNavTarget('ai-flip'), { main: 'economy', sub: 'ai-flip' });
  assert.deepEqual(resolveNavTarget('money-guide'), { main: 'economy', sub: 'money-guide' });
  assert.deepEqual(resolveNavTarget('flip'), { main: 'economy', sub: 'flip' });
  assert.deepEqual(resolveNavTarget('market'), { main: 'economy', sub: 'market' });
  assert.deepEqual(resolveNavTarget('calculators'), { main: 'tools' });
  assert.deepEqual(resolveNavTarget('tools'), { main: 'tools' });
});

test('formatHashRoute và parseHashRoute hỗ trợ route nhóm/con và route cũ', () => {
  assert.equal(formatHashRoute('dashboard'), '#dashboard');
  assert.equal(formatHashRoute('economy', 'ai-flip'), '#economy/ai-flip');

  assert.deepEqual(parseHashRoute('#economy/ai-flip'), { main: 'economy', sub: 'ai-flip' });
  assert.deepEqual(parseHashRoute('#economy/money-guide'), { main: 'economy', sub: 'money-guide' });
  assert.deepEqual(parseHashRoute('#money-guide'), { main: 'economy', sub: 'money-guide' });
  assert.deepEqual(parseHashRoute('#progression/quests'), { main: 'progression', sub: 'quests' });
  assert.deepEqual(parseHashRoute('#progression/ai-advisor'), { main: 'progression', sub: 'ai-advisor' });
  assert.deepEqual(parseHashRoute('#codex/tierlist'), { main: 'codex', sub: 'tierlist' });
  assert.deepEqual(parseHashRoute('#tierlist'), { main: 'codex', sub: 'tierlist' });
  assert.deepEqual(parseHashRoute('#economy/invalid'), { main: 'economy' });
  assert.deepEqual(parseHashRoute('#market'), { main: 'economy', sub: 'market' });
  assert.deepEqual(parseHashRoute('#unknown-route'), null);
});

test('các route trực tiếp mới (#grinding/*, #world/*, #tools/*) và tương thích ngược hợp lệ', () => {
  assert.deepEqual(resolveNavTarget('grinding'), { main: 'grinding' });
  assert.deepEqual(resolveNavTarget('skills'), { main: 'grinding', sub: 'skills' });
  assert.deepEqual(resolveNavTarget('collections'), { main: 'grinding', sub: 'collections' });
  assert.deepEqual(resolveNavTarget('slayers'), { main: 'grinding', sub: 'slayers' });
  assert.deepEqual(resolveNavTarget('pets'), { main: 'grinding', sub: 'pets' });
  assert.deepEqual(resolveNavTarget('sblevel'), { main: 'grinding', sub: 'sblevel' });
  assert.deepEqual(resolveNavTarget('zones'), { main: 'grinding', sub: 'zones' });
  assert.deepEqual(resolveNavTarget('upgrades'), { main: 'world', sub: 'upgrades' });
  assert.deepEqual(resolveNavTarget('fishing'), { main: 'tools', sub: 'fishing' });
  assert.deepEqual(resolveNavTarget('cookie'), { main: 'tools', sub: 'cookie' });
  assert.deepEqual(resolveNavTarget('minion'), { main: 'tools', sub: 'minion' });
  assert.deepEqual(resolveNavTarget('mp'), { main: 'tools', sub: 'mp' });
  assert.deepEqual(resolveNavTarget('damage'), { main: 'tools', sub: 'damage' });
  assert.deepEqual(resolveNavTarget('skillxp'), { main: 'tools', sub: 'skillxp' });

  // Tương thích ngược hash cũ
  assert.deepEqual(parseHashRoute('#world/skills'), { main: 'grinding', sub: 'skills' });
  assert.deepEqual(parseHashRoute('#world/collections'), { main: 'grinding', sub: 'collections' });
  // Route 3 tầng cho trang chi tiết riêng
  assert.equal(formatHashRoute('grinding', 'skills', 'combat'), '#grinding/skills/combat');
  assert.deepEqual(parseHashRoute('#grinding/skills/combat'), { main: 'grinding', sub: 'skills', detail: 'combat' });
  assert.deepEqual(parseHashRoute('#grinding/collections/redstone'), { main: 'grinding', sub: 'collections', detail: 'redstone' });
  assert.deepEqual(parseHashRoute('#grinding/slayers/enderman'), { main: 'grinding', sub: 'slayers', detail: 'enderman' });
  assert.deepEqual(parseHashRoute('#world/skills/hunting'), { main: 'grinding', sub: 'skills', detail: 'hunting' });
  assert.deepEqual(parseHashRoute('#skills/farming'), { main: 'grinding', sub: 'skills', detail: 'farming' });
  assert.deepEqual(parseHashRoute('#collections/melon'), { main: 'grinding', sub: 'collections', detail: 'melon' });
  // Đảm bảo route 2 tầng không trả thêm trường detail thừa
  assert.equal('detail' in parseHashRoute('#grinding/skills'), false);
  // Hash mới của nhóm Cày Cấp
  assert.deepEqual(parseHashRoute('#grinding/skills'), { main: 'grinding', sub: 'skills' });
  assert.deepEqual(parseHashRoute('#grinding/slayers'), { main: 'grinding', sub: 'slayers' });
  assert.deepEqual(parseHashRoute('#grinding/pets'), { main: 'grinding', sub: 'pets' });
  assert.deepEqual(parseHashRoute('#grinding/sblevel'), { main: 'grinding', sub: 'sblevel' });
  assert.deepEqual(parseHashRoute('#grinding/zones'), { main: 'grinding', sub: 'zones' });
  assert.equal(formatHashRoute('grinding', 'zones', 'lotus-atoll'), '#grinding/zones/lotus-atoll');
  assert.deepEqual(parseHashRoute('#grinding/zones/lotus-atoll'), { main: 'grinding', sub: 'zones', detail: 'lotus-atoll' });
  assert.deepEqual(parseHashRoute('#zones/backwater-bayou'), { main: 'grinding', sub: 'zones', detail: 'backwater-bayou' });
  assert.equal('detail' in parseHashRoute('#grinding/zones'), false);
  assert.deepEqual(parseHashRoute('#slayers'), { main: 'grinding', sub: 'slayers' });
  assert.deepEqual(parseHashRoute('#pets'), { main: 'grinding', sub: 'pets' });
  assert.deepEqual(parseHashRoute('#sblevel'), { main: 'grinding', sub: 'sblevel' });
  assert.deepEqual(parseHashRoute('#tools/cookie'), { main: 'tools', sub: 'cookie' });
  assert.deepEqual(parseHashRoute('#cookie'), { main: 'tools', sub: 'cookie' });

  assert.equal(GROUP_SUB_TABS.grinding?.length, 6);
  assert.equal(GROUP_SUB_TABS.world?.length, 3);
  const totalSubs = Object.values(GROUP_SUB_TABS).reduce((acc, arr) => acc + (arr?.length ?? 0), 0);
  assert.ok(totalSubs >= 24);
  for (const [group, items] of Object.entries(GROUP_SUB_TABS)) {
    assert.ok(GROUP_META[group]?.label?.length > 0);
    for (const item of items) {
      assert.ok(item.label.trim().length > 0);
      assert.ok(item.desc.trim().length > 0);
    }
  }
});
