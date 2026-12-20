import type { BazaarProduct, LiveItemMeta } from './hypixelApi.ts';
import { checkBazaarItemEligibility, type PlayerLevels } from './itemRequirements.ts';

const ALLOWED_NON_ITEM_PREFIXES = [
  'ENCHANTMENT_',
  'ESSENCE_',
  'SHARD_',
  'FACTION_RABBIT_',
];

export interface BazaarFlipOptions {
  budget: number;
  minWeeklyVolume: number;
  taxRate: number;
  sortBy: 'profit' | 'hourly' | 'roi' | 'volume';
  hideManipulated: boolean;
  searchQuery?: string;
  onlyEligible?: boolean;
  playerLevels?: PlayerLevels;
}

export interface BazaarFlipCandidate extends BazaarProduct {
  displayName: string;
  buyOrderPrice: number;
  sellOfferPrice: number;
  profitPerUnit: number;
  roiPct: number;
  hourlyFlow: number;
  recommendedQty: number;
  totalProfit: number;
  hourlyProfitEst: number;
  isManipulated: boolean;
}

export interface BazaarFlipResult {
  candidates: BazaarFlipCandidate[];
  stats: {
    totalRaw: number;
    activeCount: number;
    filteredOutCount: number;
    filteredByLevelCount: number;
  };
}

