import type { NavTarget } from '../lib/navigation.ts';

export type PetCategory =
  | 'Chiến đấu & Dungeon'
  | 'Mining'
  | 'Farming'
  | 'Fishing'
  | 'Foraging & Hunting'
  | 'Phép, May mắn & Endgame';

export interface PetGuide {
  id: string;
  name: string;
  category: PetCategory;
  recommendedRarity: 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic';
  maxLevel: 100 | 200;
  iconName: string;
  role: string;
  howToGet: string;
  keyStatsAndPerks: string[];
  bestPetItem: string;
  fastestLeveling: string;
  katTip: string;
  wikiTitle: string;
}

export interface PetLevelingMethod {
  id: string;
  title: string;
  bestFor: string;
  xpPerHour: string;
  setup: string;
  proTip: string;
}

export interface PetScoreMilestone {
  score: number;
  magicFind: number;
  note: string;
}

export interface AutopetRulePreset {
  title: string;
  trigger: string;
  action: string;
  why: string;
}

export const PET_LEVELING_METHODS: PetLevelingMethod[] = [
  {
    id: 'experimentation',
    title: 'Experimentation Table (Hằng ngày — Nhanh nhất cho Pet thường)',
    bestFor: 'Guardian, Sheep, Black Cat, mọi Pet Enchanting/All Skills',
    xpPerHour: '2M – 5M+ Pet XP/ngày (2–5 phút)',
    setup: 'Đeo Pet cần cày (+ All Skills Exp Boost / Exp Share trên 2 Pet phụ) trước khi chơi Chronomatron, Ultrasequencer & Superpairs.',
    proTip: 'Canh Mayor Derpy (+50% XP) để đẩy Guardian/Sheep lên Lv.100 cực nhanh.',
  },
  {
    id: 'alchemy-brew',
    title: 'Auto-Brewer Alchemy (Đưa Sheep/Parrot Lv.1 → 100 trong 25 phút)',
    bestFor: 'Alchemy Pets (Sheep, Parrot, Jellyfish) & kiếm tiền bán Pet Lv.100',
    xpPerHour: '8M – 20M+ Pet XP/h',
    setup: 'Gắn 1 Pet chính + 2 Pet phụ đeo Exp Share khi nhặt Speed/Weakness Potion (Enchanted Sugar Cane).',
    proTip: 'Kết hợp Spider Slayer 8 + Mayor Derpy để chi phí thấp nhất.',
  },
  {
    id: 'f6-ghost',
    title: 'F6 Rose Run / Ghost Farm (Combat Pet Lv.1 → 100)',
    bestFor: 'Wolf, Tiger, Lion, Ender Dragon, Golden Dragon (Lv.100 → 200)',
    xpPerHour: '800k – 2.5M+ Combat XP/h',
    setup: 'Cầm Soul Whip / Bouquet of Lies / Hyperion + Booster Cookie + God Potion + Combat Exp Boost.',
    proTip: 'Với Golden Dragon (210M XP cho Lv.100 → 200), kết hợp F6 Rose Run / Flare / M6 để kéo ổn định.',
  },
  {
    id: 'glacite-mining',
    title: 'Glacite Tunnels Commissions (Mining Pet siêu tốc)',
    bestFor: 'Silverfish, Bal, Scatha, Mithril Golem',
    xpPerHour: '1.5M – 3M+ Mining XP/h',
    setup: 'Đeo Mining Exp Boost + làm Commissions tại Glacite Tunnels. Có thể chuyển Pet đúng lúc trả quest!',
    proTip: 'Trả Commission khi đang cầm Pet cần cày để dồn trọn cục XP.',
  },
  {
    id: 'mushroom-garden',
    title: 'The Garden — Mushroom Superfarm (Farming Pet)',
    bestFor: 'Rabbit, Elephant, Mooshroom Cow, Slug',
    xpPerHour: '600k – 1.4M+ Farming XP/h',
    setup: 'Fungi Cutter (Cultivating X) + Rabbit/Pet cần cày + Farming Exp Boost.',
    proTip: 'Cũng nhận được XP lớn khi trả Visitors giá rẻ.',
  },
  {
    id: 'flare-crimson',
    title: 'Flare Farm tại Crimson Isle (Meta cày Golden Dragon Lv.200)',
    bestFor: 'Golden Dragon (Lv.100 → 200), Ender Dragon, Black Cat',
    xpPerHour: '1.5M – 3M+ Combat XP/h + Flare coins',
    setup: 'Hyperion / Midas Staff + Storm/Aurora + Veteran Equipment + Booster Cookie.',
    proTip: 'Đứng ở khu Flare ít người để tối đa tốc độ respawn & tránh KS.',
  },
];

export const PET_SCORE_MILESTONES: PetScoreMilestone[] = [
  { score: 10, magicFind: 1, note: 'Mua 10 Pet Common rẻ nhất từ AH/Zog.' },
  { score: 25, magicFind: 2, note: 'Mốc rất dễ đạt trong tuần đầu.' },
  { score: 50, magicFind: 3, note: 'Gom thêm các Pet Uncommon/Rare rẻ.' },
  { score: 75, magicFind: 4, note: 'Bắt đầu nâng cấp dần lên Epic.' },
  { score: 100, magicFind: 5, note: 'Mục tiêu Mid-Game chuẩn (+5 MF vĩnh viễn).' },
  { score: 150, magicFind: 7, note: 'Mục tiêu Late-Game cơ bản.' },
  { score: 200, magicFind: 9, note: 'Rất ngon cho Slayer & Dungeon.' },
  { score: 250, magicFind: 10, note: 'Gom đủ Pet Rare/Epic từ Craft & Oringo.' },
  { score: 300, magicFind: 11, note: 'Endgame Magic Find stack.' },
  { score: 350, magicFind: 12, note: 'Gần max các Pet hiếm & Mythic.' },
  { score: 450, magicFind: 13, note: 'Mốc tối đa hiện tại cho người chơi Endgame.' },
];

