import type { NavTarget } from '../lib/navigation.ts';

export type MoneyCategory =
  | 'Farming'
  | 'Mining'
  | 'Combat'
  | 'Dungeons & Kuudra'
  | 'Fishing & Events'
  | 'Economy & Flip'
  | 'Passive 24/7';

export type MoneyPlaystyle = 'active' | 'no-gear' | 'flipping' | 'semi-passive' | 'passive';

export type MoneyStage = 'Starter' | 'Early' | 'Early-Mid' | 'Mid' | 'Late' | 'Endgame';

export interface MoneyMethodRequirements {
  skyblockLevel?: number;
  minBudgetCoins?: number;
  magicalPower?: number;
  catacombsLevel?: number;
  hotmLevel?: number;
  mithrilPowder?: number;
  gemstonePowder?: number;
  gardenLevel?: number;
  uniqueMinions?: number;
  skills?: Partial<Record<string, number>>;
  slayers?: Partial<Record<string, number>>;
}

export interface MoneyPriceAnchor {
  bazaarId: string;
  baselineSellPrice: number;
  weight: number;
}

export interface MoneyMakingMethod {
  id: string;
  name: string;
  shortDesc: string;
  category: MoneyCategory;
  playstyle: MoneyPlaystyle;
  stage: MoneyStage;
  baseCoinsPerHourMin: number;
  baseCoinsPerHourMax: number;
  isDailyOrPassive?: boolean;
  effortMinutesPerDay?: number;
  requirements: MoneyMethodRequirements;
  priceAnchors?: MoneyPriceAnchor[];
  mayorBoosts?: Partial<Record<string, number>>;
  location: string;
  warpCommand?: string;
  gearNeeded: string[];
  steps: string[];
  proTips: string[];
  linkedToolTab?: NavTarget;
  wikiTitle: string;
}

export interface NpcDailyFlipItem {
  bazaarId: string;
  name: string;
  npcName: string;
  location: string;
  npcBuyPrice: number;
  dailyLimit: number;
}

export interface ForgeRecipeInput {
  bazaarId: string;
  name: string;
  qty: number;
}

export interface ForgeProfitRecipe {
  id: string;
  outputId: string;
  outputName: string;
  hotmRequired: number;
  durationHours: number;
  inputs: ForgeRecipeInput[];
}

export interface WealthGoalPreset {
  id: string;
  label: string;
  targetCoins: number;
  bazaarId?: string;
  note: string;
}