function titleCaseWords(raw: string): string {
  return raw
    .split('_')
    .filter(Boolean)
    .map((w) => (/^\d+$/.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
    .join(' ');
}

export function isActiveBazaarProduct(
  p: BazaarProduct,
  liveItems?: Map<string, LiveItemMeta>
): boolean {
  if (p.buySummaryCount <= 0 || p.sellSummaryCount <= 0) return false;
  if (p.topSellOffer <= 0 || p.topBuyOrder <= 0) return false;
  if (p.buyMovingWeek <= 0 || p.sellMovingWeek <= 0) return false;
  if (p.buyOrders <= 0 || p.sellOrders <= 0) return false;

  if (liveItems && liveItems.size > 0) {
    const meta = liveItems.get(p.id);
    if (meta) {
      return !meta.soulbound && !meta.unobtainable;
    }
    return ALLOWED_NON_ITEM_PREFIXES.some((prefix) => p.id.startsWith(prefix));
  }

  return true;
}

export function formatBazaarDisplayName(
  id: string,
  liveItems?: Map<string, LiveItemMeta>
): string {
  const metaName = liveItems?.get(id)?.name;
  if (metaName) return metaName;

  if (id.startsWith('ENCHANTMENT_')) {
    return `${titleCaseWords(id.slice('ENCHANTMENT_'.length))} (Book)`;
  }
  if (id.startsWith('ESSENCE_')) {
    return `${titleCaseWords(id.slice('ESSENCE_'.length))} Essence`;
  }
  if (id.startsWith('SHARD_')) {
    return `${titleCaseWords(id.slice('SHARD_'.length))} Shard`;
  }
  return titleCaseWords(id);
}

export function computeBazaarFlips(
  bazaar: Record<string, BazaarProduct>,
  liveItems: Map<string, LiveItemMeta> | undefined,
  options: BazaarFlipOptions
): BazaarFlipResult {
  const allProducts = Object.values(bazaar);
  const totalRaw = allProducts.length;
  const activeProducts = allProducts.filter((p) => isActiveBazaarProduct(p, liveItems));
  const filteredOutCount = totalRaw - activeProducts.length;

  const q = (options.searchQuery || '').trim().toLowerCase();
  const candidates: BazaarFlipCandidate[] = [];
  let filteredByLevelCount = 0;

  for (const p of activeProducts) {
    if (options.onlyEligible && options.playerLevels) {
      const check = checkBazaarItemEligibility(p.id, liveItems?.get(p.id), options.playerLevels);
      if (!check.eligible) {
        filteredByLevelCount++;
        continue;
      }
    }
    if (p.buyMovingWeek < options.minWeeklyVolume || p.sellMovingWeek < options.minWeeklyVolume) {
      continue;
    }

    const displayName = formatBazaarDisplayName(p.id, liveItems);
    if (q && !displayName.toLowerCase().includes(q) && !p.id.toLowerCase().includes(q)) {
      continue;
    }

    const buyOrderPrice = p.topBuyOrder + 0.1;
    const sellOfferPrice = p.topSellOffer - 0.1;
    if (buyOrderPrice <= 1 || sellOfferPrice <= buyOrderPrice) continue;

    const profitPerUnit = sellOfferPrice * (1 - options.taxRate) - buyOrderPrice;
    if (profitPerUnit <= 0) continue;

    const roiPct = (profitPerUnit / buyOrderPrice) * 100;
    if (roiPct < 0.5) continue;

    const hourlyFlow = Math.min(p.buyMovingWeek, p.sellMovingWeek) / 168;
    const maxAffordableQty = Math.floor(options.budget / buyOrderPrice);
    const recommendedQty = Math.max(
      0,
      Math.min(maxAffordableQty, 71680, Math.max(1, Math.floor(hourlyFlow)))
    );
    if (recommendedQty < 1) continue;

    const totalProfit = profitPerUnit * recommendedQty;
    const hourlyProfitEst = profitPerUnit * Math.min(maxAffordableQty, hourlyFlow);

    const isManipulated =
      p.buyOrders < 3 ||
      p.sellOrders < 3 ||
      (p.buyPrice > 0 && p.topSellOffer > p.buyPrice * 1.35) ||
      (p.sellPrice > 0 && p.topBuyOrder < p.sellPrice * 0.65) ||
      roiPct > 150;

    if (options.hideManipulated && isManipulated) continue;

    candidates.push({
      ...p,
      displayName,
      buyOrderPrice,
      sellOfferPrice,
      profitPerUnit,
      roiPct,
      hourlyFlow,
      recommendedQty,
      totalProfit,
      hourlyProfitEst,
      isManipulated,
    });
  }

  candidates.sort((a, b) => {
    if (options.sortBy === 'hourly') return b.hourlyProfitEst - a.hourlyProfitEst;
    if (options.sortBy === 'roi') return b.roiPct - a.roiPct;
    if (options.sortBy === 'volume') {
      return Math.min(b.buyMovingWeek, b.sellMovingWeek) - Math.min(a.buyMovingWeek, a.sellMovingWeek);
    }
    return b.totalProfit - a.totalProfit;
  });

  return {
    candidates: candidates.slice(0, 30),
    stats: {
      totalRaw,
      activeCount: activeProducts.length,
      filteredOutCount,
      filteredByLevelCount,
    },
  };
}

export function parseBudgetInput(raw: string): { value: number | null; error: string | null } {
  const cleaned = raw.trim().replace(/[\s,_]/g, '');
  if (!cleaned) {
    return { value: null, error: 'Vui lòng nhập ngân sách (tối thiểu 1,000 coins).' };
  }

  const match = cleaned.match(/^(\d+(?:\.\d+)?)([kmb])?$/i);
  if (!match) {
    return { value: null, error: 'Ngân sách không hợp lệ (vd: 500k, 2.5m, 1000000).' };
  }

  const base = Number(match[1]);
  const suffix = (match[2] || '').toLowerCase();
  const mult = suffix === 'b' ? 1_000_000_000 : suffix === 'm' ? 1_000_000 : suffix === 'k' ? 1_000 : 1;
  const amount = base * mult;

  if (!Number.isFinite(amount)) {
    return { value: null, error: 'Ngân sách không hợp lệ (vd: 500k, 2.5m, 1000000).' };
  }
  if (amount < 1_000) {
    return { value: null, error: 'Ngân sách tối thiểu là 1,000 coins.' };
  }

  return { value: Math.round(amount), error: null };
}
