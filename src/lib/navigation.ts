export type MainTabId =
  | 'dashboard'
  | 'progression'
  | 'world'
  | 'codex'
  | 'economy'
  | 'tools';

// Accepts both the 6 consolidated groups, all 21 sub-tabs, and legacy flat tab IDs.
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
  | 'skills'
  | 'collections'
  | 'upgrades'
  | 'ai-flip'
  | 'money-guide'
  | 'flip'
  | 'fishing'
  | 'cookie'
  | 'minion'
  | 'mp'
  | 'damage'
  | 'skillxp';

export interface SubNavItem {
  id: string;
  label: string;
  desc: string;
  badge?: string;
}

export interface GroupMeta {
  label: string;
  shortLabel: string;
  tagline: string;
}

export const GROUP_META: Record<MainTabId, GroupMeta> = {
  dashboard: {
    label: 'Tổng Quan',
    shortLabel: 'Home',
    tagline: 'Bảng điều khiển, đồng hồ sự kiện, Mayor & bản đồ chức năng',
  },
  progression: {
    label: 'Lộ Trình & Hồ Sơ',
    shortLabel: 'Lộ Trình',
    tagline: 'Đồng bộ tài khoản, AI chẩn đoán & lộ trình từ 0 → Endgame',
  },
  economy: {
    label: 'Kiếm Tiền & Bazaar',
    shortLabel: 'Kiếm Tiền',
    tagline: 'AI dự đoán flip, 24 cách cày tiền theo hồ sơ & giá thị trường live',
  },
  codex: {
    label: 'Trang Bị & Wiki',
    shortLabel: 'Trang Bị',
    tagline: 'Bảng xếp hạng S+++, công thức chế tạo & từ điển toàn bộ vật phẩm',
  },
  world: {
    label: 'Đảo & Cày Cấp',
    shortLabel: 'Cày Cấp',
    tagline: 'Bản đồ Fairy Souls, lịch sự kiện, mẹo cày nhanh 12 Skills & 20 Collections',
  },
  tools: {
    label: 'Máy Tính',
    shortLabel: 'Máy Tính',
    tagline: '6 công cụ tính toán tối ưu câu cá, Cookie, Minion, MP & sát thương',
  },
};

export const GROUP_SUB_TABS: Partial<Record<MainTabId, SubNavItem[]>> = {
  progression: [
    { id: 'roadmap', label: 'Lộ Trình 0 → Endgame', desc: '25 mốc nâng cấp theo từng giai đoạn, tự đồng bộ từ hồ sơ thật' },
    { id: 'ai-advisor', label: 'AI Cố Vấn Nâng Cấp', desc: 'Phân tích nút cổ chai, tự phát hiện cột mốc & hỏi đáp tiếng Việt', badge: 'AI' },
    { id: 'quests', label: 'Chuỗi Nhiệm Vụ', desc: 'Hướng dẫn từng bước các quest quan trọng theo từng đảo' },
    { id: 'profile', label: 'Hồ Sơ & 50 Chỉ Số', desc: 'Đồng bộ IGN siêu realtime 15s, bảng /stats & nhật ký biến động', badge: 'Live' },
  ],
  economy: [
    { id: 'ai-flip', label: 'AI Dự Đoán Flip', desc: 'AI Autopilot, Ensemble 3/3, Craft 2 tầng & theo dõi PnL thật', badge: 'AI' },
    { id: 'money-guide', label: 'Kiếm Tiền Theo Hồ Sơ', desc: '24 phương pháp meta, Combo 3 tầng, The Forge & NPC 640×/ngày', badge: 'Hot' },
    { id: 'flip', label: 'Bazaar Flipper', desc: 'Quét biên lợi nhuận Buy Order / Sell Offer & lọc cấp độ mua' },
    { id: 'market', label: 'Giá Bazaar & AH Live', desc: 'Tra cứu nhanh giá thị trường, khối lượng & đấu giá BIN' },
  ],
  codex: [
    { id: 'crafting', label: 'Chế Tạo & Lộ Trình Đồ', desc: 'Công thức 3×3 / Forge kèm giá live & cây nâng cấp vũ khí' },
    { id: 'tierlist', label: 'Xếp Hạng Đồ (S+++ → F)', desc: 'So sánh vũ khí, giáp, pet, mũi tên & công cụ theo bối cảnh', badge: 'Hot' },
    { id: 'encyclopedia', label: 'Từ Điển Vật Phẩm & NPC', desc: 'Tra cứu quái, 112 NPC, 293 Fairy Souls & 19,000+ trang Wiki' },
  ],
  world: [
    { id: 'map', label: 'Bản Đồ & Fairy Souls', desc: 'Bản đồ tương tác các đảo kèm tọa độ Fairy Souls & NPC' },
    { id: 'events', label: 'Lịch Sự Kiện Live', desc: 'Đếm ngược sự kiện, chuẩn bị đồ & hướng dẫn tối đa phần thưởng', badge: 'Live' },
    { id: 'skills', label: 'Cày 12 Skills Nhanh', desc: 'Lộ trình Early → Late & nguồn Wisdom tối đa cho từng Skill' },
    { id: 'collections', label: '20 Collections Cốt Lõi', desc: 'Thứ tự ưu tiên mở khóa, setup Minion & cách farm nhanh nhất' },
    { id: 'upgrades', label: 'Hệ Thống & Cơ Chế', desc: '8 trụ cột nâng cấp bắt buộc & cẩm nang cơ chế SkyBlock' },
  ],
  tools: [
    { id: 'fishing', label: 'Tối Ưu Câu Cá', desc: 'Cân chỉnh Fishing Speed cap 300/350, SCC 100%, Pet & Mồi' },
    { id: 'cookie', label: 'Cookie & Bits', desc: 'Tính lời Booster Cookie theo Fame Rank, Museum & Bits Shop' },
    { id: 'minion', label: 'Lãi Minion 24/7', desc: 'Ước tính thu nhập Slime/Snow/Clay/Redstone mỗi ngày & tuần' },
    { id: 'mp', label: 'Magical Power', desc: 'Gợi ý Power Stone & Tuning Points tối ưu theo lối chơi' },
    { id: 'damage', label: 'Tính Sát Thương', desc: 'Kiểm tra tỷ lệ Strength : Crit Damage & sát thương đầu ra' },
    { id: 'skillxp', label: 'Tính Giờ Skill XP', desc: 'Tính chính xác số XP & giờ cày cần để đạt cấp mục tiêu' },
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
    case 'skills':
    case 'collections':
    case 'upgrades':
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
    case 'fishing':
    case 'cookie':
    case 'minion':
    case 'mp':
    case 'damage':
    case 'skillxp':
      return { main: 'tools', sub: target };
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
    'skills',
    'collections',
    'upgrades',
    'ai-flip',
    'money-guide',
    'flip',
    'fishing',
    'cookie',
    'minion',
    'mp',
    'damage',
    'skillxp',
  ]);
  if (legacyMap.has(rawMain)) {
    return resolveNavTarget(rawMain as NavTarget);
  }
  return null;
}
