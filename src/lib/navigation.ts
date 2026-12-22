export type MainTabId =
  | 'dashboard'
  | 'progression'
  | 'world'
  | 'codex'
  | 'economy'
  | 'tools';

// Accepts both the 6 new consolidated groups and legacy flat tab IDs.
export type NavTarget =
  | MainTabId
  | 'profile'
  | 'map'
  | 'roadmap'
  | 'ai-advisor'
  | 'quests'
  | 'encyclopedia'
  | 'tierlist'
  | 'market'
  | 'crafting'
  | 'calculators'
  | 'events'
  | 'ai-flip'
  | 'money-guide'
  | 'flip';

export interface SubNavItem {
  id: string;
  label: string;
}

export const GROUP_SUB_TABS: Partial<Record<MainTabId, SubNavItem[]>> = {
  progression: [
    { id: 'roadmap', label: 'Roadmap' },
    { id: 'ai-advisor', label: 'AI Cố Vấn' },
    { id: 'quests', label: 'Nhiệm Vụ' },
    { id: 'profile', label: 'Hồ Sơ IGN' },
  ],
  world: [
    { id: 'map', label: 'Bản Đồ & Fairy Souls' },
    { id: 'events', label: 'Sự Kiện & Cày Cấp' },
  ],
  codex: [
    { id: 'crafting', label: 'Chế Tạo & Trang Bị' },
    { id: 'tierlist', label: 'Bảng Xếp Hạng (S+++ → F)' },
    { id: 'encyclopedia', label: 'Kho Bách Khoa' },
  ],
  economy: [
    { id: 'ai-flip', label: 'AI Dự Đoán Flip' },
    { id: 'money-guide', label: 'Kiếm Tiền Theo Hồ Sơ' },
    { id: 'flip', label: 'Bazaar Flipper' },
    { id: 'market', label: 'Thị Trường Live' },
  ],
};

export const DEFAULT_SUB_TAB: Record<MainTabId, string> = {
  dashboard: '',
  progression: 'roadmap',
  world: 'map',
  codex: 'crafting',
  economy: 'ai-flip',
  tools: 'fishing',
};

const VALID_MAIN = new Set<MainTabId>([
  'dashboard',
  'progression',
  'world',
  'codex',
  'economy',
  'tools',
]);

export function resolveNavTarget(target: NavTarget): { main: MainTabId; sub?: string } {
  switch (target) {
    case 'dashboard':
    case 'progression':
    case 'world':
    case 'codex':
    case 'economy':
    case 'tools':
      return { main: target };
    case 'roadmap':
    case 'ai-advisor':
    case 'quests':
    case 'profile':
      return { main: 'progression', sub: target };
    case 'map':
    case 'events':
      return { main: 'world', sub: target };
    case 'crafting':
    case 'tierlist':
    case 'encyclopedia':
      return { main: 'codex', sub: target };
    case 'ai-flip':
    case 'money-guide':
    case 'flip':
    case 'market':
      return { main: 'economy', sub: target };
    case 'calculators':
      return { main: 'tools' };
  }
}

export function formatHashRoute(main: MainTabId, sub?: string): string {
  if (main === 'dashboard') return '#dashboard';
  return sub ? `#${main}/${sub}` : `#${main}`;
}

export function parseHashRoute(hash: string): { main: MainTabId; sub?: string } | null {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return null;
  const [rawMain, rawSub] = cleaned.split('/').map((s) => s.trim().toLowerCase());
  if (!rawMain) return null;

  if (VALID_MAIN.has(rawMain as MainTabId)) {
    const main = rawMain as MainTabId;
    const validSubs = GROUP_SUB_TABS[main];
    if (rawSub && validSubs?.some((item) => item.id === rawSub)) {
      return { main, sub: rawSub };
    }
    return { main };
  }

  // Fallback for legacy single-segment hashes like #roadmap or #market
  const legacyMap = new Set<string>([
    'profile',
    'map',
    'roadmap',
    'ai-advisor',
    'quests',
    'encyclopedia',
    'tierlist',
    'market',
    'crafting',
    'calculators',
    'events',
    'ai-flip',
    'money-guide',
    'flip',
  ]);
  if (legacyMap.has(rawMain)) {
    return resolveNavTarget(rawMain as NavTarget);
  }
  return null;
}
