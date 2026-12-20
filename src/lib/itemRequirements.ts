import type { ItemRequirement, LiveItemMeta } from './hypixelApi.ts';
import type { SyncedPlayerProfile } from './playerApi.ts';

export interface PlayerLevels {
  skyblock: number;
  catacombs: number;
  hotm: number;
  garden: number;
  combat: number;
  mining: number;
  farming: number;
  fishing: number;
  enchanting: number;
  foraging: number;
  alchemy: number;
  slayers: Record<string, number>;
}

export const DEFAULT_PLAYER_LEVELS: PlayerLevels = {
  skyblock: 10,
  catacombs: 0,
  hotm: 0,
  garden: 0,
  combat: 12,
  mining: 12,
  farming: 10,
  fishing: 10,
  enchanting: 15,
  foraging: 10,
  alchemy: 10,
  slayers: {},
};

export interface EligibilityResult {
  eligible: boolean;
  reasons: string[];
}

export function levelsFromProfile(profile: SyncedPlayerProfile | null | undefined): PlayerLevels {
  if (!profile) return { ...DEFAULT_PLAYER_LEVELS, slayers: {} };

  const skillMap = new Map<string, number>();
  for (const s of profile.skills || []) {
    skillMap.set(s.key.toLowerCase(), Math.floor(s.level || 0));
  }
  const slayers: Record<string, number> = {};
  for (const sl of profile.slayers || []) {
    slayers[sl.key.toLowerCase()] = Math.floor(sl.level || 0);
  }

  return {
    skyblock: Math.floor(profile.skyblockLevel || 0),
    catacombs: Math.floor(profile.catacombsLevel || 0),
    hotm: Math.floor(profile.hotmLevel || 0),
    garden: Math.floor(profile.gardenLevel || 0),
    combat: skillMap.get('combat') ?? 0,
    mining: skillMap.get('mining') ?? 0,
    farming: skillMap.get('farming') ?? 0,
    fishing: skillMap.get('fishing') ?? 0,
    enchanting: skillMap.get('enchanting') ?? 0,
    foraging: skillMap.get('foraging') ?? 0,
    alchemy: skillMap.get('alchemy') ?? 0,
    slayers,
  };
}

function getSkillLevel(levels: PlayerLevels, skillKey: string): number | null {
  switch (skillKey.toLowerCase()) {
    case 'combat':
      return levels.combat;
    case 'mining':
      return levels.mining;
    case 'farming':
      return levels.farming;
    case 'fishing':
      return levels.fishing;
    case 'enchanting':
      return levels.enchanting;
    case 'foraging':
      return levels.foraging;
    case 'alchemy':
      return levels.alchemy;
    default:
      return null;
  }
}

function checkSingleRequirement(req: ItemRequirement, levels: PlayerLevels): string | null {
  const type = (req.type || '').toUpperCase();

  if (type === 'SKILL' && req.skill && typeof req.level === 'number') {
    const cur = getSkillLevel(levels, req.skill);
    if (cur !== null && cur < req.level) {
      return `Cần ${req.skill.charAt(0) + req.skill.slice(1).toLowerCase()} Lv.${req.level}`;
    }
    return null;
  }

  if (type === 'DUNGEON_SKILL' && typeof req.level === 'number') {
    if (levels.catacombs < req.level) {
      return `Cần Catacombs Lv.${req.level}`;
    }
    return null;
  }

  if (type === 'DUNGEON_TIER') {
    if (levels.catacombs <= 0) {
      return `Cần mở Catacombs (F${req.tier ?? 1})`;
    }
    return null;
  }

  if (type === 'HEART_OF_THE_MOUNTAIN' && typeof req.tier === 'number') {
    if (levels.hotm < req.tier) {
      return `Cần HOTM ${req.tier}`;
    }
    return null;
  }

  if (type === 'GARDEN_LEVEL' && typeof req.level === 'number') {
    if (levels.garden < req.level) {
      return `Cần Garden Lv.${req.level}`;
    }
    return null;
  }

  if (type === 'SLAYER' && req.slayer_boss_type && typeof req.level === 'number') {
    const key = req.slayer_boss_type.toLowerCase();
    const cur = levels.slayers[key] ?? 0;
    if (cur < req.level) {
      return `Cần ${key.charAt(0).toUpperCase() + key.slice(1)} Slayer Lv.${req.level}`;
    }
    return null;
  }

  if (type === 'CRIMSON_ISLE_REPUTATION' || type === 'KUUDRA_COMPLETION') {
    if (levels.combat < 22) {
      return 'Cần Combat Lv.22 (mở Crimson Isle)';
    }
    return null;
  }

  if ((type === 'ANY_OF' || type === 'ONE_OF') && Array.isArray(req.requirements) && req.requirements.length > 0) {
    const subResults = req.requirements.map((sub) => checkSingleRequirement(sub, levels));
    if (subResults.some((msg) => msg === null)) return null;
    return subResults.find((msg) => msg !== null) ?? null;
  }

  return null;
}

export function checkBazaarItemEligibility(
  itemId: string,
  meta: LiveItemMeta | undefined,
  levels: PlayerLevels
): EligibilityResult {
  const reasons: string[] = [];

  // Hypixel Bazaar gate: trading Essence requires Catacombs level 20.
  if (itemId.startsWith('ESSENCE_') && levels.catacombs < 20) {
    reasons.push('Cần Catacombs Lv.20 để mua/bán Essence trên Bazaar');
  }

  if (Array.isArray(meta?.requirements)) {
    for (const req of meta.requirements) {
      const fail = checkSingleRequirement(req, levels);
      if (fail && !reasons.includes(fail)) {
        reasons.push(fail);
      }
    }
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}
