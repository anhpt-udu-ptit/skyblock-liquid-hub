import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBazaarFlips,
  formatBazaarDisplayName,
  isActiveBazaarProduct,
  parseBudgetInput,
} from '../src/lib/bazaarFlip.ts';

function makeProduct(id, overrides = {}) {
  return {
    id,
    buyPrice: 1200,
    sellPrice: 1000,
    buyVolume: 100_000,
    sellVolume: 100_000,
    buyOrders: 20,
    sellOrders: 20,
    margin: 200,
    topSellOffer: 1200,
    topBuyOrder: 1000,
    buyMovingWeek: 200_000,
    sellMovingWeek: 200_000,
    buySummaryCount: 10,
    sellSummaryCount: 10,
    lastUpdated: 1_700_000_000_000,
    ...overrides,
  };
}

function makeLiveItems() {
  return new Map([
    ['ENCHANTED_DIAMOND', { id: 'ENCHANTED_DIAMOND', name: 'Enchanted Diamond' }],
    ['ENCHANTED_HAY_BLOCK', { id: 'ENCHANTED_HAY_BLOCK', name: 'Enchanted Hay Bale', soulbound: 'COOP' }],
    ['OLD_ITEM', { id: 'OLD_ITEM', name: 'Old Item', unobtainable: true }],
  ]);
}

test('isActiveBazaarProduct loại bỏ item đã xóa, soulbound, sổ lệnh rỗng và volume 0', () => {
  const liveItems = makeLiveItems();

  assert.equal(isActiveBazaarProduct(makeProduct('ENCHANTED_DIAMOND'), liveItems), true);
  assert.equal(isActiveBazaarProduct(makeProduct('BAZAAR_COOKIE'), liveItems), false);
  assert.equal(isActiveBazaarProduct(makeProduct('ENCHANTED_HAY_BLOCK'), liveItems), false);
  assert.equal(isActiveBazaarProduct(makeProduct('OLD_ITEM'), liveItems), false);
  assert.equal(isActiveBazaarProduct(makeProduct('ENCHANTED_DIAMOND', { buySummaryCount: 0 }), liveItems), false);
  assert.equal(isActiveBazaarProduct(makeProduct('ENCHANTED_DIAMOND', { buyMovingWeek: 0 }), liveItems), false);
  assert.equal(isActiveBazaarProduct(makeProduct('ESSENCE_WITHER'), liveItems), true);
  assert.equal(isActiveBazaarProduct(makeProduct('SHARD_GHOST'), liveItems), true);
  assert.equal(isActiveBazaarProduct(makeProduct('ENCHANTMENT_ULTIMATE_WISE_5'), liveItems), true);
});

test('formatBazaarDisplayName ưu tiên tên từ Live Items API và format prefix chuẩn', () => {
  const liveItems = makeLiveItems();
  assert.equal(formatBazaarDisplayName('ENCHANTED_DIAMOND', liveItems), 'Enchanted Diamond');
  assert.equal(formatBazaarDisplayName('ESSENCE_WITHER', liveItems), 'Wither Essence');
  assert.equal(formatBazaarDisplayName('SHARD_GHOST', liveItems), 'Ghost Shard');
  assert.equal(
    formatBazaarDisplayName('ENCHANTMENT_ULTIMATE_WISE_5', liveItems),
    'Ultimate Wise 5 (Book)'
  );
});

test('computeBazaarFlips tính giá đầu sổ ±0.1, thuế và phát hiện thao túng giá', () => {
  const liveItems = makeLiveItems();
  const bazaar = {
    ENCHANTED_DIAMOND: makeProduct('ENCHANTED_DIAMOND', {
      topBuyOrder: 1000,
      topSellOffer: 1200,
      buyPrice: 1200,
      sellPrice: 1000,
      buyMovingWeek: 168_000,
      sellMovingWeek: 168_000,
    }),
    ESSENCE_WITHER: makeProduct('ESSENCE_WITHER', {
      buyOrders: 2, // thao túng: quá ít order
      topBuyOrder: 500,
      topSellOffer: 900,
      buyPrice: 600,
      sellPrice: 500,
    }),
    BAZAAR_COOKIE: makeProduct('BAZAAR_COOKIE'),
  };

  const resDefault = computeBazaarFlips(bazaar, liveItems, {
    budget: 1_000_000,
    minWeeklyVolume: 50_000,
    taxRate: 0.0125,
    sortBy: 'profit',
    hideManipulated: true,
  });

  assert.equal(resDefault.stats.totalRaw, 3);
  assert.equal(resDefault.stats.activeCount, 2);
  assert.equal(resDefault.stats.filteredOutCount, 1);
  assert.equal(resDefault.candidates.length, 1);

  const item = resDefault.candidates[0];
  assert.equal(item.id, 'ENCHANTED_DIAMOND');
  assert.equal(item.buyOrderPrice, 1000.1);
  assert.equal(item.sellOfferPrice, 1199.9);
  assert.ok(Math.abs(item.profitPerUnit - (1199.9 * 0.9875 - 1000.1)) < 0.001);
  assert.equal(item.recommendedQty, 999);

  // Giảm thuế xuống 1.0% phải tăng lợi nhuận trên mỗi đơn vị
  const resLowTax = computeBazaarFlips(bazaar, liveItems, {
    budget: 1_000_000,
    minWeeklyVolume: 50_000,
    taxRate: 0.01,
    sortBy: 'profit',
    hideManipulated: false,
  });
  assert.equal(resLowTax.candidates.length, 2);
  const diamondLowTax = resLowTax.candidates.find((c) => c.id === 'ENCHANTED_DIAMOND');
  const manipItem = resLowTax.candidates.find((c) => c.id === 'ESSENCE_WITHER');
  assert.ok(diamondLowTax.profitPerUnit > item.profitPerUnit);
  assert.equal(manipItem.isManipulated, true);
});

test('parseBudgetInput hỗ trợ nhập tự do và chỉ báo lỗi khi không hợp lệ', () => {
  assert.deepEqual(parseBudgetInput('1000000'), { value: 1_000_000, error: null });
  assert.deepEqual(parseBudgetInput('2.5m'), { value: 2_500_000, error: null });
  assert.deepEqual(parseBudgetInput('500k'), { value: 500_000, error: null });
  assert.deepEqual(parseBudgetInput('1,500,000'), { value: 1_500_000, error: null });

  assert.equal(parseBudgetInput('').value, null);
  assert.ok(parseBudgetInput('').error);
  assert.equal(parseBudgetInput('500').value, null);
  assert.ok(parseBudgetInput('500').error);
  assert.equal(parseBudgetInput('abc').value, null);
  assert.ok(parseBudgetInput('abc').error);
});
