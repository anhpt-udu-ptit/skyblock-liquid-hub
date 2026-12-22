import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAssetUrl } from '../src/lib/assetMap.ts';
import {
  formatHashRoute,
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
