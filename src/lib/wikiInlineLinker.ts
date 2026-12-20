import { ENCHANTMENT_GUIDES } from '../data/enchantments.ts';

export interface WikiLinkTarget {
  title: string;
  itemId?: string;
  category?: string;
}

export interface WikiTextToken {
  text: string;
  target?: WikiLinkTarget;
}

interface TermDef {
  match: string;
  title: string;
  itemId?: string;
  category?: string;
}

const RAW_TERMS: TermDef[] = [
  // Consumables & Currency
  { match: 'Booster Cookie', title: 'Booster Cookie', itemId: 'BOOSTER_COOKIE', category: 'Item' },
  { match: 'God Potion', title: 'God Potion', itemId: 'GOD_POTION_2', category: 'Item' },
  { match: 'Summoning Eye', title: 'Summoning Eye', itemId: 'SUMMONING_EYE', category: 'Item' },
  { match: 'Recombobulator 3000', title: 'Recombobulator 3000', itemId: 'RECOMBOBULATOR_3000', category: 'Item' },
  { match: 'Heavy Pearls', title: 'Heavy Pearl', category: 'Item' },
  { match: 'Heavy Pearl', title: 'Heavy Pearl', category: 'Item' },
  { match: 'Sludge Juice', title: 'Sludge Juice', itemId: 'SLUDGE_JUICE', category: 'Item' },
  { match: 'Luxurious Spool', title: 'Luxurious Spool', itemId: 'LUXURIOUS_SPOOL', category: 'Item' },
  { match: 'Enchanted Lava Bucket', title: 'Enchanted Lava Bucket', itemId: 'ENCHANTED_LAVA_BUCKET', category: 'Item' },
  { match: 'Jacob Ticket', title: "Jacob's Ticket", itemId: 'JACOBS_TICKET', category: 'Item' },
  { match: 'Perfect Topaz', title: 'Perfect Topaz Gemstone', category: 'Item' },
  { match: 'Perfect Jade', title: 'Perfect Jade Gemstone', category: 'Item' },

  // Weapons & Tools
  { match: 'Undead Sword', title: 'Undead Sword', category: 'Weapon' },
  { match: 'Void Sword', title: 'Void Sword', category: 'Weapon' },
  { match: 'Aspect of the End', title: 'Aspect of the End', itemId: 'ASPECT_OF_THE_END', category: 'Weapon' },
  { match: 'AOTE', title: 'Aspect of the End', itemId: 'ASPECT_OF_THE_END', category: 'Weapon' },
  { match: 'Aspect of the Dragons', title: 'Aspect of the Dragons', itemId: 'ASPECT_OF_THE_DRAGON', category: 'Weapon' },
  { match: 'AOTD', title: 'Aspect of the Dragons', itemId: 'ASPECT_OF_THE_DRAGON', category: 'Weapon' },
  { match: 'Grappling Hook', title: 'Grappling Hook', category: 'Tool' },
  { match: 'Fractured Mithril Pickaxe', title: 'Fractured Mithril Pickaxe', category: 'Tool' },
  { match: "Sam's Scythe", title: "Sam's Scythe", category: 'Tool' },
  { match: 'Sam’s Scythe', title: "Sam's Scythe", category: 'Tool' },
  { match: 'Iron Pickaxe', title: 'Iron Pickaxe', category: 'Tool' },
  { match: 'Wand of Mending', title: 'Wand of Mending', category: 'Weapon' },
  { match: 'Mana Flux Power Orb', title: 'Mana Flux Power Orb', category: 'Item' },
  { match: 'Livid Dagger', title: 'Livid Dagger', category: 'Weapon' },
  { match: 'Bouquet of Lies', title: 'Bouquet of Lies', category: 'Weapon' },
  { match: 'Gemstone Gauntlet', title: 'Gemstone Gauntlet', category: 'Tool' },
  { match: 'Ruby Drill', title: 'Ruby Drill TX-15', category: 'Tool' },
  { match: 'Voidedge Katana', title: 'Voidedge Katana', category: 'Weapon' },
  { match: 'Juju Shortbow', title: 'Juju Shortbow', category: 'Weapon' },
  { match: 'Titanium Drill DR-X655', title: 'Titanium Drill DR-X655', category: 'Tool' },
  { match: "Divan's Drill", title: "Divan's Drill", category: 'Tool' },
  { match: 'Divan’s Drill', title: "Divan's Drill", category: 'Tool' },
  { match: 'Hyperion', title: 'Hyperion', category: 'Weapon' },
  { match: "Necron's Handle", title: "Necron's Handle", itemId: 'NECRON_HANDLE', category: 'Item' },
  { match: 'Necron’s Handle', title: "Necron's Handle", itemId: 'NECRON_HANDLE', category: 'Item' },
  { match: 'Implosion', title: 'Implosion', category: 'Item' },
  { match: 'Shadow Warp', title: 'Shadow Warp', category: 'Item' },
  { match: 'Wither Shield', title: 'Wither Shield', category: 'Item' },
  { match: 'Wither Impact', title: 'Wither Impact', category: 'Item' },
  { match: 'Terminator', title: 'Terminator', category: 'Weapon' },
  { match: 'Ultimate Wise V', title: 'Ultimate Wise Enchantment', category: 'Enchantment' },
  { match: 'Soul Eater V', title: 'Soul Eater Enchantment', category: 'Enchantment' },
  { match: 'Overload V', title: 'Overload Enchantment', category: 'Enchantment' },
  { match: 'Smelting Touch', title: 'Smelting Touch Enchantment', category: 'Enchantment' },

  // Armor
  { match: 'Lapis Armor', title: 'Lapis Armor', category: 'Armor' },
  { match: 'Ender Armor', title: 'Ender Armor', category: 'Armor' },
  { match: 'Ender Equipment', title: 'Ender Equipment', category: 'Equipment' },
  { match: 'Glacite Armor', title: 'Glacite Armor', category: 'Armor' },
  { match: 'Young Dragon Armor', title: 'Young Dragon Armor', category: 'Armor' },
  { match: 'Strong Dragon Armor', title: 'Strong Dragon Armor', category: 'Armor' },
  { match: 'Unstable Dragon Armor', title: 'Unstable Dragon Armor', category: 'Armor' },
  { match: 'Shadow Assassin Armor', title: 'Shadow Assassin Armor', category: 'Armor' },
  { match: 'Zombie Knight Chestplate', title: 'Zombie Knight Chestplate', category: 'Armor' },
  { match: 'Final Destination Armor', title: 'Final Destination Armor', category: 'Armor' },
  { match: 'Melon Armor', title: 'Melon Armor', category: 'Armor' },
  { match: 'Cropie Armor', title: 'Cropie Armor', category: 'Armor' },
  { match: 'Squash Armor', title: 'Squash Armor', category: 'Armor' },
  { match: 'Fermento Armor', title: 'Fermento Armor', category: 'Armor' },
  { match: "Necron's Armor", title: "Necron's Armor", category: 'Armor' },
  { match: 'Necron’s Armor', title: "Necron's Armor", category: 'Armor' },
  { match: "Storm's Armor", title: "Storm's Armor", category: 'Armor' },
  { match: 'Storm’s Armor', title: "Storm's Armor", category: 'Armor' },
  { match: 'Goldor Armor', title: "Goldor's Armor", category: 'Armor' },
  { match: 'Maxor Boots', title: "Maxor's Boots", category: 'Armor' },
  { match: 'Armor of Divan', title: 'Armor of Divan', category: 'Armor' },
  { match: 'Divan Armor', title: 'Armor of Divan', category: 'Armor' },
  { match: 'Crimson Armor', title: 'Crimson Armor', category: 'Armor' },
  { match: 'Aurora Armor', title: 'Aurora Armor', category: 'Armor' },

  // Accessories, Compactors, Pets & Minions
  { match: 'Personal Compactor 4000', title: 'Personal Compactor 4000', itemId: 'PERSONAL_COMPACTOR_4000', category: 'Accessory' },
  { match: 'Super Compactor 3000', title: 'Super Compactor 3000', itemId: 'SUPER_COMPACTOR_3000', category: 'Minion Upgrade' },
  { match: "Melody's Hair", title: "Melody's Hair", category: 'Accessory' },
  { match: 'Melody’s Hair', title: "Melody's Hair", category: 'Accessory' },
  { match: "Pig's Foot", title: "Pig's Foot", category: 'Accessory' },
  { match: 'Pig’s Foot', title: "Pig's Foot", category: 'Accessory' },
  { match: 'Hegemony Artifact', title: 'Hegemony Artifact', category: 'Accessory' },
  { match: 'Golden Dragon Egg', title: 'Golden Dragon Pet', category: 'Pet' },
  { match: 'Golden Dragon Pet', title: 'Golden Dragon Pet', category: 'Pet' },
  { match: 'Golden Dragon', title: 'Golden Dragon Pet', category: 'Pet' },
  { match: 'Redstone Minion', title: 'Redstone Minion', category: 'Minion' },
  { match: 'Cobblestone Minion', title: 'Cobblestone Minion', category: 'Minion' },
  { match: 'Slime Minion', title: 'Slime Minion', category: 'Minion' },
  { match: 'Lapis Minion', title: 'Lapis Minion', category: 'Minion' },
  { match: 'Zombie Talisman', title: 'Zombie Talisman', category: 'Accessory' },
  { match: 'Skeleton Talisman', title: 'Skeleton Talisman', category: 'Accessory' },
  { match: 'Village Affinity Talisman', title: 'Village Affinity Talisman', category: 'Accessory' },
  { match: 'Mine Affinity Talisman', title: 'Mine Affinity Talisman', category: 'Accessory' },
  { match: 'Intimidation Talisman', title: 'Intimidation Talisman', category: 'Accessory' },
  { match: 'Scavenger Talisman', title: 'Scavenger Talisman', category: 'Accessory' },
  { match: 'Travel Scroll', title: 'Travel Scrolls', category: 'Item' },

  // NPCs
  { match: 'Elizabeth', title: 'Elizabeth', category: 'NPC' },
  { match: 'Brigette', title: 'Brigette', category: 'NPC' },
  { match: 'Lazy Miner', title: 'Lazy Miner', category: 'NPC' },
  { match: 'Rhys', title: 'Rhys', category: 'NPC' },
  { match: 'Lone Adventurer', title: 'Lone Adventurer', category: 'NPC' },
  { match: 'Maxwell', title: 'Maxwell', category: 'NPC' },
  { match: 'Bubu', title: 'Bubu', category: 'NPC' },
  { match: 'Gwendolyn', title: 'Gwendolyn', category: 'NPC' },
  { match: 'Maddox', title: 'Maddox the Slayer', category: 'NPC' },
  { match: 'Mort', title: 'Mort', category: 'NPC' },
  { match: 'Malik', title: 'Malik', category: 'NPC' },
  { match: 'Anita', title: 'Anita', category: 'NPC' },
  { match: 'Elle', title: 'Elle', category: 'NPC' },
  { match: 'Sam', title: 'Sam', category: 'NPC' },

  // Features & Locations
  { match: 'Chocolate Factory', title: 'Chocolate Factory', category: 'Guide' },
  { match: 'Heart of the Mountain', title: 'Heart of the Mountain', category: 'Guide' },
  { match: 'Crystal Hollows', title: 'Crystal Hollows', category: 'Location' },
  { match: 'Rift Dimension', title: 'The Rift', category: 'Location' },
  { match: 'Crimson Isle', title: 'Crimson Isle', category: 'Location' },
  { match: 'The Garden', title: 'Garden', category: 'Location' },
  { match: 'Bazaar', title: 'Bazaar', category: 'Guide' },
  { match: 'Museum', title: 'Museum', category: 'Guide' },
  { match: 'Kuudra', title: 'Kuudra', category: 'Boss' },
  { match: 'Galatea', title: 'Galatea', category: 'Location' },
  { match: 'Magical Power', title: 'Magical Power', category: 'Guide' },

  // Pets & Minion Upgrades
  { match: 'Wolf Pet', title: 'Wolf Pet', category: 'Pet' },
  { match: 'Silverfish Pet', title: 'Silverfish Pet', category: 'Pet' },
  { match: 'Rabbit Pet', title: 'Rabbit Pet', category: 'Pet' },
  { match: 'Ocelot Pet', title: 'Ocelot Pet', category: 'Pet' },
  { match: 'Monkey Pet', title: 'Monkey Pet', category: 'Pet' },
  { match: 'Squid Pet', title: 'Squid Pet', category: 'Pet' },
  { match: 'Guardian Pet', title: 'Guardian Pet', category: 'Pet' },
  { match: 'Elephant Pet', title: 'Elephant Pet', category: 'Pet' },
  { match: 'Mooshroom Cow', title: 'Mooshroom Cow Pet', category: 'Pet' },
  { match: 'Sheep Pet', title: 'Sheep Pet', category: 'Pet' },
  { match: 'Ammonite Pet', title: 'Ammonite Pet', category: 'Pet' },
  { match: 'Flying Fish', title: 'Flying Fish Pet', category: 'Pet' },
  { match: 'Dolphin Pet', title: 'Dolphin Pet', category: 'Pet' },
  { match: 'Grandma Wolf Pet', title: 'Grandma Wolf Pet', category: 'Pet' },
  { match: 'Diamond Spreading', title: 'Diamond Spreading', itemId: 'DIAMOND_SPREADING', category: 'Minion Upgrade' },
  { match: 'Corrupt Soil', title: 'Corrupt Soil', itemId: 'CORRUPT_SOIL', category: 'Minion Upgrade' },
  { match: 'Exp Share', title: 'Exp Share', category: 'Pet Item' },
  { match: 'Autopet Rules', title: 'Autopet Rules', category: 'Item' },
  { match: 'Experimentation Table', title: 'Experimentation Table', category: 'Item' },

  // Additional Tools, Armor, Utility & Power Stones
  { match: 'Treecapitator', title: 'Treecapitator', category: 'Tool' },
  { match: 'Jungle Axe', title: 'Jungle Axe', category: 'Tool' },
  { match: 'Jungle Pickaxe', title: 'Jungle Pickaxe', category: 'Tool' },
  { match: 'Stonk', title: 'Stonk', category: 'Tool' },
  { match: 'Fungi Cutter', title: 'Fungi Cutter', category: 'Tool' },
  { match: 'Soul Whip', title: 'Soul Whip', category: 'Weapon' },
  { match: 'Rod of the Sea', title: 'Rod of the Sea', category: 'Tool' },
  { match: 'Hellfire Rod', title: 'Hellfire Rod', category: 'Tool' },
  { match: 'Shark Scale Armor', title: 'Shark Scale Armor', category: 'Armor' },
  { match: 'Magma Lord', title: 'Magma Lord Armor', category: 'Armor' },
  { match: 'Sorrow Armor', title: 'Sorrow Armor', category: 'Armor' },
  { match: 'Mineral Armor', title: 'Mineral Armor', category: 'Armor' },
  { match: "Rancher's Boots", title: "Rancher's Boots", category: 'Armor' },
  { match: 'Rancher’s Boots', title: "Rancher's Boots", category: 'Armor' },
  { match: 'Wand of Atonement', title: 'Wand of Atonement', category: 'Weapon' },
  { match: 'Reaper Mask', title: 'Reaper Mask', category: 'Armor' },
  { match: 'Mithril Drill', title: 'Mithril Drill SX-R226', category: 'Tool' },
  { match: 'Spirit Leap', title: 'Spirit Leap', itemId: 'SPIRIT_LEAP', category: 'Item' },
  { match: 'Superboom TNT', title: 'Superboom TNT', itemId: 'SUPERBOOM_TNT', category: 'Item' },
  { match: 'Overgrown Grass', title: 'Overgrown Grass', itemId: 'OVERGROWN_GRASS', category: 'Item' },
  { match: 'Dreadlord Sword', title: 'Dreadlord Sword', category: 'Weapon' },
  { match: 'Ender Monocle', title: 'Ender Monocle', itemId: 'ENDER_MONOCLE', category: 'Item' },
  { match: 'Furball', title: 'Furball', itemId: 'FURBALL', category: 'Item' },
  { match: 'Beating Heart', title: 'Beating Heart', itemId: 'BEATING_HEART', category: 'Item' },
  { match: 'Beacon', title: 'Beacon', category: 'Item' },

  // Extra NPCs
  { match: 'Jacobus', title: 'Jacobus', category: 'NPC' },
  { match: 'Oringo', title: 'Oringo', category: 'NPC' },
  { match: 'Zog', title: 'Zog', category: 'NPC' },
  { match: 'Kat', title: 'Kat', category: 'NPC' },
  { match: 'George', title: 'George', category: 'NPC' },
  { match: 'Tia', title: 'Tia the Fairy', category: 'NPC' },
  { match: 'Carpenter', title: 'Carpenter', category: 'NPC' },
  { match: 'Roddy', title: 'Roddy', category: 'NPC' },
  { match: 'Hina', title: 'Hina', category: 'NPC' },
  { match: 'Dusk', title: 'Dusk', category: 'NPC' },
];

