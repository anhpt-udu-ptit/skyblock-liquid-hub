import test from 'node:test';
import assert from 'node:assert/strict';
import { tokenizeWikiText } from '../src/lib/wikiInlineLinker.ts';
import { findEnchantmentGuide } from '../src/data/enchantments.ts';
import { ROADMAP_STEPS } from '../src/data/roadmap.ts';

test('tokenizeWikiText khớp longest-match-first và ánh xạ đúng alias', () => {
  const tokens = tokenizeWikiText(
    'Mua Aspect of the End (AOTE), AOTD và Divan Armor hoặc Necron’s Handle.'
  );
  const links = tokens.filter((t) => t.target).map((t) => ({
    text: t.text,
    title: t.target.title,
  }));

  assert.deepEqual(links, [
    { text: 'Aspect of the End', title: 'Aspect of the End' },
    { text: 'AOTE', title: 'Aspect of the End' },
    { text: 'AOTD', title: 'Aspect of the Dragons' },
    { text: 'Divan Armor', title: 'Armor of Divan' },
    { text: 'Necron’s Handle', title: "Necron's Handle" },
  ]);
});

test('tokenizeWikiText không khớp cắt ngang giữa từ', () => {
  const tokens = tokenizeWikiText('Sample text should not link Samedy or Mortar.');
  const links = tokens.filter((t) => t.target);
  assert.equal(links.length, 0);
});

test('toàn bộ mốc trong ROADMAP_STEPS đều có >= 4 bước nhỏ và >= 2 ý chi tiết mỗi bước', () => {
  assert.ok(ROADMAP_STEPS.length >= 24);
  const seenSubIds = new Set();
  for (const step of ROADMAP_STEPS) {
    assert.ok(step.subSteps.length >= 4, `${step.id} thiếu bước nhỏ`);
    for (const sub of step.subSteps) {
      assert.ok(!seenSubIds.has(sub.id), `trùng id bước nhỏ: ${sub.id}`);
      seenSubIds.add(sub.id);
      assert.ok(sub.details.length >= 2, `${sub.id} thiếu hướng dẫn chi tiết`);
    }
  }
});

test('tokenizeWikiText và findEnchantmentGuide nhận diện đúng các Enchantment phổ biến', () => {
  const tokens = tokenizeWikiText(
    "Nên gắn Ultimate Wise V, Soul Eater V, Overload V, Flash V, Bobbin' Time III–V, Expertise X, Champion, Cultivating và Compact."
  );
  const links = tokens.filter((t) => t.target).map((t) => ({
    text: t.text,
    title: t.target.title,
    category: t.target.category,
  }));

  assert.deepEqual(
    links.map((l) => l.title),
    [
      'Ultimate Wise',
      'Soul Eater',
      'Overload',
      'Flash',
      "Bobbin' Time",
      'Expertise',
      'Champion',
      'Cultivating',
      'Compact',
    ]
  );
  assert.ok(links.every((l) => l.category === 'Enchantment'));

  const uw = findEnchantmentGuide('Ultimate Wise V');
  assert.ok(uw);
  assert.equal(uw.bazaarId, 'ENCHANTMENT_ULTIMATE_WISE_5');
  assert.ok(uw.howToObtain.length >= 2);
  assert.equal(findEnchantmentGuide(undefined, 'ENCHANTMENT_ULTIMATE_SOUL_EATER_3')?.id, 'soul_eater');
});
