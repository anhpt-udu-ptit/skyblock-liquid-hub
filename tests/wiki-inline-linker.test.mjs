import test from 'node:test';
import assert from 'node:assert/strict';
import { tokenizeWikiText } from '../src/lib/wikiInlineLinker.ts';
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
