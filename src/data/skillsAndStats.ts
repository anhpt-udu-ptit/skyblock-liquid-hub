export interface SkillObtainSource {
  item: string;
  how: string;
  wikiTitle: string;
}

export interface SkillStageStep {
  range: string;
  method: string;
  note: string;
  location: string;
  coords?: string;
  gear: string;
  xpRate: string;
}

export type SkillCategory =
  | 'Chiến đấu'
  | 'Thu thập'
  | 'Phép & Chế tạo'
  | 'Tiện ích & Phụ trợ';

export type SkillDifficulty =
  | 'Rất dễ'
  | 'Dễ'
  | 'Trung bình'
  | 'Khó / Tốn thời gian';

export interface SkillGuide {
  key: string;
  name: string;
  maxLevel: number;
  iconName: string;
  category: SkillCategory;
  difficulty: SkillDifficulty;
  statReward: string;
  xpPerHour: string;
  earlyMethod: string;
  midLateMethod: string;
  bestGear: string;
  wisdomSources: string;
  mayorSynergy: string;
  recommendedPet: {
    main: string;
    budget: string;
    petItem: string;
  };
  equipmentAndEnchants: {
    weaponOrTool: string;
    armor: string;
    equipment: string;
    enchantsReforge: string;
  };
  maxWisdomStack: string[];
  stageRoadmap: SkillStageStep[];
  proTips: string[];
  commonMistakes: string[];
  whereToGet: SkillObtainSource[];
  wikiTitle: string;
}

export interface StatGuide {
  name: string;
  meaning: string;
  howToIncrease: string[];
}

export const SKILL_GLOBAL_TIPS: Array<{ title: string; detail: string; whereToGet: string }> = [
  {
    title: 'Booster Cookie (+25 Wisdom) & God Potion',
    detail: 'Luôn duy trì cặp đôi này khi cày Skill: Booster Cookie cộng +25 Wisdom cho mọi kỹ năng, God Potion cộng thêm các buff Experience Boost.',
    whereToGet: 'God Potion: mua tại Elizabeth Bits Shop (Hub 2, 72, -104 • 1,500 Bits) hoặc Auction House (/ah, -22, 70, -88). Booster Cookie: mua Bazaar (/bz, -32, 70, -78) hoặc nhận 2 cái miễn phí từ Elizabeth & Brigette (-5, 72, -110).',
  },
  {
    title: 'Canh Mayor Derpy (+50% toàn bộ Skill XP)',
    detail: 'Giữ sẵn Minions (Snow/Ice/Clay/Melon) và nguyên liệu Alchemy/Carpentry; chờ Derpy làm Mayor để thu hoạch hoặc pha chế nhận +50% XP.',
    whereToGet: 'Kiểm tra lịch bầu cử tại Clerk Seraphine (Community Center -1, 79, 11) hoặc trên Dashboard của Web.',
  },
  {
    title: 'Đeo đúng Pet + gắn Exp Share cho Pet phụ',
    detail: 'Mỗi Skill có Pet tăng Wisdom riêng (Wolf, Silverfish, Rabbit, Ocelot, Squid, Guardian...). Đeo đúng Pet vừa tăng nhanh Skill chính vừa kéo Taming.',
    whereToGet: 'Exp Share & Pet Items: mua ở Zog (Hub Pet Care 10, 69, -71) hoặc Auction House. Nâng cấp độ hiếm Pet ở Kat (24, 70, -90).',
  },
  {
    title: 'Enchant & Reforge tăng Wisdom trên công cụ',
    detail: 'Dùng Champion (Kiếm), Cultivating (Cuốc), Compact (Cuốc đào), Expertise (Cần câu) và Foraging Wisdom Boosters (Bazaar) để cộng dồn Wisdom.',
    whereToGet: 'Champion / Cultivating / Compact / Expertise: đổi 4,000 Bits ở Elizabeth (2, 72, -104) hoặc mua trên Auction House. Foraging Wisdom Boosters: mua Bazaar (/bz ~20k coins).',
  },
  {
    title: 'Tận dụng Sự kiện & Milestones',
    detail: 'Cole (Mining Fiesta), Marina (Fishing Festival), Bestiary Milestones (Combat XP khổng lồ) và Hina’s Chapters (Galatea Foraging/Hunting XP).',
    whereToGet: 'Xem lịch & hướng dẫn từng sự kiện tại tab Sự Kiện; Bestiary mở bằng lệnh /bestiary.',
  },
];

