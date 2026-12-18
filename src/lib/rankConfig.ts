export type PlayerRank =
  | 'NON'
  | 'VIP'
  | 'VIP_PLUS'
  | 'MVP'
  | 'MVP_PLUS'
  | 'MVP_PLUS_PLUS';

export interface RankConfig {
  id: PlayerRank;
  label: string;
  shortLabel: string;
  badgeClass: string;
  wardrobeSlots: number;
  quickCraft: boolean;
  epicTravelScrolls: boolean;
  runecraftingCap: number;
  profileSlots: number;
  summary: string;
}

export interface WarpCommandInfo {
  command: string;
  label: string;
  mvpPlusOnly: boolean;
}

export const WARP_COMMANDS: WarpCommandInfo[] = [
  { command: '/warp hub', label: 'Hub Island', mvpPlusOnly: false },
  { command: '/warp home', label: 'Private Island', mvpPlusOnly: false },
  { command: '/warp garden', label: 'The Garden', mvpPlusOnly: false },
  { command: '/warp barn', label: 'The Barn', mvpPlusOnly: false },
  { command: '/warp park', label: 'The Park', mvpPlusOnly: false },
  { command: '/warp gold', label: 'Gold Mine', mvpPlusOnly: false },
  { command: '/warp deep', label: 'Deep Caverns', mvpPlusOnly: false },
  { command: '/warp mines', label: 'Dwarven Mines', mvpPlusOnly: false },
  { command: '/warp end', label: 'The End', mvpPlusOnly: false },
  { command: '/warp dhub', label: 'Dungeon Hub', mvpPlusOnly: false },
  { command: '/warp cn', label: 'Crystal Nucleus', mvpPlusOnly: true },
  { command: '/warp drag', label: "Dragon's Nest", mvpPlusOnly: true },
  { command: '/warp isle', label: 'Crimson Isle', mvpPlusOnly: true },
  { command: '/warp smoldering', label: 'Smoldering Tomb', mvpPlusOnly: true },
  { command: '/warp howling', label: 'Howling Cave', mvpPlusOnly: true },
  { command: '/warp void', label: 'Void Sepulture', mvpPlusOnly: true },
];

export const RANK_CONFIGS: Record<PlayerRank, RankConfig> = {
  NON: {
    id: 'NON',
    label: 'Non-Rank (F2P)',
    shortLabel: 'F2P',
    badgeClass:
      'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300',
    wardrobeSlots: 2,
    quickCraft: false,
    epicTravelScrolls: false,
    runecraftingCap: 3,
    profileSlots: 2,
    summary: 'Ưu tiên Personal Compactor, Portal trên đảo, Rare Travel Scrolls & tối ưu 2 slot Wardrobe.',
  },
  VIP: {
    id: 'VIP',
    label: 'VIP',
    shortLabel: 'VIP',
    badgeClass:
      'border-lime-300 bg-lime-50 text-lime-700 dark:border-lime-400/35 dark:bg-lime-500/15 dark:text-lime-300',
    wardrobeSlots: 5,
    quickCraft: true,
    epicTravelScrolls: false,
    runecraftingCap: 25,
    profileSlots: 3,
    summary: 'Đã mở Quick Craft, 5 slot Wardrobe & Runecrafting Lv.25; vẫn cần dùng Rare Travel Scrolls.',
  },
  VIP_PLUS: {
    id: 'VIP_PLUS',
    label: 'VIP+',
    shortLabel: 'VIP+',
    badgeClass:
      'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300',
    wardrobeSlots: 9,
    quickCraft: true,
    epicTravelScrolls: false,
    runecraftingCap: 25,
    profileSlots: 4,
    summary: 'Có Quick Craft, 9 slot Wardrobe & tạo Guild; dùng Rare Scrolls + AOTE để di chuyển.',
  },
  MVP: {
    id: 'MVP',
    label: 'MVP',
    shortLabel: 'MVP',
    badgeClass:
      'border-sky-300 bg-sky-50 text-sky-700 dark:border-sky-400/35 dark:bg-sky-500/15 dark:text-sky-300',
    wardrobeSlots: 13,
    quickCraft: true,
    epicTravelScrolls: false,
    runecraftingCap: 25,
    profileSlots: 4,
    summary: 'Có 13 slot Wardrobe & Quick Craft, thoải mái tách bộ giáp Combat / Mining / Farming / Fishing.',
  },
  MVP_PLUS: {
    id: 'MVP_PLUS',
    label: 'MVP+',
    shortLabel: 'MVP+',
    badgeClass:
      'border-cyan-300 bg-cyan-50 text-cyan-700 dark:border-cyan-400/35 dark:bg-cyan-500/15 dark:text-cyan-300',
    wardrobeSlots: 18,
    quickCraft: true,
    epicTravelScrolls: true,
    runecraftingCap: 25,
    profileSlots: 5,
    summary: 'Mở khóa toàn bộ Epic Travel Scrolls (/warp cn, /warp drag, /warp void...) & full 18 slot Wardrobe.',
  },
  MVP_PLUS_PLUS: {
    id: 'MVP_PLUS_PLUS',
    label: 'MVP++',
    shortLabel: 'MVP++',
    badgeClass:
      'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300',
    wardrobeSlots: 18,
    quickCraft: true,
    epicTravelScrolls: true,
    runecraftingCap: 25,
    profileSlots: 5,
    summary: 'Full đặc quyền SkyBlock: 18 slot Wardrobe, Quick Craft, Epic Travel Scrolls & Nick/Private Games.',
  },
};

export const RANK_LIST: RankConfig[] = [
  RANK_CONFIGS.NON,
  RANK_CONFIGS.VIP,
  RANK_CONFIGS.VIP_PLUS,
  RANK_CONFIGS.MVP,
  RANK_CONFIGS.MVP_PLUS,
  RANK_CONFIGS.MVP_PLUS_PLUS,
];

export function mapApiRankToPlayerRank(raw?: string | null): PlayerRank {
  if (!raw) return 'NON';
  const norm = raw.trim().toUpperCase();
  if (norm === 'SUPERSTAR' || norm === 'MVP_PLUS_PLUS' || norm === 'MVP++') return 'MVP_PLUS_PLUS';
  if (norm === 'MVP_PLUS' || norm === 'MVP+') return 'MVP_PLUS';
  if (norm === 'MVP') return 'MVP';
  if (norm === 'VIP_PLUS' || norm === 'VIP+') return 'VIP_PLUS';
  if (norm === 'VIP') return 'VIP';
  if (norm === 'YOUTUBER' || norm === 'ADMIN' || norm === 'GAME_MASTER' || norm === 'MOD') {
    return 'MVP_PLUS_PLUS';
  }
  return 'NON';
}
