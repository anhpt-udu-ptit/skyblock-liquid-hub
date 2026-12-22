export interface FameRankOption {
  value: number;
  label: string;
  tier: string;
}

export interface BitsShopItem {
  name: string;
  bazaarId: string;
  bitsCost: number;
  note: string;
}

export interface CookieBitsParams {
  cookiePrice: number;
  fameMult: number;
  museumBonusPct: number;
  cookieCount: number;
  hasBitsTalisman: boolean;
}

export interface CookieBitsPlan {
  effectiveMult: number;
  bitsPerCookie: number;
  totalBits: number;
  totalCookieCost: number;
  coinsPerBitBreakEven: number;
  passiveBitsPer30Min: number;
  estPassiveHoursPerCookie: number;
  totalBuffDays: number;
}

export interface BitsStrategySection {
  id: string;
  badge: string;
  title: string;
  summary: string;
  steps: string[];
}

export interface CookieBuffPerk {
  title: string;
  command?: string;
  howToMaximize: string;
}

export const FAME_RANKS: FameRankOption[] = [
  { value: 1.0, tier: 'New Player', label: 'New Player (1.0× • 4,800 Bits)' },
  { value: 1.1, tier: 'Settler', label: 'Settler (1.1× • 5,280 Bits)' },
  { value: 1.2, tier: 'Citizen', label: 'Citizen (1.2× • 5,760 Bits)' },
  { value: 1.3, tier: 'Contributor', label: 'Contributor (1.3× • 6,240 Bits)' },
  { value: 1.4, tier: 'Philanthropist', label: 'Philanthropist (1.4× • 6,720 Bits)' },
  { value: 1.6, tier: 'Patron', label: 'Patron (1.6× • 7,680 Bits)' },
  { value: 1.8, tier: 'Famous Player', label: 'Famous Player (1.8× • 8,640 Bits)' },
  { value: 1.9, tier: 'Attaché', label: 'Attaché (1.9× • 9,120 Bits)' },
  { value: 2.0, tier: 'Ambassador', label: 'Ambassador (2.0× • 9,600 Bits)' },
  { value: 2.04, tier: 'Statesperson', label: 'Statesperson (2.04× • 9,792 Bits)' },
  { value: 2.08, tier: 'Senator', label: 'Senator (2.08× • 9,984 Bits)' },
  { value: 2.12, tier: 'Dignitary', label: 'Dignitary (2.12× • 10,176 Bits)' },
  { value: 2.16, tier: 'Councilor', label: 'Councilor (2.16× • 10,368 Bits)' },
  { value: 2.2, tier: 'Minister', label: 'Minister (2.20× • 10,560 Bits)' },
  { value: 2.24, tier: 'Premier', label: 'Premier (2.24× • 10,752 Bits)' },
  { value: 2.28, tier: 'Chancellor', label: 'Chancellor (2.28× • 10,944 Bits)' },
  { value: 2.32, tier: 'Supreme', label: 'Supreme (2.32× • 11,136 Bits)' },
  { value: 2.4, tier: 'Regent', label: 'Regent (2.40× • 11,520 Bits)' },
  { value: 2.6, tier: 'Imperator', label: 'Imperator (2.60× • 12,480 Bits)' },
];

export const BITS_SHOP_BAZAAR_ITEMS: BitsShopItem[] = [
  { name: 'Kismet Feather', bazaarId: 'KISMET_FEATHER', bitsCost: 1350, note: 'Thanh khoản rất cao, bán khớp ngay' },
  { name: 'Hecatomb I', bazaarId: 'ENCHANTMENT_HECATOMB_1', bitsCost: 6000, note: 'Sách mũ Dungeon — thường Coins/Bit cao' },
  { name: 'Cultivating I', bazaarId: 'ENCHANTMENT_CULTIVATING_1', bitsCost: 4000, note: 'Sách cuốc Farming (+Wisdom & Fortune)' },
  { name: 'Compact I', bazaarId: 'ENCHANTMENT_COMPACT_1', bitsCost: 4000, note: 'Sách cuốc đào Mining (+Wisdom)' },
  { name: 'Toxophilite I', bazaarId: 'ENCHANTMENT_TOXOPHILITE_1', bitsCost: 4000, note: 'Sách cung (+Combat Wisdom)' },
  { name: 'Absorb I', bazaarId: 'ENCHANTMENT_ABSORB_1', bitsCost: 4000, note: 'Sách giáp (+Wisdom/hút sát thương)' },
  { name: 'Champion I', bazaarId: 'ENCHANTMENT_CHAMPION_1', bitsCost: 4000, note: 'Sách kiếm (+Combat Wisdom & Coins)' },
  { name: 'Expertise I', bazaarId: 'ENCHANTMENT_EXPERTISE_1', bitsCost: 4000, note: 'Sách cần câu (+Fishing Wisdom & SCC)' },
];