export const MONEY_MAKING_METHODS: MoneyMakingMethod[] = [
  {
    id: 'hub-wheat-starter',
    name: 'Farm Lúa Mì Hub & Mở Khóa Bazaar (0 vốn)',
    shortDesc: 'Kiếm 100k–500k đầu tiên ngay trong 15–30 phút đầu game để mua đồ cơ bản và mở khóa Bazaar.',
    category: 'Farming',
    playstyle: 'no-gear',
    stage: 'Starter',
    baseCoinsPerHourMin: 800_000,
    baseCoinsPerHourMax: 1_800_000,
    requirements: {},
    location: 'Hub Island — Farm Ruins (38, 71, -110)',
    warpCommand: '/warp hub',
    gearNeeded: ['Rookie Hoe (mua ở Farm Merchant)', 'Harvesting V'],
    steps: [
      'Gặp Farm Merchant mua Rookie Hoe rồi chạy ra cánh đồng Wheat ở Hub.',
      'Vừa gặt lúa vừa bán Wheat + Seeds cho NPC để gom vốn ban đầu.',
      'Đẩy Farming, Mining, Foraging lên Lv.7 để mở khóa Bazaar ngay.',
    ],
    proTips: ['Nâng sớm Enchant Harvesting V và giữ Wheat Collection để mở khóa hướng dẫn Garden.'],
    wikiTitle: 'Wheat',
  },
  {
    id: 'npc-daily-buy-flip',
    name: 'Vòng Mua Giới Hạn NPC 640×/Ngày Bán Bazaar',
    shortDesc: 'Mất đúng 4 phút mỗi ngày mua rẻ các món giới hạn 640× tại Hub/Graveyard rồi bán lên Bazaar ăn chênh lệch chắc chắn.',
    category: 'Economy & Flip',
    playstyle: 'flipping',
    stage: 'Starter',
    baseCoinsPerHourMin: 3_000_000,
    baseCoinsPerHourMax: 9_000_000,
    isDailyOrPassive: true,
    effortMinutesPerDay: 5,
    requirements: { skills: { farming: 7 } },
    priceAnchors: [
      { bazaarId: 'PACKED_ICE', baselineSellPrice: 120, weight: 0.4 },
      { bazaarId: 'FLINT', baselineSellPrice: 15, weight: 0.3 },
      { bazaarId: 'QUARTZ', baselineSellPrice: 40, weight: 0.3 },
    ],
    location: 'Hub — Builder, Adventurer, Pat, Lumber Merchant',
    warpCommand: '/warp hub',
    gearNeeded: ['Vốn lẻ ~50k–150k coins', 'Personal Compactor 4000 (tiện hơn)'],
    steps: [
      'Xem bảng Vòng Chạy NPC 4 Phút Hôm Nay để chọn các mặt hàng đang lãi cao nhất.',
      'Chạy quanh Builder, Adventurer và Alchemist mua đủ giới hạn 640×/món.',
      'Gom thành dạng Enchanted rồi đặt Sell Offer lên Bazaar để tối đa hóa lãi ròng.',
    ],
    proTips: ['Thực hiện đều mỗi ngày sau giờ reset — tỷ suất sinh lời trên vốn thường vượt 50%–200%.'],
    linkedToolTab: 'money-guide',
    wikiTitle: 'Builder',
  },
  {
    id: 'ender-nodes-mining',
    name: 'Đào Ender Nodes & Săn Endermite Nest',
    shortDesc: 'Cách kiếm tiền ổn định Early Game không cần gear đắt tiền, đồng thời cày thêm Mining XP & Grand EXP Bottle.',
    category: 'Mining',
    playstyle: 'active',
    stage: 'Early',
    baseCoinsPerHourMin: 3_500_000,
    baseCoinsPerHourMax: 7_500_000,
    requirements: { skills: { mining: 12, combat: 12 } },
    priceAnchors: [
      { bazaarId: 'MITE_GEL', baselineSellPrice: 25_000, weight: 0.45 },
      { bazaarId: 'GRAND_EXP_BOTTLE', baselineSellPrice: 4_500, weight: 0.35 },
      { bazaarId: 'ENCHANTED_ENDSTONE', baselineSellPrice: 1_200, weight: 0.2 },
    ],
    location: 'The End — Tầng trên & quanh Dragon’s Nest',
    warpCommand: '/warp end',
    gearNeeded: ['Glacite Armor hoặc Ender Armor', 'Bandaged Mithril Pickaxe (Fortune III+)', 'Aspect of the End'],
    steps: [
      'Di chuyển quanh vách đá tím ở The End, tìm các block End Stone / Obsidian có hạt sáng màu tím.',
      'Đào block phát sáng để rơi Titanic/Grand EXP Bottle, Ender Pearl, Mite Gel và Ender Armor.',
      'Bán Ender Armor thừa cho NPC (10k coins/món) và xả nguyên liệu lên Bazaar.',
    ],
    proTips: ['Dùng God Potion + Speed cao để xoay vòng End nhanh hơn 30%–40%.'],
    wikiTitle: 'Ender Node',
  },
  {
    id: 'arachne-calling-keeper',
    name: 'Triệu Hồi Arachne T1/T2 Lấy Soul String',
    shortDesc: 'Nguồn tiền Early-Mid cực ổn nhờ bán Soul String + Luxurious Spool + tiền rơi trực tiếp từ boss Arachne.',
    category: 'Combat',
    playstyle: 'active',
    stage: 'Early',
    baseCoinsPerHourMin: 5_000_000,
    baseCoinsPerHourMax: 11_000_000,
    requirements: { skills: { combat: 15 }, magicalPower: 80 },
    priceAnchors: [
      { bazaarId: 'SOUL_STRING', baselineSellPrice: 5_000, weight: 0.6 },
      { bazaarId: 'LUXURIOUS_SPOOL', baselineSellPrice: 80_000, weight: 0.4 },
    ],
    location: 'Spider’s Den — Arachne’s Sanctuary (-283, 49, -180)',
    warpCommand: '/warp spider',
    gearNeeded: ['Void Sword hoặc Aspect of the Dragons', 'Ender Armor / Unstable Dragon Armor', 'God Potion'],
    steps: [
      'Tìm lobby đang đánh Arachne hoặc tự gom Arachne Keeper Fragment đặt lên bệ.',
      'Đánh boss Arachne (ưu tiên T1/T2 liên tục khi mới đủ damage) để lấy Soul String & Arachne’s Calling.',
      'Bán Soul String lên Bazaar, còn giáp/đồ thừa bán thẳng NPC.',
    ],
    proTips: ['Nếu đi cùng bạn/lobby đông, luân phiên đặt Calling để tối ưu số boss/giờ.'],
    wikiTitle: 'Arachne',
  },
  {
    id: 'treasure-hoarders-glacite',
    name: 'Săn Treasure Hoarders & Glacite Walkers',
    shortDesc: 'Kiếm Starfall, Treasurite và Glacite Jewel cực đều ở Dwarven Mines — hợp cho người đang đẩy Mining đầu game.',
    category: 'Mining',
    playstyle: 'active',
    stage: 'Early',
    baseCoinsPerHourMin: 4_500_000,
    baseCoinsPerHourMax: 9_500_000,
    requirements: { skills: { mining: 12, combat: 15 } },
    priceAnchors: [
      { bazaarId: 'STARFALL', baselineSellPrice: 1_500, weight: 0.4 },
      { bazaarId: 'TREASURITE', baselineSellPrice: 55_000, weight: 0.3 },
      { bazaarId: 'GLACITE_JEWEL', baselineSellPrice: 180_000, weight: 0.3 },
    ],
    location: 'Dwarven Mines — Upper Mines & Great Ice Wall',
    warpCommand: '/warp mines',
    gearNeeded: ['Aspect of the Dragons', 'Pickaxe bất kỳ (giết Glacite Walkers nhanh gấp 5×)', 'Young Dragon Armor'],
    steps: [
      'Chạy quanh Upper Mines săn Treasure Hoarders rơi Starfall & Treasurite.',
      'Hoặc đứng ở Great Ice Wall cầm Pickaxe one-shot Glacite Walkers lấy Glacite Jewel.',
      'Đưa Glacite Jewel vào The Forge đúc Bejeweled Handle để nhân thêm lãi.',
    ],
    proTips: ['Mang Grandma Wolf Pet hoặc Griffin Pet tăng Magic Find khi cày Treasurite/Jewel.'],
    wikiTitle: 'Glacite Walker',
  },
  {
    id: 'rift-zero-coin-grind',
    name: 'Rift Dimension (0 Vốn Ngoài): Berberis & Exportable Carrots',
    shortDesc: 'Đường kiếm tiền đột phá nhất cho tài khoản ít vốn: không cần gear ngoài, chỉ cần vào Rift bằng Wizard Tower.',
    category: 'Combat',
    playstyle: 'no-gear',
    stage: 'Early-Mid',
    baseCoinsPerHourMin: 15_000_000,
    baseCoinsPerHourMax: 32_000_000,
    requirements: { skyblockLevel: 12 },
    priceAnchors: [
      { bazaarId: 'BERBERIS_FUEL_INJECTOR', baselineSellPrice: 450_000, weight: 0.55 },
      { bazaarId: 'EXPORTABLE_CARROTS', baselineSellPrice: 280_000, weight: 0.45 },
    ],
    location: 'Hub — Wizard Tower (44, 122, 72) → The Rift',
    warpCommand: '/warp wizard',
    gearNeeded: ['Không cần gear ngoài!', 'Tận dụng cổng Rift miễn phí mỗi 4 giờ hoặc Grand EXP Bottle'],
    steps: [
      'Mở khóa tuyến nhiệm vụ Rift tới Dreadfarm & Stillgore Château.',
      'Farm Wilted Berberis chế tạo Berberis Fuel Injector hoặc farm Exportable Carrots.',
      'Đưa vật phẩm qua Rift Transfer Chest rồi bán lên Bazaar với biên lãi cực cao.',
    ],
    proTips: ['Kết hợp nhặt Enigma Souls + Timecharms để vừa kiếm tiền vừa cộng hàng trăm SkyBlock XP.'],
    wikiTitle: 'The Rift',
  },
  {
    id: 'zealot-bruiser-eyes',
    name: 'Săn Zealot Bruisers Lấy Summoning Eye',
    shortDesc: 'Phương pháp Combat kinh điển ở The End: dễ chơi, vừa kiếm tiền nhanh vừa kéo Combat XP và Bestiary.',
    category: 'Combat',
    playstyle: 'active',
    stage: 'Early-Mid',
    baseCoinsPerHourMin: 8_000_000,
    baseCoinsPerHourMax: 16_000_000,
    requirements: { skills: { combat: 18 }, magicalPower: 180, minBudgetCoins: 3_000_000 },
    priceAnchors: [{ bazaarId: 'SUMMONING_EYE', baselineSellPrice: 1_100_000, weight: 1.0 }],
    location: 'The End — Bruiser Hideout (-595, 70, -280)',
    warpCommand: '/warp end',
    gearNeeded: ['Wise Dragon Armor + Frozen Scythe hoặc Aspect of the Dragons', 'Enderman Pet / Mythic Enderman Pet', 'God Potion'],
    steps: [
      'Đảm bảo one-shot được Zealot Bruiser (65,000 HP) với tốc độ chạy 400%+.',
      'Chạy vòng tròn theo luồng spawn trong Bruiser Hideout (tỷ lệ rơi mắt cao hơn thường).',
      'Khi rơi Summoning Eye, bán Sell Offer lên Bazaar để thu trọn tiền.',
    ],
    proTips: ['Gắn Enchant Looting IV + Luck VI và cầm Mythic Enderman Pet để tăng mạnh tỷ lệ rơi mắt.'],
    wikiTitle: 'Summoning Eye',
  },
  {
    id: 'ai-bazaar-autopilot-flip',
    name: 'AI Autopilot Bazaar Order & Craft-Flip 2 Tầng',
    shortDesc: 'Tự động chia vốn theo Fractional Kelly + Ensemble 3/3 và quét cả chuỗi Craft-Flip 2 tầng theo giá Bazaar thời gian thực.',
    category: 'Economy & Flip',
    playstyle: 'flipping',
    stage: 'Early-Mid',
    baseCoinsPerHourMin: 4_000_000,
    baseCoinsPerHourMax: 75_000_000,
    requirements: { skills: { farming: 7 }, minBudgetCoins: 500_000 },
    location: 'Bazaar (Hub -32, 71, -76) hoặc /bz với Booster Cookie',
    warpCommand: '/bz',
    gearNeeded: ['Vốn tiền mặt trong Purse + Bank', 'Booster Cookie (mở lệnh từ xa)'],
    steps: [
      'Mở tab AI Dự Đoán Flip — chế độ AI Autopilot sẽ tự lấy 85% Purse+Bank và chọn số slot tối ưu.',
      'Ưu tiên các kèo có huy hiệu Ensemble 3/3 và đủ Collection nếu là Craft-Flip.',
      'Bấm Theo dõi lệnh để AI tự báo khi bị đè giá (+0.1c) hoặc đạt vùng chốt lời.',
    ],
    proTips: ['Luôn đặt Buy Order trước rồi Sell Offer sau — không bao giờ Insta-Buy trừ kèo Craft-Flip lãi tức thì.'],
    linkedToolTab: 'ai-flip',
    wikiTitle: 'Bazaar',
  },
  {
    id: 'dwarven-forge-passive',
    name: 'Đúc Đồ The Forge 5 Slot Thụ Động',
    shortDesc: 'Kiếm hàng triệu coins/ngày chỉ mất 3–5 phút thu đồ và đặt lượt đúc mới ở Dwarven Forge.',
    category: 'Mining',
    playstyle: 'semi-passive',
    stage: 'Early-Mid',
    baseCoinsPerHourMin: 6_000_000,
    baseCoinsPerHourMax: 24_000_000,
    isDailyOrPassive: true,
    effortMinutesPerDay: 5,
    requirements: { hotmLevel: 2, minBudgetCoins: 2_000_000 },
    priceAnchors: [
      { bazaarId: 'REFINED_MITHRIL', baselineSellPrice: 1_200_000, weight: 0.4 },
      { bazaarId: 'GEMSTONE_MIXTURE', baselineSellPrice: 1_500_000, weight: 0.35 },
      { bazaarId: 'MITHRIL_PLATE', baselineSellPrice: 11_000_000, weight: 0.25 },
    ],
    location: 'Dwarven Mines — The Forge (0, 148, -69)',
    warpCommand: '/warp forge',
    gearNeeded: ['HOTM 2–7', 'Perk Quick Forge (HOTM 5) càng cao càng lời'],
    steps: [
      'Mở tab Xưởng Đúc The Forge Live bên dưới để xem công thức có lãi/slot/giờ cao nhất hôm nay.',
      'Đặt Buy Order nguyên liệu trên Bazaar, mang vào The Forge nạp đầy toàn bộ slot.',
      'Khi xong (hoặc mỗi sáng/tối), thu thành phẩm đặt Sell Offer và nối tiếp mẻ mới.',
    ],
    proTips: ['Mở tối đa Quick Forge + Cole / Mining Fiesta để rút ngắn thời gian đúc tối đa.'],
    linkedToolTab: 'money-guide',
    wikiTitle: 'The Forge',
  },
  {
    id: 'garden-early-melon-mushroom',
    name: 'Garden Farming: Mushroom / Melon + Bắt Pest Cơ Bản',
    shortDesc: 'Cày tiền ổn định, ít áp lực (có thể xem video song song) và kéo Farming Skill + Garden Level cực nhanh.',
    category: 'Farming',
    playstyle: 'active',
    stage: 'Early-Mid',
    baseCoinsPerHourMin: 8_000_000,
    baseCoinsPerHourMax: 16_000_000,
    requirements: { gardenLevel: 5, skills: { farming: 25 }, minBudgetCoins: 10_000_000 },
    mayorBoosts: { Finnegan: 1.25 },
    location: 'The Garden (/warp garden)',
    warpCommand: '/warp garden',
    gearNeeded: ['Melon Armor / Cropie Armor', 'Fungi Cutter hoặc Melon Dicer', 'Rabbit Pet (XP) / Elephant Pet (tiền)'],
    steps: [
      'Dựng farm Mushroom/Melon chuẩn preset trong Garden để giữ chuột một tay chạy mượt.',
      'Mỗi khi báo Pest xuất hiện, dùng Vacuum hút sạch để tránh bị trừ Farming Fortune và ăn drop hiếm.',
      'Bán thẳng NPC (Melon) hoặc Sell Offer lên Bazaar.',
    ],
    proTips: ['Dưới Farming 40 hãy farm Mushroom trước để tối đa XP, sau đó chuyển Melon/Squash để tối đa tiền.'],
    wikiTitle: 'The Garden',
  },
  {
    id: 'slime-minion-afk-247',
    name: 'Dàn Slime Minion T11 AFK 24/7 (Corrupt Soil + Hopper)',
    shortDesc: 'In tiền tự động kể cả khi tắt máy ngủ — càng nhiều Minion Slots càng sinh lời khủng, nhân đôi dưới Mayor Derpy.',
    category: 'Passive 24/7',
    playstyle: 'passive',
    stage: 'Mid',
    baseCoinsPerHourMin: 2_000_000,
    baseCoinsPerHourMax: 6_500_000,
    isDailyOrPassive: true,
    effortMinutesPerDay: 2,
    requirements: { uniqueMinions: 12, minBudgetCoins: 25_000_000 },
    mayorBoosts: { Derpy: 2.0 },
    location: 'Private Island (/is)',
    warpCommand: '/is',
    gearNeeded: ['Slime Minion T11', 'Corrupt Soil', 'Enchanted Hopper', 'Diamond Spreading / Minion Expander', 'Enchanted Lava Bucket'],
    steps: [
      'Xây khu nhốt Slime trên Private Island và đặt toàn bộ slot bằng Slime Minion T11.',
      'Gắn Corrupt Soil + Enchanted Hopper + Enchanted Lava Bucket + Diamond Spreading.',
      'Đợi offline và thu tiền định kỳ — đặc biệt canh thời điểm Mayor Derpy đăng quang để thu double!',
    ],
    proTips: ['Dùng công cụ Tính Minion trong tab Công Cụ để ước tính chính xác số ngày hoàn vốn dàn Minion.'],
    linkedToolTab: 'minion',
    wikiTitle: 'Slime Minion',
  },
  {
    id: 'booster-cookie-bits-profit',
    name: 'Tối Ưu Booster Cookie & Đổi Bits Shop Theo Fame Rank',
    shortDesc: 'Biến mỗi Booster Cookie thành nguồn lãi thụ động nhờ đổi God Potion / Kismet Feather theo hệ số Fame Rank.',
    category: 'Passive 24/7',
    playstyle: 'passive',
    stage: 'Mid',
    baseCoinsPerHourMin: 1_500_000,
    baseCoinsPerHourMax: 8_000_000,
    isDailyOrPassive: true,
    effortMinutesPerDay: 2,
    requirements: { minBudgetCoins: 12_000_000 },
    priceAnchors: [{ bazaarId: 'BOOSTER_COOKIE', baselineSellPrice: 12_000_000, weight: 1.0 }],
    location: 'Community Center — Elizabeth (2, 72, -104)',
    warpCommand: '/hub',
    gearNeeded: ['Booster Cookie', 'Bits Talisman (nên có sớm)'],
    steps: [
      'Mở tab Công Cụ → Cookie & Bits để xem chính xác món Bits Shop lời coin/bit cao nhất hôm nay.',
      'Duy trì Cookie Buff liên tục để cộng thêm +25 Skill Wisdom và tích Bits mỗi 30 phút online.',
      'Lấy thêm Bits Talisman và tăng Fame Rank bằng cách góp tiền/đồ ở Elizabeth.',
    ],
    proTips: ['Không vứt Bits cho các món lỗ — chỉ đổi top 1–2 vật phẩm có tỷ giá coin/bit cao nhất.'],
    linkedToolTab: 'cookie',
    wikiTitle: 'Booster Cookie',
  },
  {
    id: 'exp-share-pet-leveling',
    name: 'Nuôi Pet Lv.100/200 Bằng Exp Share Khi Đang Farm',
    shortDesc: 'Cộng thêm 3M–14M/giờ thụ động hoàn toàn trong lúc bạn vẫn cày Combat, Alchemy, Mining hoặc Dungeon.',
    category: 'Passive 24/7',
    playstyle: 'semi-passive',
    stage: 'Mid',
    baseCoinsPerHourMin: 3_000_000,
    baseCoinsPerHourMax: 14_000_000,
    requirements: { skills: { taming: 25 }, minBudgetCoins: 10_000_000 },
    location: 'Mọi hoạt động cày Skill XP / Dungeon',
    gearNeeded: ['Pet Lv.1 có giá trị khi lên Lv.100 (Lion, Sheep, Wither Skeleton, Baby Yeti...)', 'Exp Share (hoặc 3 Slot Exp Share)'],
    steps: [
      'Mua Pet Lv.1 chênh lệch giá tốt giữa Lv.1 và Lv.100 trên Auction House.',
      'Gắn Exp Share hoặc gọi trực tiếp khi cày Alchemy/Enchanting/F6.',
      'Khi Pet đạt Lv.100, treo bán BIN trên Auction House thu chênh lệch.',
    ],
    proTips: ['Khi Mayor Derpy +50% Skill XP, việc kéo Pet lên Lv.100 lời gấp rưỡi bình thường!'],
    wikiTitle: 'Exp Share',
  },
  {
    id: 'crystal-hollows-powder-sludge',
    name: 'Đào Rương Powder Kết Hợp Sludge Juice (Jungle)',
    shortDesc: 'Vừa cày Mithril/Gemstone Powder lên 4M/4M vừa kiếm 11M–22M/giờ chắc chắn từ Sludge Juice.',
    category: 'Mining',
    playstyle: 'active',
    stage: 'Mid',
    baseCoinsPerHourMin: 11_000_000,
    baseCoinsPerHourMax: 22_000_000,
    requirements: { hotmLevel: 6, skills: { mining: 30 }, minBudgetCoins: 15_000_000 },
    priceAnchors: [{ bazaarId: 'SLUDGE_JUICE', baselineSellPrice: 2_000, weight: 1.0 }],
    mayorBoosts: { Cole: 1.25 },
    location: 'Crystal Hollows — Jungle',
    warpCommand: '/warp hollows',
    gearNeeded: ['Jungle Pickaxe (bắt buộc để rơi Sludge Juice)', 'Mineral Armor / Yog Armor', 'Armadillo hoặc Mole/Great Explorer cao'],
    steps: [
      'Dồn HOTM vào Great Explorer 20 + Mole cao + Powder Buff.',
      'Vào Jungle cầm Jungle Pickaxe đào Hard Stone để vừa mở rương Powder vừa nhặt Sludge Juice.',
      'Bán Sludge Juice & Gemstone trong rương lên Bazaar mỗi cuối phiên.',
    ],
    proTips: ['Bắt buộc hoàn thành bước này để lấy 4M/4M Powder trước khi nhảy sang Gemstone Mining Endgame.'],
    wikiTitle: 'Sludge Juice',
  },
  {
    id: 'dungeon-f5-f6-splus-frag',
    name: 'Catacombs F5 S+ / F6 Frag & Rose Run',
    shortDesc: 'Đường kiếm tiền Combat/Dungeon Mid-Game cực vui: săn Shadow Assassin Chestplate, Recombobulator và Ancient Rose.',
    category: 'Dungeons & Kuudra',
    playstyle: 'active',
    stage: 'Mid',
    baseCoinsPerHourMin: 12_000_000,
    baseCoinsPerHourMax: 24_000_000,
    requirements: { catacombsLevel: 19, skills: { combat: 24 }, magicalPower: 380, minBudgetCoins: 35_000_000 },
    priceAnchors: [{ bazaarId: 'RECOMBOBULATOR_3000', baselineSellPrice: 9_000_000, weight: 1.0 }],
    mayorBoosts: { Paul: 1.25 },
    location: 'Dungeon Hub → The Catacombs (F5 / F6)',
    warpCommand: '/warp dh',
    gearNeeded: ['Shadow Assassin Armor / Necron Armor', 'Juju Shortbow hoặc Bouquet of Lies', 'Baby Yeti Pet'],
    steps: [
      'Chạy F5 S+ (tốc độ 4–6 phút/trận) dùng Kismet Feather reroll rương Bedrock khi lỗ.',
      'Hoặc chạy F6 Solo tới phòng Golem/Terracotta lấy Ancient Rose & Combat XP.',
      'Kiểm tra giá rương bằng mod (SkyHanni/Skytils) trước khi mở để không bao giờ mở rương lỗ.',
    ],
    proTips: ['Dưới Mayor Paul (+10 điểm S+ & giảm 20% giá mở rương), F5/F6/F7 đều tăng vọt lợi nhuận!'],
    wikiTitle: 'Catacombs Floor V',
  },
  {
    id: 'diana-mythological-burrows',
    name: 'Sự Kiện Mayor Diana: Mythological Burrows',
    shortDesc: 'Một trong những sự kiện bùng nổ tiền mặt nhất SkyBlock (Griffin Feather, Ancient Claw, Minos Relic, Chimera).',
    category: 'Fishing & Events',
    playstyle: 'active',
    stage: 'Mid',
    baseCoinsPerHourMin: 14_000_000,
    baseCoinsPerHourMax: 75_000_000,
    requirements: { skills: { combat: 22 }, magicalPower: 300 },
    priceAnchors: [
      { bazaarId: 'GRIFFIN_FEATHER', baselineSellPrice: 12_000, weight: 0.6 },
      { bazaarId: 'ANCIENT_CLAW', baselineSellPrice: 400, weight: 0.4 },
    ],
    mayorBoosts: { Diana: 1.65 },
    location: 'Hub Island (khi Diana làm Mayor có perk Mythological Ritual)',
    warpCommand: '/warp hub',
    gearNeeded: ['Legendary Griffin Pet (nếu muốn săn Chimera)', 'Ancestral Spade', 'Daedalus Axe / Hyperion'],
    steps: [
      'Gặp Mayor Diana mua Ancestral Spade và gọi Griffin Pet.',
      'Bấm chuột phải dò mũi tên vàng dẫn tới Burrow, đào 4 chuỗi liên tiếp.',
      'Nếu chưa có Legendary Griffin vẫn đào được Griffin Feather lời cực tốt với Common/Uncommon Griffin.',
    ],
    proTips: ['Canh đúng tuần Diana làm Mayor để chơi sự kiện này — thu nhập tăng gấp 2–3 lần bình thường.'],
    linkedToolTab: 'events',
    wikiTitle: 'Mythological Ritual',
  },
  {
    id: 'garden-max-fermento-pests',
    name: 'Max Garden Mossy Fermento + Biohazard Pest Hunting',
    shortDesc: 'Đỉnh cao thu nhập ổn định không phụ thuộc RNG: vừa treo farm Melon/Sugar Cane vừa gom Pest drops.',
    category: 'Farming',
    playstyle: 'active',
    stage: 'Late',
    baseCoinsPerHourMin: 19_000_000,
    baseCoinsPerHourMax: 34_000_000,
    requirements: { skills: { farming: 45 }, gardenLevel: 11, minBudgetCoins: 180_000_000 },
    mayorBoosts: { Finnegan: 1.3 },
    location: 'The Garden (/warp garden)',
    warpCommand: '/warp garden',
    gearNeeded: ['Mossy Fermento Armor + Lotus Equipment', 'Bountiful Melon Dicer 3.0 (Dedication IV)', 'Mooshroom Cow Pet / Elephant Pet'],
    steps: [
      'Tối ưu Farming Fortune vượt mốc 1,350+ bằng Visitors, Plot Unlocks và Anita Bonus.',
      'Đổi bộ Biohazard/Pest Hunter mỗi 2–5 phút để spawn & hút Pest.',
      'Bán crop cho NPC và bán sách/đồ rơi từ Pest lên Bazaar.',
    ],
    proTips: ['Hợp tác với Finnegan (+Pest Chance & Jacob bonus) giúp thu nhập vượt 30M+/h cực nhàn.'],
    wikiTitle: 'Fermento Armor',
  },
  {
    id: 'ghost-sorrow-mist',
    name: 'Săn Ghost Tại The Mist + Nuôi Golden Dragon',
    shortDesc: 'Vừa cày Sorrow, Volta, Plasma, 1M coin drops vừa kéo Golden Dragon Pet lên Lv.200 cực lời.',
    category: 'Combat',
    playstyle: 'active',
    stage: 'Late',
    baseCoinsPerHourMin: 18_000_000,
    baseCoinsPerHourMax: 36_000_000,
    requirements: { skills: { combat: 38 }, magicalPower: 600, minBudgetCoins: 150_000_000 },
    priceAnchors: [
      { bazaarId: 'SORROW', baselineSellPrice: 120_000, weight: 0.7 },
      { bazaarId: 'PLASMA', baselineSellPrice: 40_000, weight: 0.3 },
    ],
    location: 'Dwarven Mines — The Mist (dưới chân cầu chính)',
    warpCommand: '/warp mines',
    gearNeeded: ['Crimson Armor / Necron Armor', 'Giant’s Sword / Dark Claymore (Soul Eater V)', 'Magic Find cao + Golden Dragon'],
    steps: [
      'Đảm bảo one-shot hoặc two-shot Ghost (1,000,000 HP) thật mượt.',
      'Chạy vòng quanh đáy The Mist gom cụm 4–5 Ghost chém liên tục.',
      'Bán Sorrow/Plasma/Volta lên Bazaar và tận dụng mốc drop 1,000,000 coins trực tiếp.',
    ],
    proTips: ['Mỗi 100 Magic Find tăng cực mạnh lượng Sorrow rơi ra — ưu tiên God Potion, Daedalus Axe swap và Pet Score cao.'],
    wikiTitle: 'Ghost',
  },
  {
    id: 'rift-vampire-slayer-t5',
    name: 'Vampire Slayer T4/T5 Trong Rift',
    shortDesc: 'Thu nhập cực cao không phụ thuộc gear đắt tiền bên ngoài — rớt sách The One IV/V, Vampire Dentist và McGrubber.',
    category: 'Combat',
    playstyle: 'no-gear',
    stage: 'Late',
    baseCoinsPerHourMin: 25_000_000,
    baseCoinsPerHourMax: 46_000_000,
    requirements: { skyblockLevel: 80, slayers: { vampire: 4 } },
    location: 'The Rift — Stillgore Château',
    warpCommand: '/warp wizard',
    gearNeeded: ['Gear Rift max (Silver-Twist Karambit, Vampire Witch Mask...)', 'Tâm lý vững canh pha Ichor/Impel'],
    steps: [
      'Vào Stillgore Château gọi Vampire Slayer T4 hoặc T5 liên tục.',
      'Canh chuẩn timing Holy Ice & Steak Stake để kết liễu boss nhanh dưới 60 giây.',
      'Chuyển toàn bộ đồ hiếm (The One, Fang-tastic) ra ngoài bán đấu giá.',
    ],
    proTips: ['Luyện thành thạo T5 để thu nhập ổn định vượt trội so với hầu hết hoạt động Combat tầm trung.'],
    wikiTitle: 'Riftstalker Bloodfiend',
  },
  {
    id: 'crimson-lava-fishing',
    name: 'Lava Fishing Crimson Isle (Thunder & Lord Jawbus)',
    shortDesc: 'Đỉnh cao Fishing Endgame: câu Magma Fish, Thunder Shard, Radioactive Vial và cực kỳ thư giãn.',
    category: 'Fishing & Events',
    playstyle: 'active',
    stage: 'Late',
    baseCoinsPerHourMin: 22_000_000,
    baseCoinsPerHourMax: 55_000_000,
    requirements: { skills: { fishing: 27, combat: 24 }, minBudgetCoins: 80_000_000 },
    priceAnchors: [
      { bazaarId: 'MAGMA_FISH_SILVER', baselineSellPrice: 120_000, weight: 0.5 },
      { bazaarId: 'MAGMA_FISH_GOLD', baselineSellPrice: 6_500_000, weight: 0.5 },
    ],
    mayorBoosts: { Marina: 1.35 },
    location: 'Crimson Isle — Hotspot / Plhlegblast / Burning Desert',
    warpCommand: '/warp isle',
    gearNeeded: ['Magma Lord Armor / Thunder Armor', 'Hellfire Rod (Double Hook + Fishing Speed)', 'Ammonite / Flying Fish / Golden Dragon Pet'],
    steps: [
      'Tối ưu Fishing Speed lên cap 350 và Sea Creature Chance 100% bằng tab Công Cụ Câu Cá.',
      'Chạy theo Hotspot ở Crimson Isle để tăng thêm Double Hook & Trophy Fish.',
      'Dùng Hyperion/Fire Veil giết nhanh Thunder & Lord Jawbus để tránh mất drop.',
    ],
    proTips: ['Tận dụng tuần Mayor Marina (Fishing Festival) để thu nhập bùng nổ và dễ đạt Fishing 50.'],
    linkedToolTab: 'fishing',
    wikiTitle: 'Lava Fishing',
  },
  {
    id: 'gemstone-glacite-mining',
    name: 'Gemstone & Glacite Mineshaft Mining (Max Gear)',
    shortDesc: 'Trụ cột in tiền chắc chắn nhất Endgame (32M–68M+/giờ thuần NPC/Bazaar, không phụ thuộc RNG boss).',
    category: 'Mining',
    playstyle: 'active',
    stage: 'Late',
    baseCoinsPerHourMin: 32_000_000,
    baseCoinsPerHourMax: 68_000_000,
    requirements: {
      hotmLevel: 7,
      mithrilPowder: 4_000_000,
      gemstonePowder: 4_000_000,
      minBudgetCoins: 350_000_000,
    },
    priceAnchors: [
      { bazaarId: 'FINE_RUBY_GEM', baselineSellPrice: 220_000, weight: 0.35 },
      { bazaarId: 'FINE_JASPER_GEM', baselineSellPrice: 380_000, weight: 0.35 },
      { bazaarId: 'REFINED_UMBER', baselineSellPrice: 1_500_000, weight: 0.3 },
    ],
    mayorBoosts: { Cole: 1.4 },
    location: 'Crystal Hollows (Magma Fields / Fairy Grotto) & Glacite Tunnels',
    warpCommand: '/warp hollows',
    gearNeeded: ['Full Jaded Divan Armor (5 Perfect Slots)', 'Titanium Drill DR-X655 hoặc Divan’s Drill', 'Bal Pet / Scatha Pet'],
    steps: [
      'Thiết lập route Jasper/Ruby hoặc đào Tungsten/Umber mở Glacite Mineshaft.',
      'Dùng Mining Speed Boost đúng nhịp trên khối Gemstone giá trị cao.',
      'Gộp lên Fine/Flawless Gemstone và bán Bazaar (hoặc bán NPC khi giá sàn tốt).',
    ],
    proTips: ['Dưới Mayor Cole (Mining Fiesta 2× drops), thu nhập có thể vượt mốc 100M+/giờ!'],
    wikiTitle: 'Gemstone',
  },
  {
    id: 'dungeon-f7-m5-m7',
    name: 'Catacombs F7 S+ & Master Mode M5 / M7',
    shortDesc: 'Săn jackpot lớn nhất game: Necron’s Handle, Wither Scrolls, Master Stars và Claymore.',
    category: 'Dungeons & Kuudra',
    playstyle: 'active',
    stage: 'Endgame',
    baseCoinsPerHourMin: 38_000_000,
    baseCoinsPerHourMax: 90_000_000,
    requirements: { catacombsLevel: 30, magicalPower: 700, minBudgetCoins: 500_000_000 },
    priceAnchors: [
      { bazaarId: 'FIRST_MASTER_STAR', baselineSellPrice: 15_000_000, weight: 0.45 },
      { bazaarId: 'THIRD_MASTER_STAR', baselineSellPrice: 35_000_000, weight: 0.35 },
      { bazaarId: 'RECOMBOBULATOR_3000', baselineSellPrice: 9_000_000, weight: 0.2 },
    ],
    mayorBoosts: { Paul: 1.25 },
    location: 'Dungeon Hub → Catacombs F7 / M5 / M7',
    warpCommand: '/warp dh',
    gearNeeded: ['Necron/Storm Armor (Maxed)', 'Hyperion hoặc Terminator', 'Golden Dragon Pet (1B Bank)'],
    steps: [
      'Vào Party Finder ổn định (tránh party thiếu secret/chậm pha boss).',
      'Dùng RNG Meter khóa đúng Necron’s Handle (F7) hoặc Master Star / Claymore (M5/M7).',
      'Dùng Kismet Feather reroll mọi rương Bedrock lỗ khi chạy F7/M7.',
    ],
    proTips: ['Học route secret mượt để giảm thời gian chạy dưới 6 phút/trận (M5 ~3 phút/trận).'],
    wikiTitle: 'Catacombs Floor VII',
  },
  {
    id: 'enderman-blaze-slayer-endgame',
    name: 'Voidgloom Seraph T4 & Inferno Demonlord T3/T4',
    shortDesc: 'Cày Judgement Core, Ender Slayer VII, High Class Archfiend Dice — thu nhập siêu đỉnh khi Mayor Aatrox.',
    category: 'Combat',
    playstyle: 'active',
    stage: 'Endgame',
    baseCoinsPerHourMin: 35_000_000,
    baseCoinsPerHourMax: 80_000_000,
    requirements: {
      skills: { combat: 45 },
      slayers: { enderman: 7 },
      magicalPower: 800,
      minBudgetCoins: 600_000_000,
    },
    mayorBoosts: { Aatrox: 1.3 },
    location: 'The End (Void Sepulture) & Crimson Isle (Smoldering Tomb)',
    warpCommand: '/warp void',
    gearNeeded: ['Hyperion / Atomsplit Katana / Pyrochaos Dagger', 'Final Destination hoặc Crimson Armor', 'Ender Dragon / Golden Dragon Pet'],
    steps: [
      'Thiết lập RNG Meter đúng Judgement Core (Eman) hoặc High Class Dice (Blaze).',
      'Duy trì kill time Eman T4 dưới 35–45s để đạt số boss/giờ tối đa.',
      'Chờ Aatrox giảm 50% phí gọi boss và tăng +20% drop RNG hiếm để all-in.',
    ],
    proTips: ['Luôn tối ưu Magic Find cao nhất lúc kết liễu boss (Black Cat / Daedalus Axe swap nếu đủ tốc).'],
    wikiTitle: 'Voidgloom Seraph',
  },
  {
    id: 'kuudra-burning-infernal',
    name: 'Kuudra Hollow T3 Burning → T5 Infernal',
    shortDesc: 'Vua kiếm tiền Endgame hiện tại: Crimson Essence, God-Roll Attributes/Shards và giá trị rương siêu khủng.',
    category: 'Dungeons & Kuudra',
    playstyle: 'active',
    stage: 'Endgame',
    baseCoinsPerHourMin: 45_000_000,
    baseCoinsPerHourMax: 115_000_000,
    requirements: {
      skills: { combat: 45 },
      catacombsLevel: 30,
      magicalPower: 850,
      minBudgetCoins: 1_200_000_000,
    },
    priceAnchors: [{ bazaarId: 'ESSENCE_CRIMSON', baselineSellPrice: 120, weight: 1.0 }],
    location: 'Crimson Isle — Kuudra’s Hollow',
    warpCommand: '/warp kuudra',
    gearNeeded: ['Terminator (Duplex/Fatal Tempo)', 'Terror Armor (LL/Dom hoặc MP/Vit)', 'Hyperion + Golden Dragon (1B Bank)'],
    steps: [
      'Tham gia party Kuudra T4/T5 có phân vai rõ (CC, Stunner, Spec, DPS).',
      'Học chuẩn vị trí Supply & Build Ballista để giữ tốc độ 2–3 phút/run.',
      'Tối ưu Magic Find & Salvage các mảnh rác lấy Crimson Essence bán Bazaar.',
    ],
    proTips: ['T4 Fiery là điểm cân bằng tốt nhất trước khi đội hình đủ gear lên T5 Infernal.'],
    wikiTitle: 'Kuudra',
  },
];

