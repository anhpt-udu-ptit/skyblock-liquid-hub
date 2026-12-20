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
  aotd: 'aspect of the dragons',
  'radiant orb': 'mana flux power orb',
  'divan armor': 'armor of divan',
  'dragon armor': 'strong dragon armor',
  'finwave equipment': 'finwave set',
  'ichthyic equipment': 'ichthyic set',
  'gillsplash equipment': 'gillsplash set',
  'skyblock levels': 'skyblock menu',
  'magical power': 'maxwell',
  slayer: 'maddox the slayer',
  bazaar: 'bazaar',
  'the garden': 'the garden',
  'rift dimension': 'rift dimension',
  'the rift': 'rift dimension',
  'heart of the mountain': 'dwarven mines',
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
  if (assetMap[aliased]) return assetMap[aliased];
  if (assetMap[normalized]) return assetMap[normalized];

  // Try stripping parenthetical suffixes like "(Book)", "(AOTE)", "(Lv.100)"
  const stripped = normalized.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  if (stripped && stripped !== normalized) {
    const strippedAlias = ALIAS_MAP[stripped] || stripped;
    if (assetMap[strippedAlias]) return assetMap[strippedAlias];
    if (assetMap[stripped]) return assetMap[stripped];
  }

  // Try converting "... equipment" -> "... set"
  const target = stripped || normalized;
  if (target.endsWith(' equipment')) {
    const setKey = `${target.slice(0, -' equipment'.length)} set`;
    if (assetMap[setKey]) return assetMap[setKey];
  }

  // Generic category icon fallbacks when specific variant icon is absent
  if (target.endsWith(' essence') && assetMap['essence']) {
    return assetMap['essence'];
  }
  if (
    (normalized.includes('(book)') || target.startsWith('enchantment ')) &&
    assetMap['enchantment nerd']
  ) {
    return assetMap['enchantment nerd'];
  }
  if (target.endsWith(' shard') && assetMap['prismarine shard']) {
    return assetMap['prismarine shard'];
  }

  return undefined;
}
