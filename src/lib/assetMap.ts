export type AssetMap = Record<string, string>;

const ALIAS_MAP: Record<string, string> = {
  booster_cookie: 'booster cookie',
  summoning_eye: 'summoning eye',
  recombobulator_3000: 'recombobulator 3000',
  god_potion_2: 'god potion',
  kismet_feather: 'kismet feather',
  treecapitator_axe: 'treecapitator',
  mithril_drill_1: 'mithril drill sx-r226',
  flawless_ruby_gem: 'flawless ruby gemstone',
  enchanted_lapis_lazuli_block: 'enchanted lapis block',
  enchanted_lapis_lazuli: 'enchanted lapis',
  'ench. string': 'enchanted string',
  'ench. eye of ender': 'enchanted eye of ender',
  'ench. diamond': 'enchanted diamond',
  'ench. cobble': 'enchanted cobblestone',
  'ench. redstone block': 'enchanted redstone block',
  'ench. redstone': 'enchanted redstone',
  'ench. coal block': 'enchanted coal block',
  'ench. iron': 'enchanted iron',
  'ench. obsidian': 'enchanted obsidian',
  'ench. lapis block': 'enchanted lapis block',
  'ench. quartz block': 'enchanted quartz block',
  aote: 'aspect of the end',
  'radiant orb': 'mana flux power orb',
};

export function normalizeAssetKey(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/['’]/g, "'")
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function resolveAssetUrl(assetMap: AssetMap, titleOrId?: string | null): string | undefined {
  if (!titleOrId) return undefined;
  const normalized = normalizeAssetKey(titleOrId);
  const aliased = ALIAS_MAP[normalized] || normalized;
  return assetMap[aliased] ?? assetMap[normalized];
}