export const NPC_DAILY_FLIP_ITEMS: NpcDailyFlipItem[] = [
  { bazaarId: 'ICE', name: 'Ice', npcName: 'Builder', location: 'Hub (-51, 71, -30)', npcBuyPrice: 1, dailyLimit: 640 },
  { bazaarId: 'PACKED_ICE', name: 'Packed Ice', npcName: 'Builder', location: 'Hub (-51, 71, -30)', npcBuyPrice: 9, dailyLimit: 640 },
  { bazaarId: 'SAND', name: 'Sand', npcName: 'Farm Merchant / Builder', location: 'Hub (-51, 71, -30)', npcBuyPrice: 2, dailyLimit: 640 },
  { bazaarId: 'QUARTZ', name: 'Nether Quartz', npcName: 'Builder', location: 'Hub (-51, 71, -30)', npcBuyPrice: 4, dailyLimit: 640 },
  { bazaarId: 'FLINT', name: 'Flint', npcName: 'Pat', location: 'Graveyard (-133, 72, -101)', npcBuyPrice: 6, dailyLimit: 640 },
  { bazaarId: 'SLIME_BALL', name: 'Slimeball', npcName: 'Adventurer', location: 'Hub (-42, 70, -64)', npcBuyPrice: 14, dailyLimit: 640 },
  { bazaarId: 'ROTTEN_FLESH', name: 'Rotten Flesh', npcName: 'Adventurer', location: 'Hub (-42, 70, -64)', npcBuyPrice: 8, dailyLimit: 640 },
  { bazaarId: 'BONE', name: 'Bone', npcName: 'Adventurer', location: 'Hub (-42, 70, -64)', npcBuyPrice: 8, dailyLimit: 640 },
  { bazaarId: 'STRING', name: 'String', npcName: 'Adventurer', location: 'Hub (-42, 70, -64)', npcBuyPrice: 10, dailyLimit: 640 },
  { bazaarId: 'SULPHUR', name: 'Gunpowder', npcName: 'Adventurer', location: 'Hub (-42, 70, -64)', npcBuyPrice: 10, dailyLimit: 640 },
  { bazaarId: 'MAGMA_CREAM', name: 'Magma Cream', npcName: 'Alchemist', location: 'Hub (-41, 70, -56)', npcBuyPrice: 20, dailyLimit: 640 },
  { bazaarId: 'RABBIT_FOOT', name: 'Rabbit’s Foot', npcName: 'Alchemist', location: 'Hub (-41, 70, -56)', npcBuyPrice: 10, dailyLimit: 640 },
  { bazaarId: 'SPIDER_EYE', name: 'Spider Eye', npcName: 'Alchemist', location: 'Hub (-41, 70, -56)', npcBuyPrice: 12, dailyLimit: 640 },
  { bazaarId: 'RED_MUSHROOM', name: 'Red Mushroom', npcName: 'Farm Merchant', location: 'Hub (-17, 70, -32)', npcBuyPrice: 12, dailyLimit: 640 },
  { bazaarId: 'BROWN_MUSHROOM', name: 'Brown Mushroom', npcName: 'Farm Merchant', location: 'Hub (-17, 70, -32)', npcBuyPrice: 12, dailyLimit: 640 },
  { bazaarId: 'CARROT_ITEM', name: 'Carrot', npcName: 'Farm Merchant', location: 'Hub (-17, 70, -32)', npcBuyPrice: 2.3, dailyLimit: 640 },
  { bazaarId: 'POTATO_ITEM', name: 'Potato', npcName: 'Farm Merchant', location: 'Hub (-17, 70, -32)', npcBuyPrice: 2.3, dailyLimit: 640 },
  { bazaarId: 'SUGAR_CANE', name: 'Sugar Cane', npcName: 'Farm Merchant', location: 'Hub (-17, 70, -32)', npcBuyPrice: 5, dailyLimit: 640 },
  { bazaarId: 'MELON', name: 'Melon', npcName: 'Farm Merchant', location: 'Hub (-17, 70, -32)', npcBuyPrice: 2, dailyLimit: 640 },
  { bazaarId: 'PUMPKIN', name: 'Pumpkin', npcName: 'Farm Merchant', location: 'Hub (-17, 70, -32)', npcBuyPrice: 8, dailyLimit: 640 },
  { bazaarId: 'INK_SACK:3', name: 'Cocoa Beans', npcName: 'Farm Merchant', location: 'Hub (-17, 70, -32)', npcBuyPrice: 5, dailyLimit: 640 },
  { bazaarId: 'COAL', name: 'Coal', npcName: 'Mine Merchant', location: 'Hub (-15, 70, -56)', npcBuyPrice: 4, dailyLimit: 640 },
  { bazaarId: 'IRON_INGOT', name: 'Iron Ingot', npcName: 'Mine Merchant', location: 'Hub (-15, 70, -56)', npcBuyPrice: 5.5, dailyLimit: 640 },
  { bazaarId: 'GOLD_INGOT', name: 'Gold Ingot', npcName: 'Mine Merchant', location: 'Hub (-15, 70, -56)', npcBuyPrice: 6, dailyLimit: 640 },
];