export const BITS_SHOP_AH_NOTES = [
  'God Potion (1,500 Bits) — bán trên /ah, rất dễ bán khi có sự kiện',
  'Kat Flower (500 Bits) — bán trên /ah, tiện ghép lẻ số Bits dư',
  'Heat Core (3,000 Bits) — bán trên /ah, kiểm tra giá trước khi đổi',
];

export function computeCookieBitsPlan(params: CookieBitsParams): CookieBitsPlan {
  const safeCount = Math.max(1, Math.floor(params.cookieCount || 1));
  const safePrice = Math.max(0, params.cookiePrice || 0);
  const safeFame = Math.max(1, params.fameMult || 1);
  const safeMuseum = Math.max(0, params.museumBonusPct || 0);

  const effectiveMult = Math.round(safeFame * (1 + safeMuseum / 100) * 1000) / 1000;
  const bitsPerCookie = Math.round(4800 * effectiveMult);
  const totalBits = bitsPerCookie * safeCount;
  const totalCookieCost = safePrice * safeCount;
  const coinsPerBitBreakEven = bitsPerCookie > 0 && safePrice > 0 ? safePrice / bitsPerCookie : 0;
  const passiveBitsPer30Min = Math.round(250 * effectiveMult * (params.hasBitsTalisman ? 1.1 : 1));
  const estPassiveHoursPerCookie =
    passiveBitsPer30Min > 0
      ? Math.round((bitsPerCookie / (passiveBitsPer30Min * 2)) * 10) / 10
      : 0;

  return {
    effectiveMult,
    bitsPerCookie,
    totalBits,
    totalCookieCost,
    coinsPerBitBreakEven,
    passiveBitsPer30Min,
    estPassiveHoursPerCookie,
    totalBuffDays: safeCount * 4,
  };
}

export const MAX_BITS_STRATEGIES: BitsStrategySection[] = [
  {
    id: 'raise-cap',
    badge: 'Trục 1 • Tăng Trần',
    title: 'Tăng TỐI ĐA tổng Bits / Cookie (có cộng bù hồi tố)',
    summary:
      'Mỗi khi bạn tăng Fame Rank hoặc Museum Milestone, hệ thống tự động tính bù phần Bits chênh lệch cho TOÀN BỘ các Booster Cookie bạn từng ăn trước đây.',
    steps: [
      'Nâng Fame Rank (1.0× → 2.6×): cứ mỗi 1 Bit tiêu tại Elizabeth = +1 Fame. Đóng góp Community Projects cũng tăng Fame miễn phí.',
      'Nâng Museum Milestone: mỗi bậc Museum cộng thêm +1% nhân dồn vào Bits Multiplier (cũng hồi tố toàn bộ Cookie cũ!).',
      'Nhận Booster Cookie miễn phí cho tài khoản mới tại Elizabeth (Community Center Hub 2, 72, -104) để khởi động vòng quay Bits sớm.',
    ],
  },
  {
    id: 'drain-fast',
    badge: 'Trục 2 • Rút Nhanh',
    title: 'Rút cạn Available Bits nhanh nhất có thể',
    summary:
      'Hoạt động trong game KHÔNG tạo thêm Bits ngoài trần của Cookie — chúng giúp rút nhanh hồ Available Bits về túi nhanh hơn nhiều so với chờ 30 phút.',
    steps: [
      'Đeo Bits Talisman trong Accessory Bag: +10% cơ hội nhân đôi mỗi lần rút Bits (không tăng trần nhưng rút cạn hồ nhanh hơn).',
      'Chơi chủ động nhanh nhất: chạy Dungeon (F5–F7 / Master Mode) và Kuudra rút Bits liên tục sau mỗi run.',
      'Kết hợp hoạt động thường ngày: đánh Slayer Boss, Ender Dragon, Magma Boss, trả đơn Garden Visitors và làm Mining Commissions.',
      'Treo AFK trên Private Island ban đêm: nhờ Cookie Buff miễn kick AFK, mỗi 30 phút tự rút đều ~250 × Multiplier Bits.',
    ],
  },
  {
    id: 'self-sustain',
    badge: 'Trục 3 • Tự Nuôi',
    title: 'Vòng lặp tự nuôi Cookie không lỗ (tới có lãi ròng)',
    summary:
      'Dùng bảng giá live Bazaar bên trên để chọn đúng vật phẩm Coins/Bit cao nhất, quay vòng mua lại Cookie tiếp theo để đẩy Fame Rank.',
    steps: [
      'Trước khi đổi Bits, luôn so sánh top 1 trên Bazaar (Kismet Feather, Hecatomb I, Cultivating I, Compact I, Champion I, Expertise I) với giá AH (God Potion, Heat Core).',
      'Đặt Sell Offer (-0.1 coin) thay vì Insta-sell để tối đa hóa Coins/Bit (đỡ mất chênh lệch spread lớn).',
      'Càng lên Fame Rank cao + Museum cao, số Coins thu về mỗi bánh tăng mạnh — từ hòa vốn dần chuyển sang LÃI RÒNG mỗi 4 ngày!',
    ],
  },
];