export const SKILL_GUIDES: SkillGuide[] = [
  {
    key: 'combat',
    name: 'Combat',
    maxLevel: 60,
    iconName: 'Aspect of the End',
    category: 'Chiến đấu',
    difficulty: 'Trung bình',
    statReward: '+0.5% Crit Chance & +4% sát thương mob mỗi cấp',
    xpPerHour: '800k – 2.5M+ XP/h (F6 Rose Run / Ghost / Bestiary)',
    earlyMethod: 'Đánh Crypt Ghoul ở Hub (-152, 65, -90) hoặc Enderman ở The End để lên Combat 12–18.',
    midLateMethod: 'Chạy Catacombs F6 (Rose Run / Terracotta), farm Ghost (Dwarven Mines), Bestiary Milestones và cày Rev/Eman Slayer.',
    bestGear: 'Wolf Pet (tăng +30% Combat Wisdom) + God Potion + Booster Cookie.',
    wisdomSources: 'Wolf Pet, Enchant Champion (vũ khí), Veteran Attribute, Slayer/Dungeon Buffs.',
    mayorSynergy: 'Mayor Aatrox (+25% Slayer XP kéo Combat), Derpy (+50% toàn bộ Skill XP) & Paul (+10 điểm Dungeon khi chạy F6).',
    recommendedPet: {
      main: 'Legendary Wolf Pet (+30 Combat Wisdom, autopet đổi sang Tiger/Lion/GDrag khi đánh boss)',
      budget: 'Epic Wolf Pet (vẫn đủ +30 Combat Wisdom ở Lv.100, giá rẻ hơn nhiều)',
      petItem: 'Dwarf Turtle Shelmet (miễn knockback) hoặc Combat Exp Boost (+40–50%)',
    },
    equipmentAndEnchants: {
      weaponOrTool: 'Void Sword / Aspect of the Dragons → Bouquet of Lies / Soul Whip (Ghost) → Hyperion / Terminator',
      armor: 'Glacite → Ender Armor → Strong Dragon → Shadow Assassin → Necron’s Armor',
      equipment: 'Molten Equipment (Veteran Attribute) hoặc Dungeon Equipment',
      enchantsReforge: 'Champion X (+10 Combat Wisdom), Scavenger IV, Smite/Sharpness VI, Withered/Fabled (kiếm), Ancient (giáp)',
    },
    maxWisdomStack: ['Booster Cookie (+25)', 'God Potion (+20%)', 'Wolf Pet (+30)', 'Champion X (+10)', 'Veteran Equipment'],
    stageRoadmap: [
      {
        range: 'Lv 0–15',
        method: 'Crypt Ghoul (Hub) & Ice Walker (Dwarven Mines)',
        note: 'Gom đủ 10k HP Crypt Ghoul và one-shot Ice Walker để nhanh mở The End (Combat 12).',
        location: 'Hub Crypt / Dwarven Mines Great Ice Wall',
        coords: '-152, 65, -90',
        gear: 'Undead Sword → Void Sword + Glacite Armor + Wolf Pet',
        xpRate: '150k – 350k XP/h',
      },
      {
        range: 'Lv 15–35',
        method: 'Enderman / Zealot Bruiser (The End) + Bestiary Milestones',
        note: 'Mở Combat 24 vào Crimson Isle & cày các mốc Bestiary dễ để nhận cục hàng triệu XP.',
        location: 'The End / Bruiser Hideout',
        coords: '-610, 12, -280',
        gear: 'Ender / Dragon Armor + Void Sword / AOTD + Epic Wolf Pet',
        xpRate: '450k – 950k XP/h',
      },
      {
        range: 'Lv 35–60',
        method: 'F6 Terracotta Rose Run / Ghost / Revenant T5 / Flare',
        note: 'Vừa đánh vừa kết hợp Bestiary + Slayer. Rose Run solo tới giai đoạn Terracotta rồi out vẫn giữ trọn XP.',
        location: 'Catacombs F6 / Dwarven Mines The Mist',
        coords: '-52, 76, -15',
        gear: 'Necron / Crimson + Soul Whip / Bouquet of Lies / Hyperion + Wolf Pet + Champion X',
        xpRate: '1.2M – 2.5M+ XP/h',
      },
    ],
    proTips: [
      'Cày Bestiary Milestones cho các mob dễ (Crypt Ghoul, Enderman, Spider, Deep Caverns) để nhận hàng triệu Combat XP miễn phí.',
      'Chạy F6 Solo (hoặc Party) tới giai đoạn Terracotta rồi thoát (Rose Run) hoặc dùng Soul Whip farm Ghost ở Dwarven Mines.',
      'Dùng Autopet Rules: gọi boss/clear mob bằng Wolf (+30 Combat Wisdom), tự đổi sang Golden Dragon/Enderman khi chạm boss.',
    ],
    commonMistakes: [
      'Chạy thẳng lên F6/Ghost khi thiếu Magical Power (< 350 MP), đánh quá chậm làm tụt XP/giờ.',
      'Quên gắn Champion I→X lên kiếm chính hoặc quên mở phần thưởng Bestiary Milestones (/bestiary).',
    ],
    whereToGet: [
      { item: 'Wolf Pet', how: 'Craft từ Spruce Wood VIII (Super Enchanted Egg + 8× Enchanted Spruce Wood) hoặc mua AH.', wikiTitle: 'Wolf Pet' },
      { item: 'Enchant Champion', how: 'Mua tại Elizabeth Bits Shop (Hub 2, 72, -104 • 4,000 Bits) hoặc AH.', wikiTitle: 'Champion Enchantment' },
      { item: 'Bestiary Milestones', how: 'Mở bằng lệnh /bestiary để theo dõi mob dễ và nhận thưởng Combat XP.', wikiTitle: 'Bestiary' },
    ],
    wikiTitle: 'Combat',
  },
  {
    key: 'mining',
    name: 'Mining',
    maxLevel: 60,
    iconName: 'Mithril Drill SX-R226',
    category: 'Thu thập',
    difficulty: 'Trung bình',
    statReward: '+1–2 Defense mỗi cấp',
    xpPerHour: '900k – 3M+ XP/h (Glacite Tunnels / Mithril Comm)',
    earlyMethod: 'Đào ở Deep Caverns và làm 4 Daily Commissions tại Dwarven Mines.',
    midLateMethod: 'Làm Commissions trong Crystal Hollows hoặc Glacite Tunnels (nhanh nhất hiện tại) kết hợp đào Mithril/Gemstone.',
    bestGear: 'Glacite/Sorrow/Divan Armor + Silverfish Pet + Mithril/Titanium Drill.',
    wisdomSources: 'Legendary Silverfish Pet (+30 Mining Wisdom), Enchant Compact, Mayor Cole (Mining Fiesta).',
    mayorSynergy: 'Mayor Cole (Mining Fiesta: +2× Drops, +1.5× Mining XP, +150 Mining Wisdom sự kiện) & Derpy (+50% Skill XP).',
    recommendedPet: {
      main: 'Legendary Silverfish Pet (+30 Mining Wisdom + Haste III vĩnh viễn)',
      budget: 'Epic Silverfish Pet (rất rẻ, vẫn cho +30 Mining Wisdom)',
      petItem: 'Quick Claw (meta Endgame) hoặc Mining Exp Boost (+40–50%)',
    },
    equipmentAndEnchants: {
      weaponOrTool: 'Bandaged Mithril Pickaxe → Titanium Pickaxe → Mithril Drill SX-R226 → Divan’s Drill / Titanium Drill DR-X655',
      armor: 'Glacite Armor → Sorrow Armor → Armor of Divan',
      equipment: 'Mithril Equipment → Titanium Equipment → Pendant of Divan',
      enchantsReforge: 'Compact X (+10 Mining Wisdom), Efficiency V–X, Fortune IV, Pristine V (Gemstone), Heated/Auspicious/Fleet',
    },
    maxWisdomStack: ['Booster Cookie (+25)', 'God Potion', 'Legendary Silverfish Pet (+30)', 'Compact X (+10)', 'Mayor Cole Fiesta'],
    stageRoadmap: [
      {
        range: 'Lv 0–15',
        method: 'Deep Caverns & 4 Daily Commissions đầu tiên',
        note: 'Mở Dwarven Mines ở Mining 12, mua Pickaxe ở Bubu và ưu tiên trả đủ 4 bonus Commission/ngày.',
        location: 'Deep Caverns / Dwarven Mines',
        coords: '-10, 201, -103',
        gear: 'Miner/Glacite Armor + Bandaged Mithril Pickaxe',
        xpRate: '200k – 450k XP/h',
      },
      {
        range: 'Lv 15–35',
        method: 'Dwarven Mines & Crystal Hollows Commissions',
        note: 'Đẩy HOTM 6–7 kèm Pigeon (Royal Pigeon) để trả Commission từ xa không cần chạy về King.',
        location: 'Crystal Hollows',
        coords: '512, 100, 512',
        gear: 'Sorrow Armor + Titanium Pickaxe / Gemstone Gauntlet + Silverfish Pet',
        xpRate: '700k – 1.4M XP/h',
      },
      {
        range: 'Lv 35–60',
        method: 'Glacite Tunnels Commissions & Tungsten/Umber',
        note: 'Tốc độ Mining XP/giờ cao nhất toàn game hiện tại. Kết hợp làm Glacite Powder luôn.',
        location: 'Glacite Tunnels (Dwarven Base Camp)',
        coords: '0, 120, 225',
        gear: 'Armor of Divan + Titanium Drill DR-X655 + Silverfish Pet + Compact X',
        xpRate: '1.8M – 3M+ XP/h',
      },
    ],
    proTips: [
      'Làm Commissions ở Glacite Tunnels với Silverfish Pet cho lượng Mining XP/giờ cao nhất.',
      'Đặt Snow Minion hoặc Ice Minion nếu muốn nhận thêm Mining XP thụ động mỗi lần thu hoạch (đặc biệt khi Derpy tại vị).',
      'Đừng bỏ qua Royal Pigeon (mốc 500 Commissions) — tiết kiệm hàng chục phút chạy đi chạy lại.',
    ],
    commonMistakes: [
      'Vội mua Armor of Divan khi Powder quá thấp (< 3M) — thiếu Mining Speed & Fortune đào rất chậm.',
      'Quên đổi sang Silverfish Pet khi làm Commissions (mất không +30 Mining Wisdom).',
    ],
    whereToGet: [
      { item: 'Silverfish Pet', how: 'Craft từ Cobblestone VI (Enchanted Egg + 64× Enchanted Cobblestone) hoặc mua AH.', wikiTitle: 'Silverfish Pet' },
      { item: 'Mithril Drill / Pickaxe', how: 'Mua Bandaged Pickaxe ở Bubu (-10, 201, -103) hoặc đúc Drill tại The Forge (-2, 148, -68).', wikiTitle: 'Mithril Drill SX-R226' },
      { item: 'Armor of Divan', how: 'Đúc tại The Forge từ Divan’s Fragment (Nucleus Runs) + Gemstone hoặc mua AH.', wikiTitle: 'Armor of Divan' },
    ],
    wikiTitle: 'Mining',
  },
  {
    key: 'farming',
    name: 'Farming',
    maxLevel: 60,
    iconName: 'The Garden',
    category: 'Thu thập',
    difficulty: 'Dễ',
    statReward: '+2–5 Health & +4 Farming Fortune mỗi cấp',
    xpPerHour: '600k – 1.4M+ XP/h (Mushroom Superfarm)',
    earlyMethod: 'Farm Wheat ở Hub/Barn lên Farming 5, mở The Garden dọn Plot đầu tiên.',
    midLateMethod: 'Farm Mushroom (cho nhiều Farming XP/giờ nhất) hoặc Melon/Pumpkin trên Garden + làm Visitors.',
    bestGear: 'Rabbit Pet (XP) / Elephant & Mooshroom Cow (Tiền) + Melon/Fermento Armor.',
    wisdomSources: 'Rabbit Pet (+30 Farming Wisdom), Enchant Cultivating, Visitors & Garden Milestones.',
    mayorSynergy: 'Mayor Finnegan (tăng tốc Garden Visitors, Pelts & Jacob Contest) & Derpy (+50% toàn bộ Skill XP).',
    recommendedPet: {
      main: 'Legendary Rabbit Pet (+30 Farming Wisdom, mạnh nhất để cày XP)',
      budget: 'Epic Rabbit Pet (vẫn +30 Farming Wisdom, giá rất rẻ)',
      petItem: 'Green Bandana (tăng Fortune theo Garden Lv) hoặc Yellow Bandana / Farming Exp Boost',
    },
    equipmentAndEnchants: {
      weaponOrTool: 'Sam’s Scythe → Fungi Cutter (Mushroom - Max XP) hoặc Melon Dicer 3.0 (Tiền)',
      armor: 'Melon Armor (Lv.25) → Cropie (Lv.30) → Squash (Lv.35) → Fermento (Lv.40) + Rancher’s Boots',
      equipment: 'Lotus Equipment (mua bằng Copper tại SkyMart)',
      enchantsReforge: 'Cultivating X (+10 Farming Wisdom), Harvesting VI, Dedication III–IV, Bountiful/Blessed (công cụ), Mossy/Bustling (giáp)',
    },
    maxWisdomStack: ['Booster Cookie (+25)', 'God Potion', 'Legendary Rabbit Pet (+30)', 'Cultivating X (+10)', 'Rancher’s Boots (chuẩn tốc độ)'],
    stageRoadmap: [
      {
        range: 'Lv 0–15',
        method: 'Wheat Hub → Mở The Garden (Lv.5)',
        note: 'Nhận Sam’s Scythe và dọn Plot xây hàng Mushroom dài 5 Plot.',
        location: 'Hub Farm → The Garden',
        coords: '0, 72, 0',
        gear: 'Sam’s Scythe + Farm Suit / Rabbit Pet',
        xpRate: '180k – 400k XP/h',
      },
      {
        range: 'Lv 15–40',
        method: 'Mushroom Superfarm + Visitors',
        note: 'Dùng Fungi Cutter + Rabbit Pet; trả mọi Visitor rẻ để lấy cục XP + Copper nâng Lotus Equipment.',
        location: 'The Garden (Plot Mushroom)',
        coords: '0, 72, 0',
        gear: 'Fungi Cutter + Melon → Cropie → Squash Armor + Rabbit Pet',
        xpRate: '650k – 1.1M XP/h',
      },
      {
        range: 'Lv 40–60',
        method: 'Mushroom (Max XP) hoặc Melon/Nether Wart (Tiền)',
        note: 'Muốn mở cap Lv.51–60 phải thắng Huy chương Vàng ở Jacob’s Farming Contest.',
        location: 'The Garden',
        coords: '0, 72, 0',
        gear: 'Fermento Armor + Rancher’s Boots + Fungi Cutter (Cultivating X) + Rabbit Pet',
        xpRate: '1M – 1.4M+ XP/h',
      },
    ],
    proTips: [
      'Nếu mục tiêu là lên Farming Lv.50–60 nhanh nhất, hãy farm Mushroom bằng Fungi Cutter + Rabbit Pet trên Garden.',
      'Hoàn thành Crop Milestones và phục vụ Visitors để nhận thêm cục Farming XP lớn + Copper.',
      'Cài phím phá block sang Space hoặc phím dễ giữ và chỉnh đúng tốc độ trên Rancher’s Boots (~233 Speed cho Mushroom) để giữ 1 phím suốt hàng.',
    ],
    commonMistakes: [
      'Cầm Elephant/Mooshroom Cow khi mục tiêu là cày XP — Fortune không tăng XP Mushroom bằng +30 Wisdom của Rabbit Pet.',
      'Quên đổi Blueprint + lấy Copper từ Visitors để lên Lotus Equipment và nâng giới hạn Farming 51–60 ở Anita.',
    ],
    whereToGet: [
      { item: 'Rabbit Pet', how: 'Craft từ Raw Rabbit II (8× Enchanted Raw Rabbit + Egg) hoặc mua rẻ trên AH.', wikiTitle: 'Rabbit Pet' },
      { item: 'Elephant Pet / Tools', how: 'Mua Elephant Pet ở Oringo (Traveling Zoo, Hub -34, 69, 6); đổi Blueprint ở SkyMart (Garden 0, 72, 0).', wikiTitle: 'Elephant Pet' },
      { item: 'Nâng cấp cap Farming 51–60', how: 'Gặp Anita tại Hub Farm (20, 71, -24) sau khi có Jacob’s Medal.', wikiTitle: 'Anita' },
    ],
    wikiTitle: 'Farming',
  },
  {
    key: 'foraging',
    name: 'Foraging',
    maxLevel: 54,
    iconName: 'Treecapitator',
    category: 'Thu thập',
    difficulty: 'Trung bình',
    statReward: '+1–2 Strength mỗi cấp',
    xpPerHour: '400k – 1.2M+ XP/h (Galatea Fig & Mangrove)',
    earlyMethod: 'Chặt Dark Oak hoặc Jungle Wood ở The Park bằng Jungle Axe.',
    midLateMethod: 'Đạt Foraging 12 sang đảo Galatea chặt Fig Log (+15 XP) và Mangrove Log (+20 XP) cùng Hina’s Chapters.',
    bestGear: 'Ocelot Pet (Wisdom) / Monkey Pet + Canopy/Young Dragon Armor + Treecapitator / Fig Axe.',
    wisdomSources: 'Ocelot Pet (+30 Foraging Wisdom), Foraging Wisdom Boosters (Bazaar ~20k gắn vào Equipment), Timber stat.',
    mayorSynergy: 'Mayor Derpy (+50% toàn bộ Skill XP) — cực giá trị vì Foraging vốn ít buff hơn Mining/Farming.',
    recommendedPet: {
      main: 'Legendary Ocelot Pet (+30 Foraging Wisdom)',
      budget: 'Epic Ocelot Pet (giá rẻ, vẫn +30 Foraging Wisdom)',
      petItem: 'Foraging Exp Boost (+40–50%)',
    },
    equipmentAndEnchants: {
      weaponOrTool: 'Jungle Axe → Treecapitator (Efficiency V) → Fig Axe (trên Galatea)',
      armor: 'Young Dragon Armor (chạy nhanh ở The Park) → Canopy Armor / Fig Armor (Galatea)',
      equipment: 'Equipment gắn Foraging Wisdom Boosters (mua Bazaar ~20k)',
      enchantsReforge: 'Efficiency V, Toil Reforge (rất tốt cho XP/tốc chặt), Foraging Wisdom Boosters',
    },
    maxWisdomStack: ['Booster Cookie (+25)', 'God Potion', 'Legendary Ocelot Pet (+30)', 'Foraging Wisdom Boosters (Equipment)', 'Hina’s Chapters Bonus'],
    stageRoadmap: [
      {
        range: 'Lv 0–12',
        method: 'Dark Oak tại The Park',
        note: 'Thân cây 2×2 rất dày, chặt nhanh với Jungle Axe/Treecapitator để mở cổng Galatea.',
        location: 'The Park (Dark Thicket)',
        coords: '-350, 108, -112',
        gear: 'Young Dragon Armor + Jungle Axe / Treecapitator + Ocelot Pet',
        xpRate: '180k – 380k XP/h',
      },
      {
        range: 'Lv 12–30',
        method: 'Đảo Galatea — Fig Log + Hina’s Chapters',
        note: 'Hoàn thành nhiệm vụ Hina lấy cục XP & mở Heart of the Forest (HOTF).',
        location: 'Galatea',
        coords: '0, 100, 0',
        gear: 'Canopy Armor + Fig Axe + Ocelot Pet + Wisdom Boosters',
        xpRate: '450k – 850k XP/h',
      },
      {
        range: 'Lv 30–54',
        method: 'Mangrove Log trên Galatea',
        note: 'Gắn Foraging Wisdom Boosters + nâng tối đa chỉ số Timber để hạ cả cây chỉ trong 1 nhát.',
        location: 'Galatea (Mangrove)',
        coords: '0, 100, 0',
        gear: 'Fig Armor + Fig/Mangrove Axe + Ocelot Pet + Max HOTF Timber',
        xpRate: '800k – 1.2M+ XP/h',
      },
    ],
    proTips: [
      'Trên đảo Galatea, chặt Fig & Mangrove cho XP cao gấp 2.5–3 lần gỗ thường ở The Park.',
      'Mua Foraging Wisdom Boosters trên Bazaar gắn lên toàn bộ Equipment và nâng chỉ số Timber để hạ cả cây chỉ trong 1 nhát.',
      'Kết hợp làm luôn Hina’s Chapters để vừa lên Foraging vừa kéo Hunting & HOTF cùng lúc.',
    ],
    commonMistakes: [
      'Vẫn ở lại The Park chặt gỗ thường sau khi đã đủ Foraging 12 để vào Galatea.',
      'Dùng Monkey Pet khi mục tiêu chỉ là XP thuần mà không để ý cooldown — Ocelot ổn định hơn cho XP/giờ.',
    ],
    whereToGet: [
      { item: 'Ocelot / Monkey Pet', how: 'Ocelot craft từ Jungle Wood IX; Monkey mua từ Oringo (Traveling Zoo, Hub -34, 69, 6) hoặc AH.', wikiTitle: 'Ocelot Pet' },
      { item: 'Treecapitator & Boosters', how: 'Craft từ Obsidian VIII (32× Enchanted Obsidian + Jungle Axe); Wisdom Boosters mua Bazaar (/bz).', wikiTitle: 'Treecapitator' },
      { item: 'Đảo Galatea', how: 'Vào qua cổng ở Jungle Island (/warp galatea) khi đạt Foraging 12.', wikiTitle: 'Galatea' },
    ],
    wikiTitle: 'Foraging',
  },
  {
    key: 'fishing',
    name: 'Fishing',
    maxLevel: 50,
    iconName: 'Backwater Bayou',
    category: 'Thu thập',
    difficulty: 'Khó / Tốn thời gian',
    statReward: '+2–5 Health mỗi cấp',
    xpPerHour: '300k – 1.8M+ XP/h (Lava Fishing & Marina)',
    earlyMethod: 'Câu ở Backwater Bayou (vòng Hotspot + NPC Roddy) hoặc Spider’s Den khi trời mưa; đặt Clay/Fishing Minion.',
    midLateMethod: 'Đẩy 100% Sea Creature Chance trước, sau đó chạm cap Fishing Speed (300 nước / 350 Lava). Cày Lava Fishing ở Crimson Isle (Fishing 27+) và sự kiện Fishing Festival (Mayor Marina: +15 SCC, +50 Wisdom).',
    bestGear: 'Rod of the Sea / Hellfire Rod (Hotspot Hook & Sinker) + Shark Scale / Magma Lord (Submerged, Bobbin’ Time) + Finwave (Snowy) + Flying Fish / Ammonite / Dolphin.',
    wisdomSources: 'Squid Pet (+30 Fishing Wisdom), Enchant Expertise (tới +20 Wisdom), Mayor Marina (+50 Wisdom), Chumcap Bucket.',
    mayorSynergy: 'Mayor Marina (+15 Sea Creature Chance, +50 Fishing Wisdom, Fishing Festival) — thời điểm vàng số 1 để cày Fishing!',
    recommendedPet: {
      main: 'Flying Fish / Ammonite / Dolphin khi thả cần → Autopet đổi Legendary Squid Pet (+30 Wisdom) khi đánh mob',
      budget: 'Epic Squid Pet (rất rẻ) hoặc Ammonite (rèn Forge, scale theo Mining+Fishing Lv)',
      petItem: 'Burnt Texts / Washed-up Souvenir / Fishing Exp Boost',
    },
    equipmentAndEnchants: {
      weaponOrTool: 'Challenging Rod → Rod of Legends → Rod of the Sea → Starter Lava Rod → Hellfire Rod (Hotspot Hook & Sinker)',
      armor: 'Salmon / Sponge → Shark Scale → Slug Boots/Moogma → Magma Lord Armor',
      equipment: 'Finwave / Ichthyic Equipment (Reforge Snowy)',
      enchantsReforge: 'Expertise X (+20 Wisdom), Flash V, Piscary VI, Blessing VI, Submerged (giáp), Pitchin’/Salty/Treacherous (cần)',
    },
    maxWisdomStack: ['Booster Cookie (+25)', 'God Potion', 'Legendary Squid Pet (Autopet khi đánh mob)', 'Expertise X (+20)', 'Mayor Marina (+50)'],
    stageRoadmap: [
      {
        range: 'Lv 0–18',
        method: 'Backwater Bayou Hotspot + Clay/Fishing Minion',
        note: 'Gắn Hook/Sinker tại NPC Roddy để tăng mạnh tốc độ. Có thể đặt Fishing Minion kéo thụ động đầu game.',
        location: 'Backwater Bayou',
        coords: '-22, 72, 16',
        gear: 'Challenging Rod + Angler/Salmon Armor + Ammonite/Squid Pet',
        xpRate: '120k – 350k XP/h',
      },
      {
        range: 'Lv 18–27',
        method: 'Spider’s Den (Mưa) & Marina Fishing Festival',
        note: 'Dùng Rod of the Sea + Shark Scale Armor + Ammonite/Dolphin. Tận dụng Chumcap Bucket.',
        location: 'Spider’s Den / Jerry’s Workshop (Winter)',
        coords: '-190, 74, -270',
        gear: 'Rod of the Sea + Shark Scale Armor + Finwave + Squid Pet',
        xpRate: '350k – 750k XP/h',
      },
      {
        range: 'Lv 27–50',
        method: 'Lava Fishing tại Crimson Isle (Hotspot)',
        note: 'Đẩy 100% SCC & 350 Fishing Speed + Autopet đổi Squid Pet khi giết Sea Creature (barn fishing hoặc solo).',
        location: 'Crimson Isle (Stronghold / Mystic Marsh)',
        coords: '-360, 80, -720',
        gear: 'Hellfire Rod (Expertise X) + Magma Lord (Submerged) + Flying Fish ↔ Squid Pet',
        xpRate: '900k – 1.8M+ XP/h',
      },
    ],
    proTips: [
      'Thứ tự tối ưu: chạm 100% SCC trước → đẩy Fishing Speed sát cap (300 nước / 350 Lava) → dồn phần dư vào Double Hook Chance & Fishing Wisdom.',
      'Tại Backwater Bayou, ném phao trúng vòng Hotspot, gắn Hotspot Hook + Hotspot Sinker ở NPC Roddy và dùng Hotspot Bait.',
      'Khi có Mayor Marina (+15 SCC miễn phí), đổi từ Spiked Bait sang Shark Bait / Fish Bait để tránh thừa SCC.',
      'Dùng Autopet Rules: On Cast Rod → Flying Fish/Ammonite/Dolphin; On Enter Combat → Squid (+30% Wisdom) hoặc Megalodon.',
    ],
    commonMistakes: [
      'Stack Fishing Speed vượt cap 300 (nước) hoặc 350 (Lava) trong khi SCC vẫn chưa đạt 100%.',
      'Cày tay từ Lv.1–15 ở ao Hub bình thường thay vì Backwater Bayou hoặc đặt Fishing Minion.',
    ],
    whereToGet: [
      { item: 'Squid / Ammonite / Flying Fish / Dolphin', how: 'Squid câu rơi thường; Ammonite rèn ở The Forge (Helix Fossil); Flying Fish rơi từ Emperor / mua AH; Dolphin nhận từ mốc Sea Creature milestone (250→10,000) hoặc AH.', wikiTitle: 'Ammonite Pet' },
      { item: 'Rod Parts (Backwater Bayou)', how: 'Gặp NPC Roddy tại Backwater Bayou để gắn Hook, Line, Sinker (ưu tiên Hotspot Hook/Sinker hoặc Speedy/Titan Line).', wikiTitle: 'Backwater Bayou' },
      { item: 'Enchant Expertise & Flash', how: 'Expertise mua tại Elizabeth Bits Shop (Hub 2, 72, -104 • 4,000 Bits) hoặc AH; Flash mua từ Bazaar/AH.', wikiTitle: 'Expertise Enchantment' },
    ],
    wikiTitle: 'Fishing',
  },
  {
    key: 'enchanting',
    name: 'Enchanting',
    maxLevel: 60,
    iconName: 'Grand Experience Bottle',
    category: 'Phép & Chế tạo',
    difficulty: 'Rất dễ',
    statReward: '+1–2 Intelligence & +0.5% Ability Damage mỗi cấp',
    xpPerHour: '2M – 5M+ XP/ngày (chỉ tốn 2 phút)',
    earlyMethod: 'Đặt Experimentation Table trên Private Island (chỉ cần 1–2 phút mỗi ngày).',
    midLateMethod: 'Chơi đủ 3 lượt Experimentation Table mỗi ngày (dùng Bits/Exp reset lượt), lấy sách T6/T7 bán kiếm lời.',
    bestGear: 'Epic/Legendary Guardian Pet (tăng mạnh Enchanting Wisdom) + Booster Cookie.',
    wisdomSources: 'Guardian Pet (+30% Enchanting XP boost), Booster Cookie, God Potion.',
    mayorSynergy: 'Mayor Derpy (+50% toàn bộ Skill XP) — biến 3 lượt mỗi ngày thành cục XP khổng lồ!',
    recommendedPet: {
      main: 'Mythic / Legendary Guardian Pet (+30% Enchanting XP, Mythic tăng thêm cơ hội T7)',
      budget: 'Epic Guardian Pet (rất rẻ, vẫn tăng mạnh Enchanting XP)',
      petItem: 'All Skills Exp Boost (tăng kèm Taming XP khi Guardian lên cấp)',
    },
    equipmentAndEnchants: {
      weaponOrTool: 'Experimentation Table (Private Island)',
      armor: 'Không yêu cầu giáp (mặc bất kỳ)',
      equipment: 'Không yêu cầu',
      enchantsReforge: 'Dùng Grand Experience Bottle (rẻ) hoặc Titanic Experience Bottle (cấp cao)',
    },
    maxWisdomStack: ['Booster Cookie (+25)', 'God Potion', 'Epic/Legendary Guardian Pet', 'Mayor Derpy (+50% XP)'],
    stageRoadmap: [
      {
        range: 'Lv 0–10',
        method: 'Enchant đồ thường trên Enchanting Table',
        note: 'Chỉ cần dùng Grand EXP Bottle enchant 1 vài lần để mở công thức craft Experimentation Table.',
        location: 'Private Island / Hub Library',
        coords: '-35, 70, -110',
        gear: 'Enchanting Table + Bookshelves + Grand EXP Bottle',
        xpRate: '5 phút xong',
      },
      {
        range: 'Lv 10–35',
        method: '1 lượt Experimentation Table/ngày',
        note: 'Chơi Chronomatron & Ultrasequencer trước để tích thêm lượt lật cho Superpairs.',
        location: 'Private Island',
        gear: 'Experimentation Table + Epic Guardian Pet',
        xpRate: '1.5M – 2.5M XP/ngày (2 phút)',
      },
      {
        range: 'Lv 35–60',
        method: 'Reset tối đa 3 lượt/ngày với Guardian Pet',
        note: 'Cơ hội rớt sách T6/T7 (Sharpness VII, Growth VII, Power VII...) lời cả chục triệu coins.',
        location: 'Private Island',
        gear: 'Experimentation Table + Legendary/Mythic Guardian Pet + Booster Cookie',
        xpRate: '3M – 5M+ XP/ngày (5 phút)',
      },
    ],
    proTips: [
      'Luôn đeo Guardian Pet trước khi bấm vào Experimentation Table — tăng thêm hàng trăm nghìn XP mỗi lượt.',
      'Chơi Chronomatron & Ultrasequencer trước để lấy thêm lượt lật ở Superpairs, tối đa hóa XP và cơ hội trúng sách T6/T7.',
    ],
    commonMistakes: [
      'Quên đeo Guardian Pet trước khi nhấn Start trên bàn Experimentation.',
      'Bỏ qua Experimentation Table hằng ngày — đây là skill dễ max 60 và kiếm lời nhất toàn game.',
    ],
    whereToGet: [
      { item: 'Guardian Pet', how: 'Rơi từ Sea Guardian / câu cá khi trời mưa hoặc mua Epic/Legendary trên AH (rất rẻ).', wikiTitle: 'Guardian Pet' },
      { item: 'Experimentation Table', how: 'Craft từ 1× Enchanting Table + 8× Experience Bottle (cần Enchanting X).', wikiTitle: 'Experimentation Table' },
    ],
    wikiTitle: 'Enchanting',
  },
  {
    key: 'alchemy',
    name: 'Alchemy',
    maxLevel: 50,
    iconName: 'God Potion',
    category: 'Phép & Chế tạo',
    difficulty: 'Rất dễ',
    statReward: '+1–2 Intelligence mỗi cấp',
    xpPerHour: '8M – 25M+ XP/h (lên Max trong 25 phút)',
    earlyMethod: 'Không cần cày sớm — đợi khi có tiền hoặc Mayor Derpy (+50% XP).',
    midLateMethod: 'Pha Speed/Weakness Potion bằng Enchanted Sugar Cane hoặc Enchanted Fermented Spider Eye + Glowstone.',
    bestGear: 'Gắn 3 con Sheep/Parrot Pet vào để cày cấp Pet lên Lv.100 rồi bán lại gỡ vốn!',
    wisdomSources: 'Mayor Derpy (+50% Skill XP), Spider Slayer Lv.8 (+10% Alchemy Wisdom), Booster Cookie.',
    mayorSynergy: 'Mayor Derpy (+50% Skill XP) — BẮT BUỘC đợi Derpy để giảm 35–40% chi phí nguyên liệu!',
    recommendedPet: {
      main: 'Legendary Sheep Pet (Level 1 → 100 rồi bán AH gỡ vốn!)',
      budget: 'Epic Sheep Pet hoặc Alchemy Pet rẻ để kéo cấp bán lại',
      petItem: 'Exp Share trên 2 Pet phụ (mỗi con nhận 25% XP không bị hao hụt Pet chính)',
    },
    equipmentAndEnchants: {
      weaponOrTool: 'Auto-Brewer (3–6 giàn hopper/brewing stand trên Private Island)',
      armor: 'Không yêu cầu',
      equipment: 'Không yêu cầu',
      enchantsReforge: 'Enchanted Sugar Cane (hoặc Enchanted Fermented Spider Eye) + Enchanted Glowstone Dust (bán NPC gỡ vốn)',
    },
    maxWisdomStack: ['Mayor Derpy (+50% Skill XP)', 'Spider Slayer Lv.8 (+10 Wisdom)', 'Booster Cookie (+25)', 'God Potion'],
    stageRoadmap: [
      {
        range: 'Lv 0–20',
        method: 'Không vội — để dành tiền cho MP & Armor',
        note: 'Tích dần Sugar Cane từ Garden hoặc đặt buy order Bazaar khi giá thấp.',
        location: 'Bazaar / The Garden',
        gear: 'Không cần',
        xpRate: 'Chưa ưu tiên',
      },
      {
        range: 'Lv 20–50',
        method: 'Auto-Brewer 3–6 giàn trong kỳ Derpy',
        note: 'Gắn 1 Sheep chính + 2 Sheep dùng Exp Share. Bơm Enchanted Glowstone Dust để tăng giá bán NPC.',
        location: 'Private Island (Auto-Brewer)',
        gear: 'Auto-Brewer + Enchanted Sugar Cane + 3× Sheep Pet',
        xpRate: '12M – 25M+ XP/h',
      },
      {
        range: 'Lv 50',
        method: 'Hoàn tất & thu hồi vốn',
        note: 'Bán Potion cho NPC (Trade menu) + bán dàn Sheep/Parrot Lv.100 trên AH.',
        location: 'Auction House / NPC Trade',
        gear: '3× Pet Lv.100',
        xpRate: 'Xong trong 25–40 phút',
      },
    ],
    proTips: [
      'Canh lúc Mayor Derpy tại vị và mở Spider 8 để giảm tới 35–40% tổng chi phí lên Alchemy 50.',
      'Luôn đặt 1 Pet trong slot chính + 2 Pet khác gắn Exp Share khi pha Potion để cày cấp Pet bán lại trên AH.',
      'So sánh giá Enchanted Sugar Cane vs Enchanted Fermented Spider Eye trước khi mua — chọn loại XP/coin rẻ hơn.',
    ],
    commonMistakes: [
      'Đốt hàng chục triệu coins pha Alchemy lúc không có Mayor Derpy và chưa có Spider Slayer 8.',
      'Quên đeo Pet (hoặc quên 2 Pet Exp Share) khi nhặt Potion khỏi Brewing Stand.',
    ],
    whereToGet: [
      { item: 'Sheep Pet & Nguyên liệu', how: 'Sheep craft từ Mutton VII (512× Enchanted Mutton + Egg); Enchanted Sugar Cane mua trên Bazaar (/bz).', wikiTitle: 'Sheep Pet' },
      { item: 'Exp Share', how: 'Craft từ Exp Share Core (rơi hiếm từ Redstone Pigman ở Deep Caverns) hoặc mua trực tiếp trên AH.', wikiTitle: 'Exp Share' },
    ],
    wikiTitle: 'Alchemy',
  },
  {
    key: 'taming',
    name: 'Taming',
    maxLevel: 60,
    iconName: 'Kat',
    category: 'Tiện ích & Phụ trợ',
    difficulty: 'Rất dễ',
    statReward: '+1 Pet Luck mỗi cấp',
    xpPerHour: 'Tự động song song (rất nhanh khi cày Enchanting & Alchemy)',
    earlyMethod: 'Tự động lên khi bạn đeo Pet và cày các Skill khác (đặc biệt Enchanting & Farming).',
    midLateMethod: 'Đạt Taming 50 rồi nộp các Pet hiếm cho George (Hub Pet Care: 22, 74, -59) để mở giới hạn cấp 51–60.',
    bestGear: 'Luôn bật Exp Share trên Pet phụ để không lãng phí XP.',
    wisdomSources: 'Taming XP tỷ lệ thuận với XP Pet nhận được — dùng đúng Pet khớp loại Skill đang cày (+50% Pet XP boost).',
    mayorSynergy: 'Mayor Derpy (+50% Skill XP) & Diana (tăng tốc Pet XP / sự kiện Mythological).',
    recommendedPet: {
      main: 'Bất kỳ Pet nào khớp Skill đang cày (Guardian cho Enchanting, Sheep cho Alchemy)',
      budget: 'Pet rẻ mua từ AH gắn Exp Share để kéo song song',
      petItem: 'All Skills Exp Boost hoặc +50% [Skill] Exp Boost từ Zog',
    },
    equipmentAndEnchants: {
      weaponOrTool: 'Không yêu cầu',
      armor: 'Không yêu cầu',
      equipment: 'Không yêu cầu',
      enchantsReforge: 'Mở slot Pet phụ bằng Exp Share & luôn gắn Pet đúng loại Skill',
    },
    maxWisdomStack: ['Pet Item +50% [Skill] Exp Boost (Zog)', 'Booster Cookie', 'Exp Share trên 2 Pet phụ', 'Mở Cap 51–60 tại George'],
    stageRoadmap: [
      {
        range: 'Lv 0–25',
        method: 'Đeo Pet mọi lúc khi làm Quest & Mining',
        note: 'Không bao giờ để trống slot Pet — mọi Skill XP đều sinh Taming XP.',
        location: 'Mọi đảo',
        gear: 'Bất kỳ Pet nào (Wolf / Silverfish / Rabbit)',
        xpRate: 'Tự động',
      },
      {
        range: 'Lv 25–50',
        method: 'Experimentation Table (Guardian) + Alchemy (Sheep)',
        note: 'Lên Taming 50 tự nhiên gần như không tốn công sức riêng.',
        location: 'Private Island',
        gear: 'Guardian Pet / Sheep Pet + Exp Boost',
        xpRate: '2M – 6M+ XP/h (song song)',
      },
      {
        range: 'Lv 50–60',
        method: 'Nộp 10 Pet chỉ định cho George (Hub)',
        note: 'Mỗi Pet nộp cho George mở thêm +1 giới hạn cấp tối đa (tới Lv.60).',
        location: 'Hub Pet Care (George)',
        coords: '22, 74, -59',
        gear: 'Danh sách 10 Pet (Rift Ferret, Kuudra, Jellyfish, Slug...)',
        xpRate: 'Theo tiến độ mở cap',
      },
    ],
    proTips: [
      'Chơi Experimentation Table với Guardian Pet và pha Alchemy với Sheep Pet là 2 cách kéo Taming lên Lv.50 nhanh nhất.',
      'Gắn Item "All Skills Exp Boost" hoặc "+50% [Skill] Exp Boost" từ Zog cho Pet đang cày.',
    ],
    commonMistakes: [
      'Quên đeo Pet khi làm nhiệm vụ hoặc nhận XP từ Experimentation Table.',
      'Để Pet đã Lv.100 (không đổi sang Pet khác) khi mục tiêu là cày Taming nhanh (dù XP vẫn tính, nhưng phí cơ hội tăng giá trị Pet khác).',
    ],
    whereToGet: [
      { item: 'Pet Exp Boost Items', how: 'Mua trực tiếp từ Zog tại Hub Pet Care (10, 69, -71) hoặc tìm trên AH.', wikiTitle: 'Zog' },
      { item: 'Mở khóa Taming 51–60', how: 'Nộp Pet hiếm cho George tại Hub Pet Care (22, 74, -59).', wikiTitle: 'George' },
    ],
    wikiTitle: 'Taming',
  },
  {
    key: 'carpentry',
    name: 'Carpentry',
    maxLevel: 50,
    iconName: 'Super Compactor 3000',
    category: 'Phép & Chế tạo',
    difficulty: 'Rất dễ',
    statReward: '+1 Health mỗi cấp',
    xpPerHour: '5M – 20M+ XP/h (Craft-Flip Bazaar)',
    earlyMethod: 'Nói chuyện Carpenter ở Hub (-137, 74, -41) nộp 64 Wool để mở khóa Skill.',
    midLateMethod: 'Mua nguyên liệu cơ bản trên Bazaar rồi craft thành Enchanted Diamond Block / Enchanted Gemstone / Enchanted Hay Bale.',
    bestGear: 'Personal Compactor tự nén nguyên liệu cũng cộng Carpentry XP.',
    wisdomSources: 'Booster Cookie (+25 Wisdom), Mayor Derpy (+50% XP).',
    mayorSynergy: 'Mayor Derpy (+50% Skill XP) — giảm 33% số lượng nguyên liệu cần craft để max Lv.50.',
    recommendedPet: {
      main: 'Không yêu cầu Pet (Carpentry không có Pet Wisdom riêng)',
      budget: 'Không cần',
      petItem: 'Không cần',
    },
    equipmentAndEnchants: {
      weaponOrTool: 'Personal Compactor 4000–7000 (tự nén khi farm/mining)',
      armor: 'Không yêu cầu',
      equipment: 'Không yêu cầu',
      enchantsReforge: 'Dùng lệnh /craft (cần Booster Cookie hoặc rank) để craft nhanh từ Bazaar',
    },
    maxWisdomStack: ['Booster Cookie (+25)', 'Mayor Derpy (+50% XP)', 'Chế độ Craft-Flip trong AI Dự Đoán Flip'],
    stageRoadmap: [
      {
        range: 'Lv 0–15',
        method: 'Nộp 64 Wool mở khóa & nén đồ từ Minion',
        note: 'Mua 64 Wool ở Wool Weaver rồi nộp Carpenter. Gắn Personal Compactor 4000 khi đào/farm.',
        location: 'Hub Carpenter',
        coords: '-137, 74, -41',
        gear: '64 Wool + Personal Compactor',
        xpRate: '5 phút xong',
      },
      {
        range: 'Lv 15–50',
        method: 'Craft-Flip trên Bazaar (lãi/hòa vốn!)',
        note: 'Kiểm tra tab Kinh Tế → AI Dự Đoán Flip → Craft-Flip BZ để tìm món craft lên hòa vốn hoặc lời nhẹ.',
        location: 'Bazaar (Hub)',
        coords: '-32, 70, -78',
        gear: 'Vốn Bazaar 5M–30M (xoay vòng liên tục)',
        xpRate: '8M – 20M+ XP/h',
      },
      {
        range: 'Mẹo Derpy',
        method: 'Dồn craft Enchanted Block trong kỳ Derpy',
        note: 'Enchanted Diamond Block, Flawless Gemstone hoặc Enchanted Hay Bale đều cho lượng XP khổng lồ.',
        location: 'Bazaar',
        gear: 'Booster Cookie + /craft',
        xpRate: 'Max Lv.50 trong < 1 giờ',
      },
    ],
    proTips: [
      'Kiểm tra mục AI Dự Đoán Flip → Craft-Flip BZ: nhiều món craft từ Bazaar lên Enchanted Block bán lại hòa vốn hoặc lời nhẹ, giúp lên Carpentry 50 gần như 0 đồng.',
      'Đừng bỏ qua Carpentry 50 vì mỗi cấp vẫn cho +1 Health và +SkyBlock XP dễ.',
    ],
    commonMistakes: [
      'Bỏ quên nộp 64 Wool cho Carpenter nên không tích được Carpentry XP từ sớm.',
      'Craft bừa đồ bán lỗ thay vì chọn đúng công thức Craft-Flip hòa vốn/lãi.',
    ],
    whereToGet: [
      { item: 'Mở Carpentry & Len', how: 'Mua 64 Wool từ Wool Weaver (-17, 71, -57) rồi nộp cho Carpenter (-137, 74, -41).', wikiTitle: 'Carpenter' },
    ],
    wikiTitle: 'Carpentry',
  },
  {
    key: 'runecrafting',
    name: 'Runecrafting',
    maxLevel: 25,
    iconName: 'Recombobulator 3000',
    category: 'Tiện ích & Phụ trợ',
    difficulty: 'Rất dễ',
    statReward: 'Mở khóa ghép Rune trang trí vũ khí/giáp',
    xpPerHour: 'Thụ động (Non-Rank tối đa Lv.3)',
    earlyMethod: 'Tài khoản Free (Non-Rank) bị giới hạn tối đa ở Runecrafting Level 3.',
    midLateMethod: 'Đánh Runic Mobs & ghép Rune tại Dusk (gần Hub Blacksmith).',
    bestGear: 'Không ảnh hưởng sức mạnh chiến đấu — F2P không cần lo lắng giới hạn Lv 3.',
    wisdomSources: 'Tiêu diệt Runic Mobs trong Dungeon / Slayer và ghép Rune bậc cao.',
    mayorSynergy: 'Không ảnh hưởng (tự lên khi đánh Runic Mobs).',
    recommendedPet: {
      main: 'Không yêu cầu',
      budget: 'Không cần',
      petItem: 'Không cần',
    },
    equipmentAndEnchants: {
      weaponOrTool: 'Không yêu cầu',
      armor: 'Không yêu cầu',
      equipment: 'Không yêu cầu',
      enchantsReforge: 'Ghép 2 Rune giống nhau ở NPC Dusk (không cộng chỉ số chiến đấu)',
    },
    maxWisdomStack: ['Không cần stack (chỉ trang trí)', 'Cần Rank VIP+ để vượt Lv.3'],
    stageRoadmap: [
      {
        range: 'Lv 0–3',
        method: 'Mọi tài khoản đều mở được',
        note: 'Đủ gắn các Rune trang trí cơ bản lên vũ khí/giáp.',
        location: 'Hub Blacksmith (NPC Dusk)',
        coords: '11, 63, -126',
        gear: 'Bất kỳ Rune Lv.1–3',
        xpRate: 'Tự động',
      },
      {
        range: 'Lv 3–25',
        method: 'Chỉ tài khoản có Rank (VIP+)',
        note: 'Ghép Rune bậc cao tại NPC Dusk hoặc giết Runic Mobs.',
        location: 'Hub Blacksmith (NPC Dusk)',
        coords: '11, 63, -126',
        gear: 'Rank VIP+',
        xpRate: 'Thụ động',
      },
      {
        range: 'Khuyến nghị',
        method: 'Bỏ qua khi đang thiếu sức mạnh',
        note: 'Không cộng bất kỳ chỉ số chiến đấu hay SkyBlock XP nào đáng kể.',
        location: 'Không ưu tiên',
        gear: 'Không cần',
        xpRate: '—',
      },
    ],
    proTips: [
      'Nếu bạn dùng tài khoản Free (Non-Rank), đừng tốn tiền mua Rune đắt tiền vì không thể ghép quá Lv.3.',
    ],
    commonMistakes: [
      'Mua Rune bậc cao trên AH trong khi chưa đủ cấp Runecrafting hoặc không có Rank VIP+.',
    ],
    whereToGet: [
      { item: 'Ghép Rune', how: 'Gặp NPC Dusk cạnh Hub Blacksmith (11, 63, -126) để ghép hoặc gắn Rune.', wikiTitle: 'Dusk' },
    ],
    wikiTitle: 'Runecrafting',
  },
  {
    key: 'social',
    name: 'Social',
    maxLevel: 25,
    iconName: 'Private Island',
    category: 'Tiện ích & Phụ trợ',
    difficulty: 'Rất dễ',
    statReward: 'Mở khóa đồ trang trí Private Island',
    xpPerHour: 'Thụ động khi có khách ghé đảo',
    earlyMethod: 'Tham quan đảo người chơi khác hoặc mời bạn bè thăm đảo của bạn.',
    midLateMethod: 'Treo AFK trên đảo người chơi khác hoặc mở đảo công khai.',
    bestGear: 'Chỉ mang tính trang trí, không tăng chỉ số chiến đấu.',
    wisdomSources: 'Có khách tham quan trên đảo hoặc đứng trên đảo người chơi khác (/visit).',
    mayorSynergy: 'Không ảnh hưởng.',
    recommendedPet: {
      main: 'Không yêu cầu',
      budget: 'Không cần',
      petItem: 'Không cần',
    },
    equipmentAndEnchants: {
      weaponOrTool: 'Không yêu cầu',
      armor: 'Không yêu cầu',
      equipment: 'Không yêu cầu',
      enchantsReforge: 'Dùng lệnh /visit hoặc mở quyền khách ghé Private Island',
    },
    maxWisdomStack: ['Không cần stack (chỉ trang trí)', 'Đứng ở đảo đông (/visit PortalHub)'],
    stageRoadmap: [
      {
        range: 'Lv 0–5',
        method: 'Ghé thăm đảo bạn bè bằng /visit',
        note: 'Tự lên khi bạn sử dụng PortalHub hoặc ghé đảo cộng đồng.',
        location: 'Private Island / PortalHub',
        gear: 'Không cần',
        xpRate: 'Tự động',
      },
      {
        range: 'Lv 5–25',
        method: 'Xây đảo đẹp / mở cổng khách tham quan',
        note: 'Hoàn toàn không ảnh hưởng sát thương hay hiệu suất cày tiền.',
        location: 'Private Island',
        gear: 'Đồ trang trí (Amelia)',
        xpRate: 'Thụ động',
      },
      {
        range: 'Khuyến nghị',
        method: 'Làm sau cùng',
        note: 'Ưu tiên Combat, Mining, Farming, MP và SkyBlock XP trước.',
        location: '—',
        gear: '—',
        xpRate: '—',
      },
    ],
    proTips: [
      'Chỉ mang tính trang trí và giải trí, không cần ưu tiên khi đang thiếu chỉ số chiến đấu.',
    ],
    commonMistakes: [
      'Dành nhiều thời gian cày Social sớm trong khi chưa max các Skill tăng stat & SB XP cốt lõi.',
    ],
    whereToGet: [
      { item: 'Đổi đồ trang trí', how: 'Nói chuyện với Amelia ở Hub (gần Balloon / Village) để xem phần thưởng Social.', wikiTitle: 'Amelia' },
    ],
    wikiTitle: 'Social',
  },
  {
    key: 'hunting',
    name: 'Hunting',
    maxLevel: 50,
    iconName: 'Galatea',
    category: 'Thu thập',
    difficulty: 'Trung bình',
    statReward: 'Tăng Tracking & mở khóa Attributes mới',
    xpPerHour: '400k – 1M+ XP/h (Hina’s Chapters & Galatea)',
    earlyMethod: 'Đạt Foraging 12 vào đảo Galatea, nói chuyện Hina & David để làm nhiệm vụ hướng dẫn săn Shards.',
    midLateMethod: 'Săn Attributes & Shards tại Moonglade Marsh và Torrhus Canyon kết hợp Fusion Machine.',
    bestGear: 'Dùng bộ Hunting gear, Hunting Traps & Shards phù hợp từng khu vực.',
    wisdomSources: 'Hoàn thành Hina’s Chapters (thưởng cục Foraging & Hunting XP + Shards), Booster Cookie.',
    mayorSynergy: 'Mayor Derpy (+50% toàn bộ Skill XP) — cộng hưởng mạnh khi hoàn thành chuỗi nhiệm vụ & bắt Shards.',
    recommendedPet: {
      main: 'Pet hỗ trợ tốc độ/săn bắt trên Galatea (tùy Shard đang săn)',
      budget: 'Bất kỳ Pet tăng Speed/Damage để di chuyển nhanh giữa các điểm spawn Shard',
      petItem: 'Không bắt buộc cố định (tùy giai đoạn)',
    },
    equipmentAndEnchants: {
      weaponOrTool: 'Hunting Net / Hunting Traps & dụng cụ nhận từ Hina & David',
      armor: 'Canopy Armor → bộ Hunting gear chuyên dụng',
      equipment: 'Trang bị mở khóa từ hệ thống Attributes & Fusion Machine',
      enchantsReforge: 'Tập trung chỉ số Tracking & Attribute Fusion phù hợp bãi săn',
    },
    maxWisdomStack: ['Booster Cookie (+25)', 'God Potion', 'Hina’s Chapters Milestones'],
    stageRoadmap: [
      {
        range: 'Lv 0–15',
        method: 'Nhận hướng dẫn từ Hina & David (Galatea)',
        note: 'Bắt Shards cơ bản bằng Hunting Trap, học cách dùng Fusion Machine để mở Attribute đầu tiên.',
        location: 'Galatea (Khu Hina & David)',
        coords: '0, 100, 0',
        gear: 'Hunting Trap + Dụng cụ cơ bản từ David',
        xpRate: '200k – 450k XP/h',
      },
      {
        range: 'Lv 15–35',
        method: 'Hoàn thành Hina’s Chapters ở Moonglade Marsh',
        note: 'Chuỗi Hina’s Chapters thưởng đồng thời cục Hunting XP, Foraging XP và HOTF XP rất lớn.',
        location: 'Moonglade Marsh (Galatea)',
        gear: 'Hunting gear + Trap nâng cấp + Shards khu Marsh',
        xpRate: '450k – 750k XP/h',
      },
      {
        range: 'Lv 35–50',
        method: 'Săn tại Torrhus Canyon + Fusion Machine',
        note: 'Săn Shard hiếm và ghép dư ở Fusion Machine để vừa max Hunting vừa tối đa hóa Attributes.',
        location: 'Torrhus Canyon (Galatea)',
        gear: 'Full Hunting Setup + Tracking cao + Fusion Machine',
        xpRate: '700k – 1M+ XP/h',
      },
    ],
    proTips: [
      'Ưu tiên hoàn thành chuỗi nhiệm vụ Hina’s Chapters trên Galatea ngay khi mới vào đảo để lấy cả Hunting XP lẫn Heart of the Forest XP.',
      'Dùng Fusion Machine ghép các Shard dư để mở khóa thêm Attributes tăng sức mạnh tổng thể cho toàn tài khoản.',
      'Kết hợp chặt Fig/Mangrove ngay trên cùng đảo Galatea để tối ưu đường di chuyển giữa 2 Skill mới.',
    ],
    commonMistakes: [
      'Bỏ qua Hina’s Chapters và chỉ bắt Shard lẻ khiến tiến độ Hunting & HOTF chậm hơn nhiều.',
      'Quên dùng Fusion Machine để tận dụng các Shard trùng lặp.',
    ],
    whereToGet: [
      { item: 'Hina & David (Galatea)', how: 'Vào đảo Galatea (/warp galatea sau cổng Jungle Island, cần Foraging 12) gặp Hina & David để nhận dụng cụ săn.', wikiTitle: 'Hina' },
      { item: 'Đảo Galatea', how: 'Khu vực chính để cày cả Foraging & Hunting.', wikiTitle: 'Galatea' },
    ],
    wikiTitle: 'Hunting',
  },
];