export const AUTOPET_RULES_PRESETS: AutopetRulePreset[] = [
  {
    title: 'Slayer Tối Ưu XP + Sát Thương',
    trigger: 'On Start Slayer Quest → Wolf | On Spawn Slayer Boss → Tiger/Lion/Eman/GDrag',
    action: 'Gọi boss nhận +30 Combat Wisdom, boss vừa ra tự đổi Pet đánh max DPS.',
    why: 'Tăng 30% tốc độ cày Combat đồng thời không mất sát thương khi đánh boss.',
  },
  {
    title: 'Fishing Meta (Tốc Độ → Wisdom)',
    trigger: 'On Cast Fishing Rod → Flying Fish / Ammonite / Dolphin | On Enter Combat → Squid',
    action: 'Thả cần lấy max Fishing Speed/SCC, khi kéo Sea Creature đánh tự đổi Squid (+30 Wisdom).',
    why: 'Vừa chạm cap 300/350 FS vừa tối đa hóa Fishing XP/giờ.',
  },
  {
    title: 'Mining Commission & Powder',
    trigger: 'On Kill Mob → Black Cat / Grandma Wolf | On Start Commission → Silverfish',
    action: 'Tự chuyển Silverfish khi đào mỏ/trả Commission để lấy +30 Mining Wisdom.',
    why: 'Không bao giờ quên đổi Pet khi đang làm Glacite Tunnels.',
  },
  {
    title: 'Dungeon Boss & Clear',
    trigger: 'On Enter Dungeon → Black Cat / Skeleton / Lion | On Open Boss Door → Baby Yeti / Whale / GDrag',
    action: 'Chạy tốc độ cao khi clear phòng, tự đổi sang Pet Tank/DPS ở phòng Boss.',
    why: 'Tối ưu cả thời gian run S+ lẫn tỷ lệ sống sót.',
  },
  {
    title: 'Experimentation Table (Chống quên!)',
    trigger: 'On Open Wardrobe/Experimentation → Guardian Pet',
    action: 'Nhắc hoặc tự động kích hoạt Guardian trước mỗi lượt Experimentation Table.',
    why: 'Tránh mất hàng trăm nghìn Enchanting XP mỗi ngày chỉ vì quên Pet.',
  },
];