export const FORGE_PROFIT_RECIPES: ForgeProfitRecipe[] = [
  {
    id: 'bejeweled-handle',
    outputId: 'BEJEWELED_HANDLE',
    outputName: 'Bejeweled Handle',
    hotmRequired: 2,
    durationHours: 0.5,
    inputs: [{ bazaarId: 'GLACITE_JEWEL', name: 'Glacite Jewel', qty: 3 }],
  },
  {
    id: 'refined-mithril',
    outputId: 'REFINED_MITHRIL',
    outputName: 'Refined Mithril',
    hotmRequired: 2,
    durationHours: 6,
    inputs: [{ bazaarId: 'ENCHANTED_MITHRIL', name: 'Enchanted Mithril', qty: 160 }],
  },
  {
    id: 'refined-diamond',
    outputId: 'REFINED_DIAMOND',
    outputName: 'Refined Diamond',
    hotmRequired: 2,
    durationHours: 8,
    inputs: [{ bazaarId: 'ENCHANTED_DIAMOND_BLOCK', name: 'Enchanted Diamond Block', qty: 2 }],
  },
  {
    id: 'fuel-tank',
    outputId: 'FUEL_TANK',
    outputName: 'Fuel Tank',
    hotmRequired: 2,
    durationHours: 10,
    inputs: [{ bazaarId: 'ENCHANTED_COAL_BLOCK', name: 'Enchanted Coal Block', qty: 2 }],
  },
  {
    id: 'refined-titanium',
    outputId: 'REFINED_TITANIUM',
    outputName: 'Refined Titanium',
    hotmRequired: 2,
    durationHours: 12,
    inputs: [{ bazaarId: 'ENCHANTED_TITANIUM', name: 'Enchanted Titanium', qty: 16 }],
  },
  {
    id: 'golden-plate',
    outputId: 'GOLDEN_PLATE',
    outputName: 'Golden Plate',
    hotmRequired: 3,
    durationHours: 6,
    inputs: [
      { bazaarId: 'ENCHANTED_GOLD_BLOCK', name: 'Enchanted Gold Block', qty: 2 },
      { bazaarId: 'GLACITE_JEWEL', name: 'Glacite Jewel', qty: 5 },
      { bazaarId: 'REFINED_DIAMOND', name: 'Refined Diamond', qty: 1 },
    ],
  },
  {
    id: 'mithril-plate',
    outputId: 'MITHRIL_PLATE',
    outputName: 'Mithril Plate',
    hotmRequired: 3,
    durationHours: 18,
    inputs: [
      { bazaarId: 'REFINED_MITHRIL', name: 'Refined Mithril', qty: 5 },
      { bazaarId: 'GOLDEN_PLATE', name: 'Golden Plate', qty: 1 },
      { bazaarId: 'ENCHANTED_IRON_BLOCK', name: 'Enchanted Iron Block', qty: 1 },
      { bazaarId: 'REFINED_TITANIUM', name: 'Refined Titanium', qty: 1 },
    ],
  },
  {
    id: 'gemstone-mixture',
    outputId: 'GEMSTONE_MIXTURE',
    outputName: 'Gemstone Mixture',
    hotmRequired: 4,
    durationHours: 4,
    inputs: [
      { bazaarId: 'FINE_JADE_GEM', name: 'Fine Jade Gemstone', qty: 4 },
      { bazaarId: 'FINE_AMBER_GEM', name: 'Fine Amber Gemstone', qty: 4 },
      { bazaarId: 'FINE_AMETHYST_GEM', name: 'Fine Amethyst Gemstone', qty: 4 },
      { bazaarId: 'FINE_SAPPHIRE_GEM', name: 'Fine Sapphire Gemstone', qty: 4 },
      { bazaarId: 'SLUDGE_JUICE', name: 'Sludge Juice', qty: 320 },
    ],
  },
  {
    id: 'refined-tungsten',
    outputId: 'REFINED_TUNGSTEN',
    outputName: 'Refined Tungsten',
    hotmRequired: 7,
    durationHours: 1,
    inputs: [{ bazaarId: 'ENCHANTED_TUNGSTEN', name: 'Enchanted Tungsten', qty: 160 }],
  },
  {
    id: 'refined-umber',
    outputId: 'REFINED_UMBER',
    outputName: 'Refined Umber',
    hotmRequired: 7,
    durationHours: 1,
    inputs: [{ bazaarId: 'ENCHANTED_UMBER', name: 'Enchanted Umber', qty: 160 }],
  },
];

