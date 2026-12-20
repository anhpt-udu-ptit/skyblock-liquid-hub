export interface SkillObtainSource {
  item: string;
  how: string;
  wikiTitle: string;
}

export interface SkillStageStep {
  range: string;
  method: string;
  note: string;
}

export interface SkillGuide {
  key: string;
  name: string;
  maxLevel: number;
  statReward: string;
  xpPerHour: string;
  earlyMethod: string;
  midLateMethod: string;
  bestGear: string;
  wisdomSources: string;
  maxWisdomStack: string[];
  stageRoadmap: SkillStageStep[];
  proTips: string[];
  whereToGet: SkillObtainSource[];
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
    statReward: '+0.5% Crit Chance & +4% sát thương mob mỗi cấp',
    xpPerHour: '800k – 2.5M+ XP/h (F6 Rose Run / Ghost / Bestiary)',
    earlyMethod: 'Đánh Crypt Ghoul ở Hub (-152, 65, -90) hoặc Enderman ở The End để lên Combat 12–18.',
    midLateMethod: 'Chạy Catacombs F6 (Rose Run / Terracotta), farm Ghost (Dwarven Mines), Bestiary Milestones và cày Rev/Eman Slayer.',
    bestGear: 'Wolf Pet (tăng +30% Combat Wisdom) + God Potion + Booster Cookie.',
    wisdomSources: 'Wolf Pet, Enchant Champion (vũ khí), Veteran Attribute, Slayer/Dungeon Buffs.',
    maxWisdomStack: ['Booster Cookie (+25)', 'God Potion (+20%)', 'Wolf Pet (+30)', 'Champion X (+10)', 'Veteran Equipment'],
    stageRoadmap: [
      { range: 'Lv 0–15', method: 'Crypt Ghoul (Hub) & Ice Walker (Dwarven Mines)', note: 'Dùng Undead Sword → Void Sword + Glacite Armor.' },
      { range: 'Lv 15–35', method: 'Enderman / Bruiser (The End) + Bestiary Milestones', note: 'Mở Combat 24 vào Crimson Isle & cày Bestiary lấy cục XP lớn.' },
      { range: 'Lv 35–60', method: 'F6 Terracotta Rose Run / Ghost / Revenant T5', note: 'Kết hợp Soul Whip + Wolf Pet + Champion X.' },
    ],
    proTips: [
      'Cày Bestiary Milestones cho các mob dễ (Crypt Ghoul, Enderman, Spider) để nhận hàng triệu Combat XP miễn phí.',
      'Chạy F6 Solo (hoặc Party) tới giai đoạn Terracotta rồi thoát (Rose Run) hoặc dùng Soul Whip farm Ghost ở Dwarven Mines.',
    ],
    whereToGet: [
      { item: 'Wolf Pet', how: 'Craft từ Spruce Wood VIII (Super Enchanted Egg + 8× Enchanted Spruce Wood) hoặc mua AH.', wikiTitle: 'Wolf Pet' },
      { item: 'Enchant Champion', how: 'Mua tại Elizabeth Bits Shop (Hub 2, 72, -104 • 4,000 Bits) hoặc AH.', wikiTitle: 'Champion Enchantment' },
    ],
  },
  {
    key: 'mining',
    name: 'Mining',
    maxLevel: 60,
    statReward: '+1–2 Defense mỗi cấp',
    xpPerHour: '900k – 3M+ XP/h (Glacite Tunnels / Mithril Comm)',
    earlyMethod: 'Đào ở Deep Caverns và làm 4 Daily Commissions tại Dwarven Mines.',
    midLateMethod: 'Làm Commissions trong Crystal Hollows hoặc Glacite Tunnels (nhanh nhất hiện tại) kết hợp đào Mithril/Gemstone.',
    bestGear: 'Glacite/Sorrow/Divan Armor + Silverfish Pet + Mithril/Titanium Drill.',
    wisdomSources: 'Legendary Silverfish Pet (+30 Mining Wisdom), Enchant Compact, Mayor Cole (Mining Fiesta).',
    maxWisdomStack: ['Booster Cookie (+25)', 'God Potion', 'Legendary Silverfish Pet (+30)', 'Compact X (+10)', 'Mayor Cole Fiesta'],
    stageRoadmap: [
      { range: 'Lv 0–15', method: 'Deep Caverns & 4 Daily Commissions đầu tiên', note: 'Mua Bandaged / Fractured Mithril Pickaxe ở Bubu.' },
      { range: 'Lv 15–35', method: 'Dwarven Mines & Crystal Hollows Commissions', note: 'Lên HOTM 6–7 kèm Sorrow Armor / Mithril Drill.' },
      { range: 'Lv 35–60', method: 'Glacite Tunnels Commissions & Tungsten/Umber', note: 'Tốc độ Mining XP/giờ cao nhất toàn game hiện tại.' },
    ],
    proTips: [
      'Làm Commissions ở Glacite Tunnels với Silverfish Pet cho lượng Mining XP/giờ cao nhất.',
      'Đặt Snow Minion hoặc Ice Minion nếu muốn nhận thêm Mining XP thụ động mỗi lần thu hoạch.',
    ],
    whereToGet: [
      { item: 'Silverfish Pet', how: 'Craft từ Cobblestone VI (Enchanted Egg + 64× Enchanted Cobblestone) hoặc mua AH.', wikiTitle: 'Silverfish Pet' },
      { item: 'Mithril Drill / Pickaxe', how: 'Mua Bandaged Pickaxe ở Bubu (-10, 201, -103) hoặc đúc Drill tại The Forge (-2, 148, -68).', wikiTitle: 'Mithril Drill SX-R226' },
    ],
  },
  {
    key: 'farming',
    name: 'Farming',
    maxLevel: 60,
    statReward: '+2–5 Health & +4 Farming Fortune mỗi cấp',
    xpPerHour: '600k – 1.4M+ XP/h (Mushroom Superfarm)',
    earlyMethod: 'Farm Wheat ở Hub/Barn lên Farming 5, mở The Garden dọn Plot đầu tiên.',
    midLateMethod: 'Farm Mushroom (cho nhiều Farming XP/giờ nhất) hoặc Melon/Pumpkin trên Garden + làm Visitors.',
    bestGear: 'Rabbit Pet (XP) / Elephant & Mooshroom Cow (Tiền) + Melon/Fermento Armor.',
    wisdomSources: 'Rabbit Pet (+30 Farming Wisdom), Enchant Cultivating, Visitors & Garden Milestones.',
    maxWisdomStack: ['Booster Cookie (+25)', 'God Potion', 'Legendary Rabbit Pet (+30)', 'Cultivating X (+10)', 'Rancher’s Boots (chuẩn tốc độ)'],
    stageRoadmap: [
      { range: 'Lv 0–15', method: 'Wheat Hub → Mở The Garden (Lv.5)', note: 'Nhận Sam’s Scythe và dọn plot xây hàng Mushroom.' },
      { range: 'Lv 15–40', method: 'Mushroom Superfarm + Visitors', note: 'Dùng Fungi Cutter + Rabbit Pet; nâng Melon → Cropie → Squash Armor.' },
      { range: 'Lv 40–60', method: 'Mushroom (Max XP) hoặc Melon/Nether Wart (Tiền)', note: 'Chuyển Fermento Armor + Mooshroom Cow Pet khi cần farm coins.' },
    ],
    proTips: [
      'Nếu mục tiêu là lên Farming Lv.50–60 nhanh nhất, hãy farm Mushroom bằng Fungi Cutter + Rabbit Pet trên Garden.',
      'Hoàn thành Crop Milestones và phục vụ Visitors để nhận thêm cục Farming XP lớn + Copper.',
    ],
    whereToGet: [
      { item: 'Rabbit Pet', how: 'Craft từ Raw Rabbit II (8× Enchanted Raw Rabbit + Egg) hoặc mua rẻ trên AH.', wikiTitle: 'Rabbit Pet' },
      { item: 'Elephant Pet / Tools', how: 'Mua Elephant Pet ở Oringo (Traveling Zoo, Hub -34, 69, 6); đổi Blueprint ở SkyMart (Garden 0, 72, 0).', wikiTitle: 'Elephant Pet' },
    ],
  },
  {
    key: 'foraging',
    name: 'Foraging',
    maxLevel: 54,
    statReward: '+1–2 Strength mỗi cấp',
    xpPerHour: '400k – 1.2M+ XP/h (Galatea Fig & Mangrove)',
    earlyMethod: 'Chặt Dark Oak hoặc Jungle Wood ở The Park bằng Jungle Axe.',
    midLateMethod: 'Đạt Foraging 12 sang đảo Galatea chặt Fig Log (+15 XP) và Mangrove Log (+20 XP) cùng Hina’s Chapters.',
    bestGear: 'Ocelot Pet (Wisdom) / Monkey Pet + Canopy/Young Dragon Armor + Treecapitator / Fig Axe.',
    wisdomSources: 'Ocelot Pet (+30 Foraging Wisdom), Foraging Wisdom Boosters (Bazaar ~20k gắn vào Equipment), Timber stat.',
    maxWisdomStack: ['Booster Cookie (+25)', 'God Potion', 'Legendary Ocelot Pet (+30)', 'Foraging Wisdom Boosters (Equipment)', 'Hina’s Chapters Bonus'],
    stageRoadmap: [
      { range: 'Lv 0–12', method: 'Dark Oak tại The Park', note: 'Dùng Jungle Axe + Young Dragon Armor để chạy nhanh.' },
      { range: 'Lv 12–30', method: 'Đảo Galatea — Fig Log + Hina’s Chapters', note: 'Hoàn thành nhiệm vụ Hina lấy cục XP & mở Heart of the Forest.' },
      { range: 'Lv 30–54', method: 'Mangrove Log trên Galatea', note: 'Gắn Foraging Wisdom Boosters + nâng tối đa chỉ số Timber.' },
    ],
    proTips: [
      'Trên đảo Galatea, chặt Fig & Mangrove cho XP cao gấp 2.5–3 lần gỗ thường ở The Park.',
      'Mua Foraging Wisdom Boosters trên Bazaar gắn lên toàn bộ Equipment và nâng chỉ số Timber để hạ cả cây chỉ trong 1 nhát.',
    ],
    whereToGet: [
      { item: 'Ocelot / Monkey Pet', how: 'Ocelot craft từ Jungle Wood IX; Monkey mua từ Oringo (Traveling Zoo, Hub -34, 69, 6) hoặc AH.', wikiTitle: 'Ocelot Pet' },
      { item: 'Treecapitator & Boosters', how: 'Craft từ Obsidian VIII (32× Enchanted Obsidian + Jungle Axe); Wisdom Boosters mua Bazaar (/bz).', wikiTitle: 'Treecapitator' },
    ],
  },
  {
    key: 'fishing',
    name: 'Fishing',
    maxLevel: 50,
    statReward: '+2–5 Health mỗi cấp',
    xpPerHour: '300k – 1.8M+ XP/h (Lava Fishing & Marina)',
    earlyMethod: 'Câu ở Backwater Bayou (vòng Hotspot + NPC Roddy) hoặc Spider’s Den khi trời mưa; đặt Clay/Fishing Minion.',
    midLateMethod: 'Đẩy 100% Sea Creature Chance trước, sau đó chạm cap Fishing Speed (300 nước / 350 Lava). Cày Lava Fishing ở Crimson Isle (Fishing 27+) và sự kiện Fishing Festival (Mayor Marina: +15 SCC, +50 Wisdom).',
    bestGear: 'Rod of the Sea / Hellfire Rod (Hotspot Hook & Sinker) + Shark Scale / Magma Lord (Submerged, Bobbin’ Time) + Finwave (Snowy) + Flying Fish / Ammonite / Dolphin.',
    wisdomSources: 'Squid Pet (+30 Fishing Wisdom), Enchant Expertise (tới +20 Wisdom), Mayor Marina (+50 Wisdom), Chumcap Bucket.',
    maxWisdomStack: ['Booster Cookie (+25)', 'God Potion', 'Legendary Squid Pet (Autopet khi đánh mob)', 'Expertise X (+20)', 'Mayor Marina (+50)'],
    stageRoadmap: [
      { range: 'Lv 0–18', method: 'Backwater Bayou Hotspot + Clay/Fishing Minion', note: 'Gắn Hook/Sinker tại NPC Roddy để tăng mạnh tốc độ.' },
      { range: 'Lv 18–27', method: 'Spider’s Den (Mưa) & Marina Fishing Festival', note: 'Dùng Rod of the Sea + Shark Scale Armor + Ammonite/Dolphin.' },
      { range: 'Lv 27–50', method: 'Lava Fishing tại Crimson Isle (Hotspot)', note: 'Chạm 100% SCC & 350 Fishing Speed + Autopet đổi Squid Pet.' },
    ],
    proTips: [
      'Thứ tự tối ưu: chạm 100% SCC trước → đẩy Fishing Speed sát cap (300 nước / 350 Lava) → dồn phần dư vào Double Hook Chance & Fishing Wisdom.',
      'Tại Backwater Bayou, ném phao trúng vòng Hotspot, gắn Hotspot Hook + Hotspot Sinker ở NPC Roddy và dùng Hotspot Bait.',
      'Khi có Mayor Marina (+15 SCC miễn phí), đổi từ Spiked Bait sang Shark Bait / Fish Bait và dùng Flying Fish hoặc Dolphin (lobby đông) để tránh thừa SCC.',
      'Dùng Autopet Rules: On Cast Rod → Flying Fish/Ammonite/Dolphin; On Enter Combat → Squid (+30% Wisdom) hoặc Megalodon.',
    ],
    whereToGet: [
      { item: 'Squid / Ammonite / Flying Fish / Dolphin', how: 'Squid câu rơi thường; Ammonite rèn ở The Forge (Helix Fossil); Flying Fish rơi từ Emperor / mua AH; Dolphin nhận từ mốc Sea Creature milestone (250→10,000) hoặc AH.', wikiTitle: 'Ammonite Pet' },
      { item: 'Rod Parts (Backwater Bayou)', how: 'Gặp NPC Roddy tại Backwater Bayou để gắn Hook, Line, Sinker (ưu tiên Hotspot Hook/Sinker hoặc Speedy/Titan Line).', wikiTitle: 'Backwater Bayou' },
      { item: 'Enchant Expertise & Flash', how: 'Expertise mua tại Elizabeth Bits Shop (Hub 2, 72, -104 • 4,000 Bits) hoặc AH; Flash mua từ Bazaar/AH.', wikiTitle: 'Expertise Enchantment' },
    ],
  },
  {
    key: 'enchanting',
    name: 'Enchanting',
    maxLevel: 60,
    statReward: '+1–2 Intelligence & +0.5% Ability Damage mỗi cấp',
    xpPerHour: '2M – 5M+ XP/ngày (chỉ tốn 2 phút)',
    earlyMethod: 'Đặt Experimentation Table trên Private Island (chỉ cần 1–2 phút mỗi ngày).',
    midLateMethod: 'Chơi đủ 3 lượt Experimentation Table mỗi ngày (dùng Bits/Exp reset lượt), lấy sách T6/T7 bán kiếm lời.',
    bestGear: 'Epic/Legendary Guardian Pet (tăng mạnh Enchanting Wisdom) + Booster Cookie.',
    wisdomSources: 'Guardian Pet (+30% Enchanting XP boost), Booster Cookie, God Potion.',
    maxWisdomStack: ['Booster Cookie (+25)', 'God Potion', 'Epic/Legendary Guardian Pet', 'Mayor Derpy (+50% XP)'],
    stageRoadmap: [
      { range: 'Lv 0–10', method: 'Enchant đồ thường trên Enchanting Table', note: 'Mở khóa công thức craft Experimentation Table ở Lv.10.' },
      { range: 'Lv 10–35', method: '1 lượt Experimentation Table/ngày', note: 'Chơi Chronomatron & Ultrasequencer lấy thêm lượt lật.' },
      { range: 'Lv 35–60', method: 'Reset tối đa 3 lượt/ngày với Guardian Pet', note: 'Rớt sách T6/T7 gỡ lại chi phí Titanic/Grand EXP Bottle.' },
    ],
    proTips: [
      'Luôn đeo Guardian Pet trước khi bấm vào Experimentation Table — có thể tăng thêm hàng trăm nghìn XP mỗi lượt.',
      'Chơi Chronomatron & Ultrasequencer trước để lấy thêm lượt lật ở Superpairs, tối đa hóa XP và cơ hội trúng sách T6/T7.',
    ],
    whereToGet: [
      { item: 'Guardian Pet', how: 'Rơi từ Sea Guardian / câu cá khi trời mưa hoặc mua Epic/Legendary trên AH (rất rẻ).', wikiTitle: 'Guardian Pet' },
      { item: 'Experimentation Table', how: 'Craft từ 1× Enchanting Table + 8× Experience Bottle (cần Enchanting X).', wikiTitle: 'Experimentation Table' },
    ],
  },
  {
    key: 'alchemy',
    name: 'Alchemy',
    maxLevel: 50,
    statReward: '+1–2 Intelligence mỗi cấp',
    xpPerHour: '8M – 25M+ XP/h (lên Max trong 25 phút)',
    earlyMethod: 'Không cần cày sớm — đợi khi có tiền hoặc Mayor Derpy (+50% XP).',
    midLateMethod: 'Pha Speed/Weakness Potion bằng Enchanted Sugar Cane hoặc Enchanted Fermented Spider Eye + Glowstone.',
    bestGear: 'Gắn 3 con Sheep/Parrot Pet vào để cày cấp Pet lên Lv.100 rồi bán lại gỡ vốn!',
    wisdomSources: 'Mayor Derpy (+50% Skill XP), Spider Slayer Lv.8 (+10% Alchemy Wisdom), Booster Cookie.',
    maxWisdomStack: ['Mayor Derpy (+50% Skill XP)', 'Spider Slayer Lv.8 (+10 Wisdom)', 'Booster Cookie (+25)', 'God Potion'],
    stageRoadmap: [
      { range: 'Lv 0–20', method: 'Không vội — để dành tiền cho MP & Armor', note: 'Tích dần Sugar Cane từ Garden hoặc đặt order BZ khi rẻ.' },
      { range: 'Lv 20–50', method: 'Auto-Brewer 3–6 giàn trong kỳ Derpy', note: 'Gắn 1 Sheep chính + 2 Sheep dùng Exp Share bán Lv.100 gỡ vốn.' },
      { range: 'Lv 50', method: 'Hoàn tất!', note: 'Bán Potion cho NPC (lấy lại một ít coins) & bán Sheep Pet.' },
    ],
    proTips: [
      'Canh lúc Mayor Derpy tại vị và mở Spider 8 để giảm tới 35–40% tổng chi phí lên Alchemy 50.',
      'Luôn đặt 1 Pet trong slot chính + 2 Pet khác gắn Exp Share khi pha Potion để cày cấp Pet bán lại trên AH.',
    ],
    whereToGet: [
      { item: 'Sheep Pet & Nguyên liệu', how: 'Sheep craft từ Mutton VII (512× Enchanted Mutton + Egg); Enchanted Sugar Cane mua trên Bazaar (/bz).', wikiTitle: 'Sheep Pet' },
      { item: 'Exp Share', how: 'Craft từ Exp Share Core (rơi hiếm từ Redstone Pigman ở Deep Caverns) hoặc mua trực tiếp trên AH.', wikiTitle: 'Exp Share' },
    ],
  },
  {
    key: 'taming',
    name: 'Taming',
    maxLevel: 60,
    statReward: '+1 Pet Luck mỗi cấp',
    xpPerHour: 'Tự động song song (rất nhanh khi cày Enchanting & Alchemy)',
    earlyMethod: 'Tự động lên khi bạn đeo Pet và cày các Skill khác (đặc biệt Enchanting & Farming).',
    midLateMethod: 'Đạt Taming 50 rồi nộp các Pet hiếm cho George (Hub Pet Care: 22, 74, -59) để mở giới hạn cấp 51–60.',
    bestGear: 'Luôn bật Exp Share trên Pet phụ để không lãng phí XP.',
    wisdomSources: 'Taming XP tỷ lệ thuận với XP Pet nhận được — dùng đúng Pet khớp loại Skill đang cày (+50% Pet XP boost).',
    maxWisdomStack: ['Pet Item +50% [Skill] Exp Boost (Zog)', 'Booster Cookie', 'Exp Share trên 2 Pet phụ', 'Mở Cap 51–60 tại George'],
    stageRoadmap: [
      { range: 'Lv 0–25', method: 'Đeo Pet mọi lúc khi làm Quest & Mining', note: 'Không bao giờ để trống slot Pet.' },
      { range: 'Lv 25–50', method: 'Experimentation Table (Guardian) + Alchemy (Sheep)', note: 'Lên Taming 50 tự nhiên gần như không tốn công sức.' },
      { range: 'Lv 50–60', method: 'Nộp 10 Pet chỉ định cho George (Hub)', note: 'Mỗi Pet mở thêm +1 giới hạn cấp tối đa (tới Lv.60).' },
    ],
    proTips: [
      'Chơi Experimentation Table với Guardian Pet và pha Alchemy với Sheep Pet là 2 cách kéo Taming lên Lv.50 nhanh nhất.',
      'Gắn Item "All Skills Exp Boost" hoặc "+50% [Skill] Exp Boost" từ Zog cho Pet đang cày.',
    ],
    whereToGet: [
      { item: 'Pet Exp Boost Items', how: 'Mua trực tiếp từ Zog tại Hub Pet Care (10, 69, -71) hoặc tìm trên AH.', wikiTitle: 'Zog' },
      { item: 'Mở khóa Taming 51–60', how: 'Nộp Pet hiếm cho George tại Hub Pet Care (22, 74, -59).', wikiTitle: 'George' },
    ],
  },
  {
    key: 'carpentry',
    name: 'Carpentry',
    maxLevel: 50,
    statReward: '+1 Health mỗi cấp',
    xpPerHour: '5M – 20M+ XP/h (Craft-Flip Bazaar)',
    earlyMethod: 'Nói chuyện Carpenter ở Hub (-137, 74, -41) nộp 64 Wool để mở khóa Skill.',
    midLateMethod: 'Mua nguyên liệu cơ bản trên Bazaar rồi craft thành Enchanted Diamond Block / Enchanted Gemstone / Enchanted Hay Bale.',
    bestGear: 'Personal Compactor tự nén nguyên liệu cũng cộng Carpentry XP.',
    wisdomSources: 'Booster Cookie (+25 Wisdom), Mayor Derpy (+50% XP).',
    maxWisdomStack: ['Booster Cookie (+25)', 'Mayor Derpy (+50% XP)', 'Chế độ Craft-Flip trong AI Dự Đoán Flip'],
    stageRoadmap: [
      { range: 'Lv 0–15', method: 'Nộp 64 Wool mở khóa & nén đồ từ Minion', note: 'Gắn Personal Compactor 4000 khi đào/farm.' },
      { range: 'Lv 15–50', method: 'Craft-Flip trên Bazaar (lãi/hòa vốn!)', note: 'Xem tab Kinh Tế → AI Dự Đoán Flip → Chiến lược Craft-Flip BZ.' },
      { range: 'Mẹo Derpy', method: 'Dồn craft Enchanted Block trong kỳ Derpy', note: 'Giảm 33% số lượng nguyên liệu cần mua.' },
    ],
    proTips: [
      'Kiểm tra mục AI Dự Đoán Flip → Craft-Flip BZ: nhiều món craft từ Bazaar lên Enchanted Block bán lại hòa vốn hoặc lời nhẹ, giúp lên Carpentry 50 gần như 0 đồng.',
    ],
    whereToGet: [
      { item: 'Mở Carpentry & Len', how: 'Mua 64 Wool từ Wool Weaver (-17, 71, -57) rồi nộp cho Carpenter (-137, 74, -41).', wikiTitle: 'Carpenter' },
    ],
  },
  {
    key: 'runecrafting',
    name: 'Runecrafting',
    maxLevel: 25,
    statReward: 'Mở khóa ghép Rune trang trí vũ khí/giáp',
    xpPerHour: 'Thụ động (Non-Rank tối đa Lv.3)',
    earlyMethod: 'Tài khoản Free (Non-Rank) bị giới hạn tối đa ở Runecrafting Level 3.',
    midLateMethod: 'Đánh Runic Mobs & ghép Rune tại Dusk (gần Hub Blacksmith).',
    bestGear: 'Không ảnh hưởng sức mạnh chiến đấu — F2P không cần lo lắng giới hạn Lv 3.',
    wisdomSources: 'Tiêu diệt Runic Mobs trong Dungeon / Slayer và ghép Rune bậc cao.',
    maxWisdomStack: ['Không cần stack (chỉ trang trí)', 'Cần Rank VIP+ để vượt Lv.3'],
    stageRoadmap: [
      { range: 'Lv 0–3', method: 'Mọi tài khoản đều mở được', note: 'Đủ gắn các Rune cơ bản.' },
      { range: 'Lv 3–25', method: 'Chỉ tài khoản có Rank (VIP+)', note: 'Ghép Rune bậc cao tại NPC Dusk.' },
      { range: 'Khuyến nghị', method: 'Bỏ qua khi đang thiếu sức mạnh', note: 'Không cộng bất kỳ chỉ số chiến đấu hay SB XP nào đáng kể.' },
    ],
    proTips: [
      'Nếu bạn dùng tài khoản Free (Non-Rank), đừng tốn tiền mua Rune đắt tiền vì không thể ghép quá Lv.3.',
    ],
    whereToGet: [
      { item: 'Ghép Rune', how: 'Gặp NPC Dusk cạnh Hub Blacksmith (11, 63, -126) để ghép hoặc gắn Rune.', wikiTitle: 'Dusk' },
    ],
  },
  {
    key: 'social',
    name: 'Social',
    maxLevel: 25,
    statReward: 'Mở khóa đồ trang trí Private Island',
    xpPerHour: 'Thụ động khi có khách ghé đảo',
    earlyMethod: 'Tham quan đảo người chơi khác hoặc mời bạn bè thăm đảo của bạn.',
    midLateMethod: 'Treo AFK trên đảo người chơi khác hoặc mở đảo công khai.',
    bestGear: 'Chỉ mang tính trang trí, không tăng chỉ số chiến đấu.',
    wisdomSources: 'Có khách tham quan trên đảo hoặc đứng trên đảo người khác (/visit).',
    maxWisdomStack: ['Không cần stack (chỉ trang trí)', 'Đứng ở đảo đông (/visit PortalHub)'],
    stageRoadmap: [
      { range: 'Lv 0–5', method: 'Ghé thăm đảo bạn bè bằng /visit', note: 'Tự lên khi cần lấy tiện ích đảo.' },
      { range: 'Lv 5–25', method: 'Xây đảo đẹp / mở cổng khách tham quan', note: 'Hoàn toàn không ảnh hưởng sức mạnh.' },
      { range: 'Khuyến nghị', method: 'Làm sau cùng', note: 'Ưu tiên Combat, Mining, Farming, MP trước.' },
    ],
    proTips: [
      'Chỉ mang tính trang trí và giải trí, không cần ưu tiên khi đang thiếu chỉ số chiến đấu.',
    ],
    whereToGet: [
      { item: 'Đổi đồ trang trí', how: 'Nói chuyện với Amelia ở Hub (gần Balloon / Village) để xem phần thưởng Social.', wikiTitle: 'Amelia' },
    ],
  },
  {
    key: 'hunting',
    name: 'Hunting',
    maxLevel: 50,
    statReward: 'Tăng Tracking & mở khóa Attributes mới',
    xpPerHour: '400k – 1M+ XP/h (Hina’s Chapters & Galatea)',
    earlyMethod: 'Đạt Foraging 12 vào đảo Galatea, nói chuyện Hina & David để làm nhiệm vụ hướng dẫn săn Shards.',
    midLateMethod: 'Săn Attributes & Shards tại Moonglade Marsh và Torrhus Canyon kết hợp Fusion Machine.',
    bestGear: 'Dùng bộ Hunting gear, Hunting Traps & Shards phù hợp từng khu vực.',
    wisdomSources: 'Hoàn thành Hina’s Chapters (thưởng cục Foraging & Hunting XP + Shards), Booster Cookie.',
    maxWisdomStack: ['Booster Cookie (+25)', 'God Potion', 'Hina’s Chapters Milestones'],
    stageRoadmap: [
      { range: 'Lv 0–15', method: 'Nhận hướng dẫn từ Hina & David (Galatea)', note: 'Bắt Shards cơ bản bằng Hunting Trap.' },
      { range: 'Lv 15–35', method: 'Hoàn thành Hina’s Chapters ở Moonglade Marsh', note: 'Nhận kèm lượng lớn Foraging & HOTF XP.' },
      { range: 'Lv 35–50', method: 'Săn tại Torrhus Canyon + Fusion Machine', note: 'Ghép Shards dư để mở khóa Attribute mạnh.' },
    ],
    proTips: [
      'Ưu tiên hoàn thành chuỗi nhiệm vụ Hina’s Chapters trên Galatea ngay khi mới vào đảo để lấy cả Hunting XP lẫn Heart of the Forest XP.',
      'Dùng Fusion Machine ghép các Shard dư để mở khóa thêm Attributes tăng sức mạnh tổng thể.',
    ],
    whereToGet: [
      { item: 'Hina & David (Galatea)', how: 'Vào đảo Galatea (/warp galatea sau cổng Jungle Island) gặp Hina & David để nhận dụng cụ săn.', wikiTitle: 'Hina' },
    ],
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