export const PET_GUIDES: PetGuide[] = [
  // Chiến đấu & Dungeon
  {
    id: 'wolf',
    name: 'Wolf Pet',
    category: 'Chiến đấu & Dungeon',
    recommendedRarity: 'Legendary',
    maxLevel: 100,
    iconName: 'Wolf Pet',
    role: 'Tăng Combat Wisdom (+30%) & giảm sát thương từ Sói (Sven)',
    howToGet: 'Craft từ Spruce Wood VIII (Super Enchanted Egg + 8× Enchanted Spruce Wood) hoặc mua AH.',
    keyStatsAndPerks: [
      '+30 Combat Wisdom (mạnh nhất để kéo Combat XP & gọi Slayer boss nhanh).',
      'Giảm tới 30% sát thương nhận từ Sói (rất ngon cho Sven Slayer).',
      'Nhận thêm Crit Damage theo chỉ số Health.',
    ],
    bestPetItem: 'Dwarf Turtle Shelmet hoặc Combat Exp Boost (+40–50%)',
    fastestLeveling: 'F6 Rose Run, Crypt Ghoul hoặc Ghost Farm.',
    katTip: 'Epic đã có đủ +30 Combat Wisdom ở Lv.100 nếu bạn muốn tiết kiệm coins.',
    wikiTitle: 'Wolf Pet',
  },
  {
    id: 'lion',
    name: 'Lion Pet',
    category: 'Chiến đấu & Dungeon',
    recommendedRarity: 'Legendary',
    maxLevel: 100,
    iconName: 'Lion Pet',
    role: 'Sát thương cận chiến đơn mục tiêu (One-tap / Slayer) cực mạnh',
    howToGet: 'Mua từ Oringo (Traveling Zoo, Hub -34, 69, 6) hoặc Auction House.',
    keyStatsAndPerks: [
      'Tăng mạnh First Strike damage (+150% ở Lv.100) — one-shot mob cực sướng.',
      'Tăng thêm sát thương cận chiến & Ferocity trong giao tranh.',
    ],
    bestPetItem: 'Dwarf Turtle Shelmet (miễn knockback khi đánh boss)',
    fastestLeveling: 'F6 Rose Run / Slayer boss / Ghost Farm.',
    katTip: 'Thường mua thẳng Legendary trên AH rẻ hơn nâng từ Epic ở Kat.',
    wikiTitle: 'Lion Pet',
  },
  {
    id: 'tiger',
    name: 'Tiger Pet',
    category: 'Chiến đấu & Dungeon',
    recommendedRarity: 'Legendary',
    maxLevel: 100,
    iconName: 'Tiger Pet',
    role: 'Tối đa hóa Ferocity (đánh đúp) & giảm hồi máu của boss',
    howToGet: 'Mua từ Oringo (Traveling Zoo) hoặc Auction House.',
    keyStatsAndPerks: [
      'Tăng mạnh Ferocity (lên tới +100% ở Lv.100 trên tổng Ferocity sẵn có).',
      'Giảm 55% hồi máu của mục tiêu bị đánh (khắc chế boss hồi máu).',
    ],
    bestPetItem: 'Dwarf Turtle Shelmet hoặc Crochet Tiger Plushie (+35% Attack Speed)',
    fastestLeveling: 'F6 Rose Run / Slayer boss.',
    katTip: 'Epic đã rất ngon; lên Legendary khi bạn muốn bonus Apex Predator đơn mục tiêu.',
    wikiTitle: 'Tiger Pet',
  },
  {
    id: 'enderman',
    name: 'Enderman Pet',
    category: 'Chiến đấu & Dungeon',
    recommendedRarity: 'Mythic',
    maxLevel: 100,
    iconName: 'Enderman Pet',
    role: 'Bắt buộc cho Voidgloom Seraph (giảm sát thương từ Enderman) & farm Zealot',
    howToGet: 'Rơi từ Enderman ở The End hoặc craft từ Ender Pearl IX. Nâng Mythic bằng Tier Boost/Kat.',
    keyStatsAndPerks: [
      'Giảm tới 30% sát thương từ mọi mob Enderman (sống còn khi đánh T2–T4 Voidgloom!).',
      'Mythic: tăng tỷ lệ gọi Zealot đặc biệt & cộng +40% Combat Wisdom khi đánh Enderman.',
    ],
    bestPetItem: 'Dwarf Turtle Shelmet hoặc Antique Remedies',
    fastestLeveling: 'Đánh Enderman / Bruiser Hideout / Voidgloom Slayer.',
    katTip: 'Epic là mức tối thiểu để đánh T2–T3; Mythic cực đáng nếu bạn cày Eman 5 → 7.',
    wikiTitle: 'Enderman Pet',
  },
  {
    id: 'baby-yeti',
    name: 'Baby Yeti Pet',
    category: 'Chiến đấu & Dungeon',
    recommendedRarity: 'Epic',
    maxLevel: 100,
    iconName: 'Baby Yeti Pet',
    role: 'Pet Tank tốt nhất cho Berserker/Archer (đổi Strength → Defense)',
    howToGet: 'Câu từ Yeti ở Jerry’s Workshop (Winter Island) hoặc mua trên AH.',
    keyStatsAndPerks: [
      'Chuyển hóa 50–75% Strength thành Defense vĩnh viễn (tăng EHP khổng lồ trong Dungeon!).',
      'Tăng hiệu quả của Yeti Sword.',
    ],
    bestPetItem: 'Dwarf Turtle Shelmet',
    fastestLeveling: 'Chạy Dungeon F5–F7 / Fishing Festival (gắn Exp Share).',
    katTip: 'Epic đã chuyển 50% Strength thành Defense rất ngon — không nhất thiết lên Legendary sớm.',
    wikiTitle: 'Baby Yeti Pet',
  },
  {
    id: 'grandma-wolf',
    name: 'Grandma Wolf Pet',
    category: 'Chiến đấu & Dungeon',
    recommendedRarity: 'Legendary',
    maxLevel: 100,
    iconName: 'Grandma Wolf Pet',
    role: 'Miễn phí 100%, buff Magic Find & Combat Wisdom thụ động theo Combo Kill!',
    howToGet: 'Nhận miễn phí từ NPC Grandma Wolf tại Spider’s Den (lên mốc Bestiary để nâng rarity).',
    keyStatsAndPerks: [
      'Hoạt động ngay cả khi KHÔNG được triệu hồi (passive combo).',
      'Tích chuỗi kill 5/10/15/20/25/30+ cộng thêm Magic Find, Coins và Combat Wisdom.',
    ],
    bestPetItem: 'Không cần (hoạt động thụ động)',
    fastestLeveling: 'Tự động hoặc gắn Exp Share.',
    katTip: 'Không cần tốn Kat — nâng độ hiếm miễn phí qua Bestiary Milestones ở Grandma Wolf.',
    wikiTitle: 'Grandma Wolf Pet',
  },
  // Mining
  {
    id: 'silverfish',
    name: 'Silverfish Pet',
    category: 'Mining',
    recommendedRarity: 'Epic',
    maxLevel: 100,
    iconName: 'Silverfish Pet',
    role: 'Cày Mining XP nhanh nhất (+30 Mining Wisdom & Haste III vĩnh viễn)',
    howToGet: 'Craft từ Cobblestone VI (Enchanted Egg + 64× Enchanted Cobblestone) hoặc mua AH.',
    keyStatsAndPerks: [
      '+30 Mining Wisdom (giúp lên Mining 60 siêu tốc).',
      'Legendary: cho Haste III vĩnh viễn miễn phí ngay cả khi hết God Potion.',
    ],
    bestPetItem: 'Mining Exp Boost (+40–50%) hoặc Quick Claw (Endgame)',
    fastestLeveling: 'Glacite Tunnels / Crystal Hollows Commissions.',
    katTip: 'Epic rất rẻ và đủ +30 Mining Wisdom; lên Legendary khi cần Haste III vĩnh viễn.',
    wikiTitle: 'Silverfish Pet',
  },
  {
    id: 'bal',
    name: 'Bal Pet',
    category: 'Mining',
    recommendedRarity: 'Legendary',
    maxLevel: 100,
    iconName: 'Bal Pet',
    role: 'Vua Magma Fields (tăng +15% TOÀN BỘ chỉ số khi ở dưới tầng Y=64 Crystal Hollows)',
    howToGet: 'Rơi từ boss Bal trong Magma Fields (Crystal Hollows) hoặc mua trên AH.',
    keyStatsAndPerks: [
      'Miễn hoàn toàn nhiệt (Heat Immunity) trong Magma Fields.',
      'Legendary: tăng +15% MỌI chỉ số (Mining Speed, Fortune, Pristine...) ở Magma Fields!',
    ],
    bestPetItem: 'Quick Claw (meta) hoặc Bejeweled Collar',
    fastestLeveling: 'Đào Ruby/Topaz ở Magma Fields hoặc trả Commissions Glacite.',
    katTip: 'Bắt buộc Legendary để nhận perk +15% stats.',
    wikiTitle: 'Bal Pet',
  },
  {
    id: 'scatha',
    name: 'Scatha Pet',
    category: 'Mining',
    recommendedRarity: 'Rare',
    maxLevel: 100,
    iconName: 'Scatha Pet',
    role: 'Cày Gemstone Powder & đào Gemstone ngoài Magma Fields số 1',
    howToGet: 'Rơi cực hiếm từ Scatha (Crystal Hollows) hoặc mua AH.',
    keyStatsAndPerks: [
      'Tăng mạnh Mining Speed & Mining Fortune.',
      'Rare+: +20% Gemstone Powder nhận được từ mọi nguồn (rất lời khi Powder Mining!).',
    ],
    bestPetItem: 'Quick Claw hoặc Bejeweled Collar',
    fastestLeveling: 'Powder Mining / Glacite Tunnels Commissions.',
    katTip: 'Rare đã có perk tăng Gemstone Powder; chỉ nâng Epic/Legendary khi dư coins.',
    wikiTitle: 'Scatha Pet',
  },
  // Farming
  {
    id: 'rabbit',
    name: 'Rabbit Pet',
    category: 'Farming',
    recommendedRarity: 'Epic',
    maxLevel: 100,
    iconName: 'Rabbit Pet',
    role: 'Cày Farming XP nhanh nhất (+30 Farming Wisdom)',
    howToGet: 'Craft từ Raw Rabbit II (8× Enchanted Raw Rabbit + Egg) hoặc mua rẻ AH.',
    keyStatsAndPerks: [
      '+30 Farming Wisdom (vô địch khi cày Farming 15 → 60 bằng Mushroom).',
      'Legendary: tăng tốc độ hoạt động của Farming Minion trên đảo (+30%).',
    ],
    bestPetItem: 'Farming Exp Boost (+40–50%) hoặc Green Bandana',
    fastestLeveling: 'Mushroom Superfarm trên The Garden + Visitors.',
    katTip: 'Epic đã đủ +30 Wisdom; lên Legendary nếu bạn dùng Melon Minion cày XP kỳ Derpy.',
    wikiTitle: 'Rabbit Pet',
  },
  {
    id: 'mooshroom-cow',
    name: 'Mooshroom Cow Pet',
    category: 'Farming',
    recommendedRarity: 'Legendary',
    maxLevel: 100,
    iconName: 'The Garden',
    role: 'Pet kiếm tiền Farming số 1 (Strength → Fortune + rớt Mushroom miễn phí!)',
    howToGet: 'Craft từ Mushroom/Mycelium collection hoặc mua trực tiếp AH.',
    keyStatsAndPerks: [
      'Cộng Farming Fortune theo chỉ số Strength (mạnh hơn Elephant khi Strength cao).',
      '100% cơ hội rớt kèm 1 Mushroom mỗi lần phá cây (bán NPC/BZ lãi thêm hàng triệu coins/giờ!).',
    ],
    bestPetItem: 'Green Bandana (cộng Fortune theo Garden Lv)',
    fastestLeveling: 'Farm Melon/Nether Wart trên The Garden.',
    katTip: 'Nên lấy Legendary để nhận đủ perk rớt Mushroom kiếm tiền.',
    wikiTitle: 'Mooshroom Cow Pet',
  },
  {
    id: 'elephant',
    name: 'Elephant Pet',
    category: 'Farming',
    recommendedRarity: 'Legendary',
    maxLevel: 100,
    iconName: 'Elephant Pet',
    role: 'Dễ dùng nhất cho Jacob’s Farming Contest khi Strength chưa cao',
    howToGet: 'Mua từ Oringo (Traveling Zoo, Hub -34, 69, 6) hoặc Auction House.',
    keyStatsAndPerks: [
      'Tới +150 Farming Fortune cố định ở Lv.100 (không phụ thuộc Strength).',
      'Tuyệt vời để giật Huy chương Vàng Jacob’s Contest.',
    ],
    bestPetItem: 'Green Bandana hoặc Yellow Bandana',
    fastestLeveling: 'The Garden (Melon / Pumpkin / Mushroom).',
    katTip: 'Bắt buộc Legendary để nhận +150 Farming Fortune.',
    wikiTitle: 'Elephant Pet',
  },
  // Fishing
  {
    id: 'squid',
    name: 'Squid Pet',
    category: 'Fishing',
    recommendedRarity: 'Legendary',
    maxLevel: 100,
    iconName: 'Backwater Bayou',
    role: 'Cày Fishing XP (+30 Fishing Wisdom) & săn Ink Sac',
    howToGet: 'Câu rơi ngẫu nhiên hoặc mua trên Auction House (giá rất rẻ).',
    keyStatsAndPerks: [
      '+30 Fishing Wisdom (Autopet đổi vào khi giết Sea Creature!).',
      'Tăng gấp đôi cơ hội câu Squid ở The Park (farm Ink Sac nhanh).',
    ],
    bestPetItem: 'Fishing Exp Boost hoặc Washed-up Souvenir',
    fastestLeveling: 'Lava Fishing Crimson Isle (Autopet On Enter Combat) / Marina.',
    katTip: 'Epic đã đủ tăng Ink Sac & Fishing Wisdom rất ổn.',
    wikiTitle: 'Squid Pet',
  },
  {
    id: 'ammonite',
    name: 'Ammonite Pet',
    category: 'Fishing',
    recommendedRarity: 'Legendary',
    maxLevel: 100,
    iconName: 'Ammonite Pet',
    role: 'Pet câu cá đa dụng cực mạnh (scale theo Mining + Fishing Level)',
    howToGet: 'Rèn tại The Forge (từ Helix Fossil ở Crystal Hollows) hoặc mua AH.',
    keyStatsAndPerks: [
      'Tăng Sea Creature Chance (SCC) & Fishing Speed dựa trên tổng Mining + Fishing Lv.',
      'Rất hợp người chơi mới/mid đã có Mining cao.',
    ],
    bestPetItem: 'Washed-up Souvenir (+5 SCC) hoặc Burnt Texts',
    fastestLeveling: 'Câu cá tại Backwater Bayou / Lava Fishing.',
    katTip: 'Thường rèn/mua thẳng Legendary để nhận đủ scale tốc độ.',
    wikiTitle: 'Ammonite Pet',
  },
  {
    id: 'flying-fish',
    name: 'Flying Fish Pet',
    category: 'Fishing',
    recommendedRarity: 'Mythic',
    maxLevel: 100,
    iconName: 'Backwater Bayou',
    role: 'Đẩy Fishing Speed sát cap 300/350 mạnh nhất cho Lava Fishing Endgame',
    howToGet: 'Rơi từ Sea Emperor hoặc mua thẳng trên AH.',
    keyStatsAndPerks: [
      'Cộng lượng lớn Fishing Speed (lên tới +80 ở Mythic Lv.100).',
      'Tăng sức mạnh Flash enchantment trên cần câu.',
    ],
    bestPetItem: 'Washed-up Souvenir hoặc Burnt Texts',
    fastestLeveling: 'Lava Fishing Crimson Isle.',
    katTip: 'Legendary rất ngon; nâng Mythic bằng Radioactive Vial khi vào Endgame Lava Fishing.',
    wikiTitle: 'Flying Fish Pet',
  },
  // Foraging & Hunting
  {
    id: 'ocelot',
    name: 'Ocelot Pet',
    category: 'Foraging & Hunting',
    recommendedRarity: 'Epic',
    maxLevel: 100,
    iconName: 'Ocelot Pet',
    role: 'Cày Foraging XP nhanh nhất (+30 Foraging Wisdom)',
    howToGet: 'Craft từ Jungle Wood IX hoặc mua rẻ trên AH.',
    keyStatsAndPerks: [
      '+30 Foraging Wisdom (ổn định nhất cho cả The Park lẫn Galatea).',
      'Legendary: cơ hội rớt XP gỗ bổ sung.',
    ],
    bestPetItem: 'Foraging Exp Boost (+40–50%)',
    fastestLeveling: 'Chặt Fig & Mangrove Log trên đảo Galatea.',
    katTip: 'Epic đã đủ +30 Foraging Wisdom với giá cực rẻ.',
    wikiTitle: 'Ocelot Pet',
  },
  // Phép, May mắn & Endgame
  {
    id: 'guardian',
    name: 'Guardian Pet',
    category: 'Phép, May mắn & Endgame',
    recommendedRarity: 'Mythic',
    maxLevel: 100,
    iconName: 'Grand Experience Bottle',
    role: 'Bắt buộc cho Experimentation Table (+30% Enchanting XP & thêm sách T7)',
    howToGet: 'Câu rơi từ Sea Guardian hoặc mua trên Auction House.',
    keyStatsAndPerks: [
      'Tăng +30% Enchanting XP mỗi lượt Experimentation Table (kéo kèm Taming 50 siêu nhanh).',
      'Mythic: tăng tỷ lệ xuất hiện sách T7 hiếm trong Superpairs!',
    ],
    bestPetItem: 'All Skills Exp Boost (tối ưu Taming XP)',
    fastestLeveling: 'Tự lên Lv.100 nhanh nhất qua Experimentation Table hằng ngày.',
    katTip: 'Epic rất rẻ; nâng Mythic bằng Guardian Lucky Block khi có vốn để săn T7.',
    wikiTitle: 'Guardian Pet',
  },
  {
    id: 'sheep',
    name: 'Sheep Pet',
    category: 'Phép, May mắn & Endgame',
    recommendedRarity: 'Legendary',
    maxLevel: 100,
    iconName: 'Sheep Pet',
    role: 'Pet Mage rẻ & mạnh nhất (+20% Mana, giảm 20% chi phí phép) + cày Alchemy gỡ vốn',
    howToGet: 'Craft từ Mutton VII (512× Enchanted Mutton + Egg) hoặc mua trên AH.',
    keyStatsAndPerks: [
      'Giảm tới 20% Mana tiêu thụ của mọi phép (rất ngon cho AOTE/Hyperion/Spirit Sceptre).',
      'Cộng +20% Total Intelligence trong Dungeons.',
    ],
    bestPetItem: 'Textbook (+100% Base Intelligence)',
    fastestLeveling: 'Auto-Brewer Alchemy 50 (gắn 3 con Sheep cùng lúc để bán Lv.100 gỡ vốn!).',
    katTip: 'Nên dùng Legendary để lấy đủ perk +25% Mana trong Dungeon.',
    wikiTitle: 'Sheep Pet',
  },
  {
    id: 'golden-dragon',
    name: 'Golden Dragon Pet',
    category: 'Phép, May mắn & Endgame',
    recommendedRarity: 'Legendary',
    maxLevel: 200,
    iconName: 'Ender Dragon',
    role: 'Pet Endgame số 1 toàn game (+100 Magic Find, +250% Damage theo Gold Collection & 1B Bank)',
    howToGet: 'Mua tại Dragon’s Lair (Crystal Hollows, 500M coins) hoặc AH (đã nở Lv.100–200).',
    keyStatsAndPerks: [
      'Cấp tối đa Lv.200 (Lv.1–100 là trứng chưa có sức mạnh, cần cày qua Lv.102–200).',
      'Tối đa hóa sát thương & Magic Find khi giữ 1B coins trong Bank + Gold Collection cao.',
    ],
    bestPetItem: 'Dwarf Turtle Shelmet (Combat) hoặc Minos Relic (Magic Find)',
    fastestLeveling: 'Flare Farm (Crimson Isle), F6/M6 Rose Run & Ghost Farm (cần ~210M XP cho Lv.100→200!).',
    katTip: 'Luôn có sẵn tối thiểu 1B coins trong Bank & Gold Collection cao thì mới vượt Ender Dragon.',
    wikiTitle: 'Golden Dragon Pet',
  },
];

