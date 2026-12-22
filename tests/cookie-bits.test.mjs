import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BITS_SHOP_BAZAAR_ITEMS,
  computeCookieBitsPlan,
  COOKIE_BUFF_PERKS,
  FAME_RANKS,
  MAX_BITS_STRATEGIES,
} from '../src/data/cookieAndBitsGuide.ts';

test('FAME_RANKS tăng dần từ 1.0x đến 2.6x và danh sách Bits Shop / Guide đầy đủ', () => {
  assert.equal(FAME_RANKS[0].value, 1.0);
  assert.equal(FAME_RANKS[FAME_RANKS.length - 1].value, 2.6);
  for (let i = 1; i < FAME_RANKS.length; i++) {
    assert.ok(FAME_RANKS[i].value > FAME_RANKS[i - 1].value);
  }

  assert.equal(BITS_SHOP_BAZAAR_ITEMS.length, 8);
  const ids = new Set(BITS_SHOP_BAZAAR_ITEMS.map((x) => x.bazaarId));
  assert.equal(ids.size, 8);
  assert.equal(MAX_BITS_STRATEGIES.length, 3);
  assert.equal(COOKIE_BUFF_PERKS.length, 8);
});

test('computeCookieBitsPlan tính đúng multiplier, Bits/cookie, Museum bonus và Bits Talisman', () => {
  const base = computeCookieBitsPlan({
    cookiePrice: 12_000_000,
    fameMult: 1.0,
    museumBonusPct: 0,
    cookieCount: 1,
    hasBitsTalisman: false,
  });
  assert.equal(base.effectiveMult, 1.0);
  assert.equal(base.bitsPerCookie, 4800);
  assert.equal(base.totalBits, 4800);
  assert.equal(base.totalBuffDays, 4);
  assert.equal(base.coinsPerBitBreakEven, 2500);
  assert.equal(base.passiveBitsPer30Min, 250);

  const boosted = computeCookieBitsPlan({
    cookiePrice: 12_000_000,
    fameMult: 2.0,
    museumBonusPct: 20,
    cookieCount: 2,
    hasBitsTalisman: false,
  });
  assert.equal(boosted.effectiveMult, 2.4);
  assert.equal(boosted.bitsPerCookie, 11520);
  assert.equal(boosted.totalBits, 23040);
  assert.equal(boosted.totalCookieCost, 24_000_000);
  assert.equal(boosted.totalBuffDays, 8);

  const withTalisman = computeCookieBitsPlan({
    cookiePrice: 12_000_000,
    fameMult: 2.0,
    museumBonusPct: 20,
    cookieCount: 2,
    hasBitsTalisman: true,
  });
  assert.equal(withTalisman.bitsPerCookie, boosted.bitsPerCookie);
  assert.ok(withTalisman.passiveBitsPer30Min > boosted.passiveBitsPer30Min);
  assert.ok(withTalisman.estPassiveHoursPerCookie < boosted.estPassiveHoursPerCookie);
});