export const WEALTH_GOAL_PRESETS: WealthGoalPreset[] = [
  { id: 'cookie', label: 'Booster Cookie', targetCoins: 12_000_000, bazaarId: 'BOOSTER_COOKIE', note: 'Giá Bazaar live — duy trì 4 ngày Cookie Buff.' },
  { id: 'aotd-dragon', label: 'AOTD + Dragon Armor', targetCoins: 5_000_000, note: 'Combo Combat Early Game kinh điển.' },
  { id: 'juju', label: 'Juju Shortbow', targetCoins: 28_000_000, note: 'Mốc đột phá Dungeon F5–F7.' },
  { id: 'slime-setup', label: 'Dàn 24× Slime Minion T11', targetCoins: 120_000_000, note: 'In tiền AFK 24/7 ~4M–5M+/ngày.' },
  { id: 'divan-x655', label: 'Full Divan + DR-X655', targetCoins: 450_000_000, note: 'Cấu hình đào Gemstone 35M–60M+/h.' },
  { id: 'terminator', label: 'Terminator', targetCoins: 750_000_000, note: 'Cung tối thượng Master Mode & Kuudra.' },
  { id: 'gdrag-bank', label: 'Golden Dragon + 1B Bank', targetCoins: 1_650_000_000, note: 'Mốc DPS & Magic Find tối đa Endgame.' },
  { id: 'hyperion', label: 'Wither Impact Hyperion', targetCoins: 1_800_000_000, note: 'Biểu tượng Endgame toàn năng.' },
];