// Dynamically add all enchantment guides (base name + roman-tier aliases)
for (const guide of ENCHANTMENT_GUIDES) {
  RAW_TERMS.push({
    match: guide.name,
    title: guide.name,
    itemId: guide.bazaarId,
    category: 'Enchantment',
  });
  for (const alias of guide.aliases || []) {
    RAW_TERMS.push({
      match: alias,
      title: guide.name,
      itemId: guide.bazaarId,
      category: 'Enchantment',
    });
  }
}

// Sort longest-match-first so multi-word names win over shorter substrings.
const SORTED_TERMS = [...RAW_TERMS].sort((a, b) => b.match.length - a.match.length);

const TERM_LOOKUP = new Map<string, WikiLinkTarget>();
for (const t of SORTED_TERMS) {
  TERM_LOOKUP.set(t.match.toLowerCase(), {
    title: t.title,
    itemId: t.itemId,
    category: t.category,
  });
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const COMBINED_REGEX = new RegExp(
  SORTED_TERMS.map((t) => escapeRegExp(t.match)).join('|'),
  'gi'
);

const WORD_CHAR_RE = /[A-Za-z0-9_]/;

export function tokenizeWikiText(text: string): WikiTextToken[] {
  if (!text) return [];
  const tokens: WikiTextToken[] = [];
  let lastIndex = 0;

  COMBINED_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = COMBINED_REGEX.exec(text)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    const prev = start > 0 ? text[start - 1] : '';
    const next = end < text.length ? text[end] : '';

    // Prevent matching inside a larger English word/identifier (e.g., "Sample" matching "Sam").
    if ((prev && WORD_CHAR_RE.test(prev)) || (next && WORD_CHAR_RE.test(next))) {
      continue;
    }

    const target = TERM_LOOKUP.get(match[0].toLowerCase());
    if (!target) continue;

    if (start > lastIndex) {
      tokens.push({ text: text.slice(lastIndex, start) });
    }
    tokens.push({ text: match[0], target });
    lastIndex = end;
  }

  if (lastIndex < text.length) {
    tokens.push({ text: text.slice(lastIndex) });
  }
  return tokens;
}