// ================= SKYBLOCK LEVEL & XP =================

export interface SbLevelMilestone {
  level: number;
  colorLabel: string;
  bonusStats: string;
  unlocks: string;
}

export interface SbXpCheapWin {
  task: string;
  xpGain: string;
  costOrTime: string;
}

export interface SbXpCategoryGuide {
  id: string;
  name: string;
  shortLabel: string;
  iconName: string;
  costEfficiency: 'Miễn phí' | 'Siêu rẻ' | 'Trung bình' | 'Tốn nhiều coins';
  estMaxXp: string;
  summary: string;
  stagePriority: {
    early: string;
    mid: string;
    late: string;
  };
  fastestSteps: string[];
  cheapWins: SbXpCheapWin[];
  proTips: string[];
  quickJumpTab?: NavTarget;
  wikiTitle: string;
}

export const SB_LEVEL_MILESTONES: SbLevelMilestone[] = [
  { level: 7, colorLabel: 'Gray', bonusStats: '+35 HP • +1 Strength', unlocks: 'Mở khóa Bazaar (bước ngoặt kiếm tiền đầu game!)' },
  { level: 12, colorLabel: 'Gray', bonusStats: '+60 HP • +2 Strength', unlocks: 'Mở khóa The Rift Portal (Wizard Tower)' },
  { level: 15, colorLabel: 'Gray', bonusStats: '+75 HP • +3 Strength', unlocks: 'Mở khóa Kat/Pet care nâng cao & mốc Early game' },
  { level: 22, colorLabel: 'Gray', bonusStats: '+110 HP • +4 Strength', unlocks: 'Mở khóa Crimson Isle (cùng Combat 24)' },
  { level: 40, colorLabel: 'White', bonusStats: '+200 HP • +8 Strength', unlocks: 'Prefix Trắng — Mốc hoàn thành Early Game' },
  { level: 80, colorLabel: 'Yellow', bonusStats: '+400 HP • +16 Strength', unlocks: 'Prefix Vàng — Đủ nền tảng F5–F6 & Slayer 6/6/6' },
  { level: 120, colorLabel: 'Green', bonusStats: '+600 HP • +24 Strength', unlocks: 'Prefix Xanh lá — Mid Game vững chắc' },
  { level: 160, colorLabel: 'Dark Green', bonusStats: '+800 HP • +32 Strength', unlocks: 'Prefix Xanh đậm — Late Game & F7/Kuudra' },
  { level: 200, colorLabel: 'Aqua', bonusStats: '+1,000 HP • +40 Strength', unlocks: 'Prefix Aqua — Cột mốc uy tín, máu nền cực dày' },
  { level: 240, colorLabel: 'Dark Aqua', bonusStats: '+1,200 HP • +48 Strength', unlocks: 'Prefix Xanh biển đậm — Master Mode & Blaze' },
  { level: 320, colorLabel: 'Pink / Gold', bonusStats: '+1,600+ HP • +64+ Strength', unlocks: 'Prefix Endgame — Cạnh tranh top bảng xếp hạng' },
];