export const COOKIE_BUFF_PERKS: CookieBuffPerk[] = [
  {
    title: 'Bộ lệnh từ xa không cần về Hub',
    command: '/bz • /ah • /av • /et • /hex • /ab • /sacks',
    howToMaximize:
      'Mua bán Bazaar, đấu giá, ép sách, mở bàn Enchanting, cất Talisman và lấy đồ từ Sacks ngay giữa Dungeon hoặc Garden — tiết kiệm hàng chục phút di chuyển mỗi ngày.',
  },
  {
    title: '+25 Skill Wisdom cho toàn bộ 12 Skill',
    command: 'Experimentation • Alchemy • Carpentry',
    howToMaximize:
      'Dồn lịch chơi 3 lượt Experimentation Table (Enchanting), pha Potion Alchemy (đặc biệt kỳ Mayor Derpy), Craft-Flip Carpentry và cày Combat/Mining/Farming vào đúng 4 ngày có Cookie.',
  },
  {
    title: '+15 Magic Find liên tục 4 ngày',
    command: 'Slayer • Kuudra • Diana • Scatha',
    howToMaximize:
      'Tập trung đánh boss Slayer (Revenant/Voidgloom/Blaze), săn Summoning Eye, đào Scatha và chạy sự kiện Diana trong thời gian Cookie còn hạn để tối ưu tỷ lệ rơi đồ hiếm.',
  },
  {
    title: 'Không mất Coins & giữ God Potion khi chết',
    command: 'Chết không mất 50% Purse',
    howToMaximize:
      'Tự tin cầm Purse lớn đi Slayer, Dungeon hoặc Crimson Isle mà không cần lo mất nửa ví tiền hay bay mất hiệu ứng God Potion khi vô tình ngã.',
  },
  {
    title: 'Bật bay (/fly) trên đảo & The Garden',
    command: '/fly',
    howToMaximize:
      'Tranh thủ 4 ngày có Cookie để dọn Plot, xây siêu farm Melon/Mushroom/Wart trên The Garden và sắp xếp hệ thống Minion/kho rương nhanh gấp 5 lần.',
  },
  {
    title: 'Miễn nhiễm AFK Kick trên Private Island',
    command: 'AFK Pool không cần xây',
    howToMaximize:
      'Đứng trên Private Island qua đêm để rút sạch hồ Available Bits và giữ Pet tăng tốc Minion (như Rabbit/Ocelot/Magma Cube) hoạt động liên tục.',
  },
  {
    title: 'Bán đồ NPC & tắt/bật hiệu ứng God Potion',
    command: '/trades • /effects',
    howToMaximize:
      'Dọn rác trực tiếp vào menu Trades ngay giữa run; tắt riêng Jump Boost hoặc tùy chỉnh tốc độ khi farm hàng dài trên The Garden cho mượt.',
  },
  {
    title: 'Ưu tiên mua nâng cấp tài khoản bằng Bits',
    command: 'Elizabeth Shop (Hub)',
    howToMaximize:
      'Giai đoạn đầu ưu tiên giữ lại God Potion, sách Compact I / Cultivating I / Champion I / Expertise I và Autopet Rules để tăng tốc độ kiếm tiền trước khi bán Bits lấy coin.',
  },
];