export const STAT_GUIDES: StatGuide[] = [
  {
    name: 'Health (HP) & Defense',
    meaning: 'Quyết định độ trâu bò (Effective HP) để không bị boss Dungeon/Slayer one-shot.',
    howToIncrease: [
      'Tăng SkyBlock Level (mỗi level cho +5 Health vĩnh viễn).',
      'Thu thập Fairy Souls (đổi ở Tia tại Hub Wilderness) & nâng Farming/Fishing/Mining.',
      'Mặc giáp đúng giai đoạn (Ender → Dragon → Shadow Assassin → Necron) + enchant Growth V, Protection V.',
    ],
  },
  {
    name: 'Strength & Crit Damage',
    meaning: 'Hai chỉ số nhân sát thương chính. Nên giữ tỷ lệ Strength ≈ Crit Damage (1:1) để sát thương cao nhất.',
    howToIncrease: [
      'Tăng Magical Power (gom Talisman rẻ) rồi chọn Power Stone Silky / Bloody / Hurtful ở Maxwell.',
      'Nâng cấp Foraging Skill & dùng Reforge Ancient (giáp) / Fabled hoặc Withered (kiếm).',
    ],
  },
  {
    name: 'Crit Chance & Attack Speed',
    meaning: 'Crit Chance cần đạt 100% để đòn nào cũng chí mạng; Attack Speed giúp đánh/bắn nhanh gấp đôi.',
    howToIncrease: [
      'Dùng God Potion (+Crit Chance) + Reforge Pure/Ancient trên giáp.',
      'Dùng Power Stone Itchy hoặc Tuning Points vào Attack Speed (mục tiêu 82–100% cho Shortbow).',
    ],
  },
  {
    name: 'Intelligence (Mana)',
    meaning: 'Tăng lượng Mana dùng AOTE/Hyperion và tăng sát thương phép (Ability Damage).',
    howToIncrease: [
      'Lên Enchanting 60 & Alchemy 50 hàng ngày.',
      'Dùng Power Stone Sighted (rất rẻ) và Reforge Necrotic / Loving cho giáp Mage.',
    ],
  },
  {
    name: 'Magic Find & Fortune',
    meaning: 'Magic Find tăng tỷ lệ rơi đồ hiếm (Summoning Eye, Handle, Core); Fortune tăng sản lượng đào/farm.',
    howToIncrease: [
      'Ăn Booster Cookie (+15 MF) + uống God Potion (+MF).',
      'Lấy Grandma Wolf Pet miễn phí ở Spider’s Den & nâng Bestiary / Pet Score.',
      'Mining/Farming Fortune: nâng HOTM / Garden Upgrades và dùng Pet chuyên dụng.',
    ],
  },
];
