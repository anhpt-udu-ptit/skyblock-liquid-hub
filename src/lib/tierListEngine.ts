import type {
  TierCategory,
  TierContext,
  TierListItem,
  TierRank,
  TierStage,
} from '../data/tierList.ts';
import { TIER_ORDER } from '../data/tierList.ts';
import type { EligibilityResult, PlayerLevels } from './itemRequirements.ts';

export interface TierListFilters {
  category: TierCategory | 'all';
  context: TierContext;
  tier: TierRank | 'all';
  stage: TierStage | 'all';
  query: string;
  onlyEligible: boolean;
}

export interface TierGroup {
  tier: TierRank;
  items: TierListItem[];
}

export interface TierListResult {
  filtered: TierListItem[];
  groupedByTier: TierGroup[];
  countsByCategory: Record<TierCategory | 'all', number>;
  countsByTier: Record<TierRank, number>;
  eligibleCount: number;
}

export function checkTierItemEligibility(
  item: TierListItem,
  levels: PlayerLevels
): EligibilityResult {
  const req = item.requirement;
  const reasons: string[] = [];

  if (typeof req.combat === 'number' && req.combat > 0 && levels.combat < req.combat) {
    reasons.push(`Cần Combat Lv.${req.combat} (hiện Lv.${levels.combat})`);
  }
  if (typeof req.catacombs === 'number' && req.catacombs > 0 && levels.catacombs < req.catacombs) {
    reasons.push(`Cần Catacombs Lv.${req.catacombs} (hiện Lv.${levels.catacombs})`);
  }
  if (typeof req.hotm === 'number' && req.hotm > 0 && levels.hotm < req.hotm) {
    reasons.push(`Cần HotM ${req.hotm} (hiện ${levels.hotm})`);
  }
  if (typeof req.mining === 'number' && req.mining > 0 && levels.mining < req.mining) {
    reasons.push(`Cần Mining Lv.${req.mining} (hiện Lv.${levels.mining})`);
  }
  if (typeof req.farming === 'number' && req.farming > 0 && levels.farming < req.farming) {
    reasons.push(`Cần Farming Lv.${req.farming} (hiện Lv.${levels.farming})`);
  }
  if (typeof req.fishing === 'number' && req.fishing > 0 && levels.fishing < req.fishing) {
    reasons.push(`Cần Fishing Lv.${req.fishing} (hiện Lv.${levels.fishing})`);
  }
  if (typeof req.foraging === 'number' && req.foraging > 0 && levels.foraging < req.foraging) {
    reasons.push(`Cần Foraging Lv.${req.foraging} (hiện Lv.${levels.foraging})`);
  }
  if (req.slayer && req.slayer.level > 0) {
    const key = req.slayer.boss.toLowerCase();
    const cur = levels.slayers[key] ?? 0;
    if (cur < req.slayer.level) {
      const bossLabel = key.charAt(0).toUpperCase() + key.slice(1);
      reasons.push(`Cần ${bossLabel} Slayer Lv.${req.slayer.level} (hiện Lv.${cur})`);
    }
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}

export function filterAndGroupTierList(
  items: TierListItem[],
  filters: TierListFilters,
  levels: PlayerLevels
): TierListResult {
  const q = filters.query.trim().toLowerCase();

  const countsByCategory: Record<TierCategory | 'all', number> = {
    all: items.length,
    weapons: 0,
    armor: 0,
    equipment: 0,
    pets: 0,
    arrows: 0,
    tools: 0,
    utility: 0,
  };
  for (const item of items) {
    countsByCategory[item.category] += 1;
  }

  const tierRankIndex = new Map<TierRank, number>(
    TIER_ORDER.map((t, i) => [t, i])
  );

  let eligibleCount = 0;
  const filtered: TierListItem[] = [];

  for (const item of items) {
    if (filters.category !== 'all' && item.category !== filters.category) continue;
    if (filters.context !== 'all' && !item.contexts.includes(filters.context)) continue;
    if (filters.tier !== 'all' && item.tier !== filters.tier) continue;
    if (filters.stage !== 'all' && item.stage !== filters.stage) continue;

    if (q) {
      const hay = `${item.name} ${item.wikiTitle} ${item.keyStats} ${item.whyTier} ${item.howToGet} ${item.recommendedEnchants ?? ''} ${item.requirement.label}`.toLowerCase();
      if (!hay.includes(q)) continue;
    }

    const elig = checkTierItemEligibility(item, levels);
    if (elig.eligible) eligibleCount += 1;
    if (filters.onlyEligible && !elig.eligible) continue;

    filtered.push(item);
  }

  filtered.sort((a, b) => {
    const diff = (tierRankIndex.get(a.tier) ?? 99) - (tierRankIndex.get(b.tier) ?? 99);
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name);
  });

  const countsByTier: Record<TierRank, number> = {
    'S+++': 0,
    'S++': 0,
    'S+': 0,
    S: 0,
    A: 0,
    B: 0,
    C: 0,
    D: 0,
    F: 0,
  };
  const bucketMap = new Map<TierRank, TierListItem[]>();
  for (const t of TIER_ORDER) bucketMap.set(t, []);

  for (const item of filtered) {
    countsByTier[item.tier] += 1;
    bucketMap.get(item.tier)!.push(item);
  }

  const groupedByTier: TierGroup[] = TIER_ORDER.map((tier) => ({
    tier,
    items: bucketMap.get(tier) ?? [],
  })).filter((g) => g.items.length > 0);

  return {
    filtered,
    groupedByTier,
    countsByCategory,
    countsByTier,
    eligibleCount,
  };
}