export const SB_XP_CATEGORIES: SbXpCategoryGuide[] = [
  {
    id: 'core-foundations',
    name: 'Fairy Souls, NPC Quests & Core Foundations',
    shortLabel: 'Nền tảng & Souls',
    iconName: 'Hub Island',
    costEfficiency: 'Miễn phí',
    estMaxXp: '~2,500+ SB XP',
    summary: 'Nguồn SB XP miễn phí nhanh nhất cho mọi tài khoản mới — mở ngay Bazaar (Lv.7) và cộng thêm slot Backpack.',
    stagePriority: { early: 'Ưu tiên số 1', mid: 'Dọn nốt còn thiếu', late: 'Hoàn tất 100%' },
    fastestSteps: [
      'Đi thu thập Fairy Souls bằng Bản Đồ tương tác (tab Đảo & Sự Kiện → Bản Đồ & Fairy Souls), mỗi 5 souls đổi lấy SB XP + slot Backpack.',
      'Hoàn thành toàn bộ nhiệm vụ hướng dẫn NPC tại Hub, Gold Mine, Deep Caverns, The Park, Spider’s Den, The End.',
      'Nhận 2 Booster Cookie miễn phí từ Elizabeth & Brigette (-5, 72, -110).',
    ],
    cheapWins: [
      { task: '100 Fairy Souls đầu tiên', xpGain: '+200 SB XP', costOrTime: '20–30 phút (Miễn phí)' },
      { task: 'Mở toàn bộ Đảo & nói chuyện NPC hướng dẫn', xpGain: '+300 SB XP', costOrTime: '15–20 phút (Miễn phí)' },
      { task: 'Dọn sạch Fairy Souls (~293 souls)', xpGain: '+580+ SB XP', costOrTime: '1.5–2 giờ (Miễn phí)' },
    ],
    proTips: ['Dùng tab Bản Đồ & Fairy Souls để tick từng soul đã nhặt, tránh chạy lặp tốn thời gian.'],
    quickJumpTab: 'map',
    wikiTitle: 'SkyBlock Levels',
  },
  {
    id: 'collections-xp',
    name: 'Collections (Tier I → Max)',
    shortLabel: 'Collections',
    iconName: 'Enchanted Redstone Block',
    costEfficiency: 'Siêu rẻ',
    estMaxXp: '~3,200+ SB XP',
    summary: 'Mỗi Tier Collection mở khóa đều cộng SB XP vĩnh viễn (+4 XP/Tier). Chỉ cần mở Tier 1–5 ở mọi loại dễ đã nhảy vọt hàng chục Level!',
    stagePriority: { early: 'Ưu tiên số 1', mid: 'Đẩy Tier 7–9', late: 'Max toàn bộ' },
    fastestSteps: [
      'Mở menu Collections → kiểm tra các loại còn Tier 0–2 rồi farm 5 phút/loại để lấy Tier 1–4 siêu rẻ.',
      'Ưu tiên đặt Redstone Minion, Emerald Minion, Diamond Spreading để tự kéo các Collection lâu.',
      'Khi có tiền, kéo các Collection Fishing/Mining qua Minion hoặc sự kiện Marina/Cole.',
    ],
    cheapWins: [
      { task: 'Đạt Tier 3 trên 40 Collection dễ', xpGain: '+480 SB XP', costOrTime: '1 giờ farm (Rất rẻ)' },
      { task: 'Max 20 Collection cốt lõi (Redstone, Cobble...)', xpGain: '+720+ SB XP', costOrTime: 'Vài ngày + Minion' },
    ],
    proTips: ['Mua đồ từ Bazaar KHÔNG tính Collection — bắt buộc tự đào, đánh mob, câu hoặc thu hoạch từ Minion.'],
    quickJumpTab: 'collections',
    wikiTitle: 'Collections',
  },
  {
    id: 'skills-xp',
    name: '12 Skills Level Up',
    shortLabel: '12 Skills',
    iconName: 'Aspect of the End',
    costEfficiency: 'Siêu rẻ',
    estMaxXp: '~12,000+ SB XP',
    summary: 'Nguồn SkyBlock XP lớn nhất toàn game! Mỗi cấp Skill tăng dần lượng SB XP nhận được (Lv.40–60 cộng rất đậm).',
    stagePriority: { early: 'Skill Avg 15–20', mid: 'Skill Avg 30–38', late: 'Skill Avg 45–55+' },
    fastestSteps: [
      'Làm Experimentation Table hằng ngày với Guardian Pet (Enchanting 60 & Taming 50 gần như miễn phí!).',
      'Cày Mining (Glacite Tunnels), Farming (Mushroom Garden) và Combat (F6/Ghost/Bestiary).',
      'Đợi Mayor Derpy (+50% XP) để hoàn tất Alchemy 50 & Carpentry 50.',
    ],
    cheapWins: [
      { task: 'Enchanting 0 → 60 (Experimentation)', xpGain: '+1,500+ SB XP', costOrTime: '2–5 phút/ngày (Lời tiền!)' },
      { task: 'Carpentry 0 → 50 (Craft-Flip BZ)', xpGain: '+1,000+ SB XP', costOrTime: '< 1 giờ (Hòa vốn/lời)' },
      { task: 'Alchemy 0 → 50 (Kỳ Derpy + Sheep)', xpGain: '+1,000+ SB XP', costOrTime: '30 phút (Gỡ vốn bằng Pet)' },
    ],
    proTips: ['Chuyển sang tab Cày Cấp → Kỹ Năng để xem stack Wisdom tối đa của từng Skill.'],
    quickJumpTab: 'skills',
    wikiTitle: 'Skills',
  },
  {
    id: 'minions-xp',
    name: 'Minion Unique Crafts (Tier 1 → 11)',
    shortLabel: 'Minion Crafts',
    iconName: 'Super Compactor 3000',
    costEfficiency: 'Siêu rẻ',
    estMaxXp: '~2,500+ SB XP',
    summary: 'Mỗi Minion Tier mới được craft lần đầu cộng cả Minion Slot lẫn SB XP. Rất rẻ để đẩy 100–300 Unique Crafts đầu tiên.',
    stagePriority: { early: '15–18 Slots', mid: '22–25 Slots', late: '28+ Slots' },
    fastestSteps: [
      'Mua nguyên liệu từ Bazaar để craft toàn bộ Minion Tier 1 → Tier 4 của Mining, Farming, Foraging & Combat dễ.',
      'Mở Elizabeth nâng cấp Profile Upgrade "Minion Slots" (+5 slot miễn phí theo thời gian thực).',
      'Dùng máy tính Lãi Minion để chọn dàn Minion kiếm tiền AFK sau khi đã gom đủ slot.',
    ],
    cheapWins: [
      { task: 'Craft 30 loại Minion Tier 1 → 4', xpGain: '+360+ SB XP', costOrTime: '~1.5M – 3M coins' },
      { task: 'Lên 200 Unique Crafts (T1–T6)', xpGain: '+600+ SB XP', costOrTime: '~8M – 15M coins' },
    ],
    proTips: ['Đừng nâng 1 Minion lên T11 sớm — nâng 10 Minion khác từ T1 lên T5 rẻ hơn và cho nhiều SB XP gấp nhiều lần.'],
    quickJumpTab: 'minion',
    wikiTitle: 'Minions',
  },
  {
    id: 'bestiary-xp',
    name: 'Bestiary Milestones',
    shortLabel: 'Bestiary',
    iconName: 'Zealot Bruiser',
    costEfficiency: 'Miễn phí',
    estMaxXp: '~4,000+ SB XP',
    summary: 'Vừa cày Combat XP vừa nhận +10 SB XP & +2 HP mỗi mốc Bestiary! Rất nhiều mob ở Early game dễ đạt Tier 3–5 trong vài phút.',
    stagePriority: { early: 'Milestone 10–25', mid: 'Milestone 35–60', late: 'Milestone 100+' },
    fastestSteps: [
      'Gõ /bestiary để xem danh sách mob còn thiếu ít kill nhất để lên Tier kế tiếp.',
      'Quét 1 vòng mob dễ tại Hub (Graveyard, Crypt), Deep Caverns, Spider’s Den, The End & Dwarven Mines.',
      'Nhớ nhận phần thưởng Combat XP mỗi 10 Bestiary Milestones.',
    ],
    cheapWins: [
      { task: 'Tier 1–3 cho 20 mob Early game', xpGain: '+200–300 SB XP', costOrTime: '30–45 phút (Miễn phí)' },
      { task: 'Đạt Bestiary Milestone 40', xpGain: '+400+ SB XP + 1M+ Combat XP', costOrTime: 'Chơi tự nhiên' },
    ],
    proTips: ['Đừng bỏ quên các mob hiếm/đặc biệt như Witch, Spider Jockey hay mobs trong Dungeon F1–F3.'],
    wikiTitle: 'Bestiary',
  },
  {
    id: 'slayers-xp',
    name: 'Slayers (6 Boss)',
    shortLabel: 'Slayers',
    iconName: 'Voidedge Katana',
    costEfficiency: 'Trung bình',
    estMaxXp: '~3,100+ SB XP',
    summary: 'Vừa mở khóa vũ khí/đồ hồi máu meta (Wand of Atonement, Juju, Terminator, Mana Flux) vừa cộng hàng nghìn SB XP.',
    stagePriority: { early: 'Rev 4 / Tara 4 / Sven 4', mid: '6 / 6 / 6 + Eman 5', late: '8 / 8 / 8 / 7 / 7 / 5' },
    fastestSteps: [
      'Canh Mayor Aatrox để cày Rev 7, Tara 8 (+10 Alchemy Wisdom), Sven 6 (Mana Flux) và Eman 5/7.',
      'Làm Rift Vampire Slayer 5 vì hoàn toàn miễn phí coins ngoài Rift.',
    ],
    cheapWins: [
      { task: 'Rev 4 / Tara 4 / Sven 4', xpGain: '+240 SB XP', costOrTime: '1–2 giờ (~1M phí)' },
      { task: 'Vampire Slayer 1 → 5', xpGain: '+200+ SB XP', costOrTime: 'Miễn phí coins (tốn Motes)' },
    ],
    proTips: ['Mở mục Cày Cấp → Slayer để xem chi tiết Gear & Autopet từng boss.'],
    quickJumpTab: 'slayers',
    wikiTitle: 'Slayer',
  },
  {
    id: 'dungeons-xp',
    name: 'Catacombs, Dungeon Floors & Classes',
    shortLabel: 'Dungeons',
    iconName: 'Dungeon Hub',
    costEfficiency: 'Trung bình',
    estMaxXp: '~6,000+ SB XP',
    summary: 'Mỗi lần hoàn thành 1 tầng Floor lần đầu + mỗi cấp Catacombs/Class đều cộng rất nhiều SB XP.',
    stagePriority: { early: 'Hoàn thành E–F4 (Cata 14)', mid: 'Cata 24 (F7)', late: 'Cata 32+ & Master Mode' },
    fastestSteps: [
      'Lấy First Completion bonus trên mọi tầng từ Entrance → F7.',
      'Chơi thử cả 5 Class lên Lv.10–15 để gom lượng SB XP cực rẻ.',
      'Tận dụng Mayor Paul (+10 điểm Dungeon) để dễ đạt S+ trên F5–F7.',
    ],
    cheapWins: [
      { task: 'First Completion E → F5', xpGain: '+300+ SB XP', costOrTime: '1–2 giờ Party Finder' },
      { task: 'Đưa 5 Class phụ lên Lv.10', xpGain: '+250 SB XP', costOrTime: 'Tự nhiên khi chạy F3–F5' },
    ],
    proTips: ['Mỗi Class level cũng cộng SB XP — đừng chỉ chơi 1 Class duy nhất khi đang thiếu XP rẻ!'],
    quickJumpTab: 'crafting',
    wikiTitle: 'Catacombs',
  },
  {
    id: 'museum-xp',
    name: 'Museum Donations & Milestones',
    shortLabel: 'Museum',
    iconName: 'Recombobulator 3000',
    costEfficiency: 'Trung bình',
    estMaxXp: '~3,500+ SB XP',
    summary: 'Tặng giáp, vũ khí và vật phẩm hiếm vào Museum (NPC Curator ở Hub) mở thêm Bank Cap, Bits multiplier và hàng nghìn SB XP.',
    stagePriority: { early: 'Gom đồ rẻ < 100k', mid: 'Mốc 50–100 món', late: 'Special items & Endgame' },
    fastestSteps: [
      'Tặng toàn bộ giáp/vũ khí rẻ tự craft hoặc mua ở NPC Adventurer/Armorsmith/Ophelia (giá < 50k/món).',
      'Kiểm tra giá trị Museum để mở các mốc nâng cấp Booster Cookie Bits (+% Bits miễn phí!).',
      'Lưu ý: đồ đã cho vào Museum sẽ bị Soulbound (không bán được nữa), chỉ cho đồ rẻ hoặc đồ dùng vĩnh viễn.',
    ],
    cheapWins: [
      { task: '40 món đồ NPC/Craft rẻ (< 50k/món)', xpGain: '+350+ SB XP', costOrTime: '~1M – 2M coins' },
      { task: 'Mốc Museum 100 món', xpGain: '+700+ SB XP + Bits Bonus', costOrTime: '~10M – 25M coins' },
    ],
    proTips: ['KHÔNG bao giờ bỏ vũ khí/giáp đắt tiền (Hyperion, Necron, Divan) vào Museum nếu bạn có ý định bán lại sau này!'],
    quickJumpTab: 'cookie',
    wikiTitle: 'Museum',
  },
  {
    id: 'mining-garden-hotf',
    name: 'HOTM, Garden Level, HOTF & Chocolate Factory',
    shortLabel: 'HOTM & Garden',
    iconName: 'The Garden',
    costEfficiency: 'Miễn phí',
    estMaxXp: '~4,500+ SB XP',
    summary: 'Tiến độ từ các hệ thống kỹ năng chuyên sâu (Dwarven/Crystal Hollows/Glacite, The Garden, Galatea HOTF) vừa kiếm tiền vừa cho SB XP cực lớn.',
    stagePriority: { early: 'HOTM 3 & Garden 5', mid: 'HOTM 7 & Garden 12', late: 'HOTM 10 & Max Powder' },
    fastestSteps: [
      'Mỗi ngày làm đủ 4 Daily Commissions tại Dwarven Mines / Crystal Hollows / Glacite Tunnels.',
      'Trả Garden Visitors & nâng cấp Crop Milestones trên The Garden.',
      'Vào /cf (Chocolate Factory) nhận điểm đều đặn để mở khóa mốc SB XP miễn phí.',
      'Trên đảo Galatea (Foraging 12+), làm Hina’s Chapters để kéo HOTF & Hunting.',
    ],
    cheapWins: [
      { task: 'Garden Lv.1 → 10 (Visitors & Plot)', xpGain: '+400+ SB XP', costOrTime: 'Chơi đều (Miễn phí/lãi!)' },
      { task: 'HOTM 1 → 7 + Nucleus Runs', xpGain: '+600+ SB XP', costOrTime: 'Daily Comm (Miễn phí)' },
    ],
    proTips: ['Nucleus Runs trong Crystal Hollows vừa cho +800–1,000 HOTM XP vừa có cơ hội rớt Divan’s Alloy!'],
    quickJumpTab: 'roadmap',
    wikiTitle: 'Heart of the Mountain',
  },
  {
    id: 'rift-crimson-misc',
    name: 'The Rift Timecharms, Harp, Dojo & Crimson Isle',
    shortLabel: 'Rift & Misc',
    iconName: 'Rift Dimension',
    costEfficiency: 'Miễn phí',
    estMaxXp: '~4,000+ SB XP',
    summary: 'Các hoạt động phi-coins cho rất nhiều SB XP miễn phí + Talisman xịn (Melody’s Hair, Belt, Rift Necklace).',
    stagePriority: { early: 'Harp & Rift đầu', mid: 'Đủ Timecharms + Dojo', late: 'Kuudra & Max Reputation' },
    fastestSteps: [
      'Vào The Park chơi đủ bài Harp (NPC Melody) để lấy Melody’s Hair (Epic Talisman + SB XP miễn phí!).',
      'Vào The Rift (/warp rift) hoàn thành các Timecharms & Enigma Souls.',
      'Đạt Combat 24 sang Crimson Isle làm nhiệm vụ Faction (Barbarian hoặc Mage) + Dojo Belt.',
    ],
    cheapWins: [
      { task: 'Melody’s Harp (toàn bộ bài cơ bản)', xpGain: '+150+ SB XP + Epic Talisman', costOrTime: '30–60 phút (Miễn phí)' },
      { task: '3–5 Timecharms đầu tiên trong Rift', xpGain: '+400+ SB XP', costOrTime: '2–3 giờ (Miễn phí)' },
    ],
    proTips: ['The Rift không cần gear từ bên ngoài — cực kỳ thích hợp cho người mới cày SB XP & kiếm tiền sớm.'],
    quickJumpTab: 'quests',
    wikiTitle: 'Rift Dimension',
  },
];
