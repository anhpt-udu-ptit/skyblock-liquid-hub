export interface EnchantmentGuide {
  id: string;
  name: string;
  aliases?: string[];
  kind: 'Ultimate' | 'Bits / Tool' | 'Combat / Dungeon' | 'Fishing' | 'Mining / Farming';
  maxTier: string;
  bazaarId: string;
  appliesTo: string;
  enchantingReq: string;
  effect: string;
  howToObtain: string[];
  wikiPage: string;
  wikiAnchor: string;
}

export const ENCHANTMENT_GUIDES: EnchantmentGuide[] = [
  // === Ultimate Enchants ===
  {
    id: 'ultimate_wise',
    name: 'Ultimate Wise',
    aliases: ['Ultimate Wise V', 'Ultimate Wise IV', 'Ultimate Wise III', 'Ultimate Wise II', 'Ultimate Wise I', 'Ultimate Wise Enchantment'],
    kind: 'Ultimate',
    maxTier: 'V',
    bazaarId: 'ENCHANTMENT_ULTIMATE_WISE_5',
    appliesTo: 'Vũ khí, Wand, AOTE / AOTV, Hyperion, Spirit Sceptre',
    enchantingReq: 'Enchanting 20 (bậc V)',
    effect: 'Giảm 50% lượng Mana tiêu hao cho kỹ năng chuột phải (bậc V).',
    howToObtain: [
      'Mua trực tiếp trên Bazaar (/bz): tìm "Ultimate Wise" (thường mua sách bậc I rẻ để tự ghép hoặc mua thẳng bậc V).',
      'Mở rương Dungeon (Catacombs Floor 2 trở lên): có tỷ lệ rơi sách Ultimate Wise I–II.',
      'Ghép 16× sách Ultimate Wise I trên Anvil để tạo thành Ultimate Wise V (tiết kiệm hơn khi tự gom qua Buy Order).',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Ultimate_Wise',
  },
  {
    id: 'soul_eater',
    name: 'Soul Eater',
    aliases: ['Soul Eater V', 'Soul Eater IV', 'Soul Eater III', 'Soul Eater Enchantment'],
    kind: 'Ultimate',
    maxTier: 'V',
    bazaarId: 'ENCHANTMENT_ULTIMATE_SOUL_EATER_5',
    appliesTo: 'Kiếm, Bow / Shortbow (Juju, Terminator)',
    enchantingReq: 'Enchanting 36 (bậc V)',
    effect: 'Vũ khí hấp thụ 2x–10x Strength của mob vừa giết cho đòn đánh tiếp theo.',
    howToObtain: [
      'Mua trên Bazaar (/bz): tìm "Soul Eater" (từ bậc I đến V).',
      'Mở rương Bedrock / Obsidian tại Catacombs Floor 7 (có tỷ lệ rơi sách Soul Eater I).',
      'Mở rương Dungeon Floor 5–7 hoặc mua từ Dungeon Party Profit.',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Soul_Eater',
  },
  {
    id: 'legion',
    name: 'Legion',
    aliases: ['Legion V', 'Legion IV', 'Legion III', 'Legion III–V'],
    kind: 'Ultimate',
    maxTier: 'V',
    bazaarId: 'ENCHANTMENT_ULTIMATE_LEGION_5',
    appliesTo: 'Giáp (4 mảnh)',
    enchantingReq: 'Enchanting 36 (bậc V)',
    effect: 'Tăng +0.35% mọi chỉ số mỗi người chơi gần bạn (trong 30 block, tối đa 20 người).',
    howToObtain: [
      'Mua trực tiếp trên Bazaar (/bz): tìm "Legion" (bậc I–V).',
      'Mở rương Dungeon Floor 5–7 (thường rơi bậc I ở rương Emerald/Obsidian).',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Legion',
  },
  {
    id: 'wisdom',
    name: 'Wisdom',
    aliases: ['Wisdom V', 'Wisdom IV', 'Wisdom III'],
    kind: 'Ultimate',
    maxTier: 'V',
    bazaarId: 'ENCHANTMENT_ULTIMATE_WISDOM_5',
    appliesTo: 'Giáp (4 mảnh)',
    enchantingReq: 'Enchanting 27 (bậc V)',
    effect: 'Tăng thêm Intelligence dựa trên cấp độ kinh nghiệm (XP Levels) đang có (tối đa +100 Intel/mảnh).',
    howToObtain: [
      'Mua trên Bazaar (/bz): tìm "Wisdom".',
      'Mở rương Dungeon Catacombs Floor 1–7.',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Wisdom',
  },
  {
    id: 'swarm',
    name: 'Swarm',
    aliases: ['Swarm V'],
    kind: 'Ultimate',
    maxTier: 'V',
    bazaarId: 'ENCHANTMENT_ULTIMATE_SWARM_5',
    appliesTo: 'Kiếm / Vũ khí cận chiến',
    enchantingReq: 'Enchanting 24 (bậc V)',
    effect: 'Tăng sát thương theo số lượng quái đứng trong bán kính 10 block (rất mạnh khi dọn phòng/Slayer).',
    howToObtain: [
      'Mua trên Bazaar (/bz): tìm "Swarm".',
      'Mở rương Dungeon Catacombs Floor 4–7.',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Swarm',
  },
  {
    id: 'one_for_all',
    name: 'One For All',
    aliases: ['One For All I', 'OFA'],
    kind: 'Ultimate',
    maxTier: 'I',
    bazaarId: 'ENCHANTMENT_ULTIMATE_ONE_FOR_ALL_1',
    appliesTo: 'Kiếm / Vũ khí cận chiến',
    enchantingReq: 'Enchanting 36',
    effect: 'Xóa toàn bộ enchant thường trên kiếm nhưng nhân +500% sát thương gốc của vũ khí.',
    howToObtain: [
      'Mở rương Bedrock tại Catacombs Floor 7.',
      'Mua trực tiếp trên Bazaar (/bz): tìm "One For All".',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'One_For_All',
  },
  {
    id: 'chimera',
    name: 'Chimera',
    aliases: ['Chimera V'],
    kind: 'Ultimate',
    maxTier: 'V',
    bazaarId: 'ENCHANTMENT_ULTIMATE_CHIMERA_5',
    appliesTo: 'Kiếm (Endgame: Dark Claymore, Daedalus Axe)',
    enchantingReq: 'Enchanting 36',
    effect: 'Sao chép 20%–100% chỉ số của Pet đang đeo vào vũ khí.',
    howToObtain: [
      'Rơi từ boss Minos Inquisitor (sự kiện Mythological Ritual — Mayor Diana).',
      'Mua trực tiếp trên Bazaar (/bz) (giá rất cao).',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Chimera',
  },
  {
    id: 'duplex',
    name: 'Duplex',
    aliases: ['Duplex V'],
    kind: 'Ultimate',
    maxTier: 'V',
    bazaarId: 'ENCHANTMENT_ULTIMATE_DUPLEX_5',
    appliesTo: 'Bow / Shortbow (Kuudra, Terminator)',
    enchantingReq: 'Enchanting 36',
    effect: 'Bắn thêm mũi tên phụ & gây hiệu ứng cháy/tăng sát thương (mạnh nhất ở Kuudra).',
    howToObtain: [
      'Mở rương Kuudra (Tier 1–5) tại Crimson Isle.',
      'Mua trực tiếp trên Bazaar (/bz): tìm "Duplex".',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Duplex',
  },
  {
    id: 'flash',
    name: 'Flash',
    aliases: ['Flash V', 'Flash IV', 'Flash I'],
    kind: 'Ultimate',
    maxTier: 'V',
    bazaarId: 'ENCHANTMENT_ULTIMATE_FLASH_5',
    appliesTo: 'Cần câu (Fishing Rod)',
    enchantingReq: 'Enchanting 20',
    effect: 'Tăng cơ hội câu dính cá tức thì (rất mạnh để đẩy tốc độ câu & chạm cap Fishing Speed).',
    howToObtain: [
      'Rơi khi câu cá ở Crimson Isle (Lava Fishing) / Trophy Fishing.',
      'Mua trực tiếp trên Bazaar (/bz): tìm "Flash".',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Flash',
  },
  {
    id: "bobbin'_time",
    name: "Bobbin' Time",
    aliases: ['Bobbin’ Time III–V', "Bobbin' Time III–V", "Bobbin' Time V", 'Bobbin’ Time V', 'Bobbin’ Time'],
    kind: 'Ultimate',
    maxTier: 'V',
    bazaarId: 'ENCHANTMENT_ULTIMATE_BOBBIN_TIME_5',
    appliesTo: 'Giáp câu cá (Shark Scale, Magma Lord)',
    enchantingReq: 'Enchanting 25',
    effect: 'Tăng mạnh chỉ số câu cá (Fishing Speed, SCC, Magic Find...) theo số phao câu xung quanh.',
    howToObtain: [
      'Chế tạo tại Crimson Isle từ Bobbin’ Scriptures (sự kiện Lava Fishing / Lord Jawbus).',
      'Mua trực tiếp trên Bazaar (/bz): tìm "Bobbin".',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: "Bobbin'_Time",
  },
  {
    id: 'last_stand',
    name: 'Last Stand',
    aliases: ['Last Stand V'],
    kind: 'Ultimate',
    maxTier: 'V',
    bazaarId: 'ENCHANTMENT_ULTIMATE_LAST_STAND_5',
    appliesTo: 'Giáp (Tank / Sống sót Dungeon)',
    enchantingReq: 'Enchanting 20',
    effect: 'Tăng thêm +5%–25% Defense khi máu tụt xuống dưới 40%.',
    howToObtain: [
      'Mở rương Dungeon Catacombs Floor 1–7.',
      'Mua trên Bazaar (/bz): tìm "Last Stand".',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Last_Stand',
  },

  // === Bits Shop / Skill / Tool Enchants ===
  {
    id: 'expertise',
    name: 'Expertise',
    aliases: ['Expertise X', 'Expertise I', 'Expertise Enchantment'],
    kind: 'Bits / Tool',
    maxTier: 'X',
    bazaarId: 'ENCHANTMENT_EXPERTISE_1',
    appliesTo: 'Cần câu (Fishing Rod)',
    enchantingReq: 'Enchanting 1',
    effect: 'Cộng tới +20 Fishing Wisdom và +6% Sea Creature Chance khi câu đủ Sea Creatures.',
    howToObtain: [
      'Mua tại Elizabeth Bits Shop — Community Center (Hub 2, 72, -104) với giá 4,000 Bits (sách bậc I, tự nâng cấp bằng cách câu cá).',
      'Mua lại trên Bazaar (/bz) hoặc Auction House.',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Expertise',
  },
  {
    id: 'compact',
    name: 'Compact',
    aliases: ['Compact X', 'Compact I'],
    kind: 'Bits / Tool',
    maxTier: 'X',
    bazaarId: 'ENCHANTMENT_COMPACT_1',
    appliesTo: 'Pickaxe / Drill / Gemstone Gauntlet',
    enchantingReq: 'Enchanting 1',
    effect: 'Cộng Mining Wisdom và có tỷ lệ tự rơi bản Enchanted của quặng khi đào.',
    howToObtain: [
      'Mua tại Elizabeth Bits Shop — Community Center (Hub 2, 72, -104) với giá 4,000 Bits.',
      'Mua lại trên Bazaar (/bz) hoặc Auction House.',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Compact',
  },
  {
    id: 'cultivating',
    name: 'Cultivating',
    aliases: ['Cultivating X', 'Cultivating I'],
    kind: 'Bits / Tool',
    maxTier: 'X',
    bazaarId: 'ENCHANTMENT_CULTIVATING_1',
    appliesTo: 'Cuốc / Công cụ Farming (Hoe, Axe, Dicer)',
    enchantingReq: 'Enchanting 1',
    effect: 'Cộng Farming Wisdom & Farming Fortune khi thu hoạch nông sản.',
    howToObtain: [
      'Mua tại Elizabeth Bits Shop — Community Center (Hub 2, 72, -104) với giá 4,000 Bits.',
      'Mua lại trên Bazaar (/bz) hoặc Auction House.',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Cultivating',
  },
  {
    id: 'champion',
    name: 'Champion',
    aliases: ['Champion X', 'Champion I'],
    kind: 'Bits / Tool',
    maxTier: 'X',
    bazaarId: 'ENCHANTMENT_CHAMPION_1',
    appliesTo: 'Kiếm / Vũ khí cận chiến',
    enchantingReq: 'Enchanting 1',
    effect: 'Cộng Combat Wisdom và thêm coins rơi ra khi hạ quái.',
    howToObtain: [
      'Mua tại Elizabeth Bits Shop — Community Center (Hub 2, 72, -104) với giá 4,000 Bits.',
      'Mua lại trên Bazaar (/bz) hoặc Auction House.',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Champion',
  },
  {
    id: 'pristine',
    name: 'Pristine',
    aliases: ['Pristine V', 'Pristine I'],
    kind: 'Mining / Farming',
    maxTier: 'V',
    bazaarId: 'ENCHANTMENT_PRISTINE_1',
    appliesTo: 'Pickaxe / Drill / Gemstone Gauntlet',
    enchantingReq: 'Enchanting 20',
    effect: 'Có tỷ lệ biến Rough Gemstone thành Flawed Gemstone khi đào (nhân 80× lợi nhuận đào ngọc).',
    howToObtain: [
      'Chế tạo từ Topaz Collection (Flawed/Fine Topaz + Paper).',
      'Mua trực tiếp trên Bazaar (/bz): tìm "Pristine".',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Pristine',
  },
  {
    id: 'replenish',
    name: 'Replenish',
    aliases: ['Replenish I'],
    kind: 'Mining / Farming',
    maxTier: 'I',
    bazaarId: 'ENCHANTMENT_REPLENISH_1',
    appliesTo: 'Cuốc / Axe Farming (Wheat, Carrot, Potato, Cocoa, Nether Wart)',
    enchantingReq: 'Enchanting 1',
    effect: 'Tự động trồng lại hạt giống ngay khi thu hoạch (bắt buộc cho The Garden).',
    howToObtain: [
      'Mở khóa tại Cocoa Beans Collection VIII và tự craft bằng 16× Enchanted Cookie + 24× Paper.',
      'Mua nhanh trên Bazaar (/bz): tìm "Replenish".',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Replenish',
  },
  {
    id: 'smelting_touch',
    name: 'Smelting Touch',
    aliases: ['Smelting Touch I', 'Smelting Touch Enchantment'],
    kind: 'Mining / Farming',
    maxTier: 'I',
    bazaarId: 'ENCHANTMENT_SMELTING_TOUCH_1',
    appliesTo: 'Pickaxe / Drill',
    enchantingReq: 'Enchanting 1',
    effect: 'Tự động nung chảy quặng ngay khi đào (Iron/Gold Ore → Ingot).',
    howToObtain: [
      'Dùng Enchantment Table trên bất kỳ Pickaxe nào.',
      'Nhận miễn phí Iron Pickaxe có sẵn Smelting Touch từ quest Lazy Miner (Gold Mine -20, 76, -305).',
      'Mua trên Bazaar (/bz) hoặc Coal Collection II.',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Smelting_Touch',
  },

  // === Combat / Dungeon / Fishing Enchants ===
  {
    id: 'overload',
    name: 'Overload',
    aliases: ['Overload V', 'Overload IV', 'Overload I', 'Overload Enchantment'],
    kind: 'Combat / Dungeon',
    maxTier: 'V',
    bazaarId: 'ENCHANTMENT_OVERLOAD_5',
    appliesTo: 'Bow / Shortbow (Juju, Terminator)',
    enchantingReq: 'Enchanting 33',
    effect: 'Khi Crit Chance >100%, có cơ hội gây Mega Crit tăng mạnh sát thương bắn cung.',
    howToObtain: [
      'Mở rương Dungeon Catacombs Floor 5–7 (thường rơi bậc I).',
      'Mua trên Bazaar (/bz): tìm "Overload" (ghép lên bậc V).',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Overload',
  },
  {
    id: 'sharpness',
    name: 'Sharpness',
    aliases: ['Sharpness VI', 'Sharpness V', 'Sharpness VII'],
    kind: 'Combat / Dungeon',
    maxTier: 'VII',
    bazaarId: 'ENCHANTMENT_SHARPNESS_6',
    appliesTo: 'Kiếm / Vũ khí cận chiến',
    enchantingReq: 'Enchanting 1 (bậc V) / 30 (bậc VI)',
    effect: 'Tăng phần trăm sát thương cận chiến.',
    howToObtain: [
      'Bậc I–V: dùng Enchantment Table tại Private Island hoặc Hub Librarian.',
      'Bậc VI: rơi từ Dark Auction hoặc mua trên Bazaar (/bz).',
      'Bậc VII: quay trúng ở Experimentation Table (Superpairs) hoặc mua trên Bazaar.',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Sharpness',
  },
  {
    id: 'smite',
    name: 'Smite',
    aliases: ['Smite VI', 'Smite V', 'Smite VII'],
    kind: 'Combat / Dungeon',
    maxTier: 'VII',
    bazaarId: 'ENCHANTMENT_SMITE_6',
    appliesTo: 'Kiếm (Crypt Ghoul, Zombie Slayer, Dungeon, Hyperion)',
    enchantingReq: 'Enchanting 1 (bậc V)',
    effect: 'Tăng mạnh sát thương lên Skeleton, Zombie, Wither và quái Undead.',
    howToObtain: [
      'Bậc I–V: dùng Enchantment Table.',
      'Bậc VI: rơi từ Revenant Horror Slayer hoặc mua trên Bazaar (/bz).',
      'Bậc VII: quay Experimentation Table (Superpairs) hoặc Bazaar.',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Smite',
  },
  {
    id: 'critical',
    name: 'Critical',
    aliases: ['Critical VI', 'Critical V', 'Critical VII'],
    kind: 'Combat / Dungeon',
    maxTier: 'VII',
    bazaarId: 'ENCHANTMENT_CRITICAL_6',
    appliesTo: 'Kiếm / Vũ khí cận chiến',
    enchantingReq: 'Enchanting 9',
    effect: 'Tăng mạnh chỉ số Crit Damage (+10% đến +100%).',
    howToObtain: [
      'Bậc I–V: dùng Enchantment Table.',
      'Bậc VI: rơi từ Sven Packmaster Slayer hoặc mua trên Bazaar (/bz).',
      'Bậc VII: quay Experimentation Table (Superpairs) hoặc Bazaar.',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Critical',
  },
  {
    id: 'first_strike',
    name: 'First Strike',
    aliases: ['First Strike IV', 'First Strike V'],
    kind: 'Combat / Dungeon',
    maxTier: 'V',
    bazaarId: 'ENCHANTMENT_FIRST_STRIKE_4',
    appliesTo: 'Kiếm (rất tốt để 1-shot Zealot)',
    enchantingReq: 'Enchanting 10',
    effect: 'Tăng +25%–125% sát thương ở đòn đánh đầu tiên vào mỗi quái.',
    howToObtain: [
      'Bậc I–IV: dùng Enchantment Table hoặc Gravel Collection VI.',
      'Bậc V: quay Experimentation Table hoặc mua trên Bazaar (/bz).',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'First_Strike',
  },
  {
    id: 'giant_killer',
    name: 'Giant Killer',
    aliases: ['Giant Killer VI', 'Giant Killer VII', 'Giant Killer V'],
    kind: 'Combat / Dungeon',
    maxTier: 'VII',
    bazaarId: 'ENCHANTMENT_GIANT_KILLER_6',
    appliesTo: 'Kiếm / Vũ khí cận chiến',
    enchantingReq: 'Enchanting 10',
    effect: 'Gây thêm sát thương theo tỷ lệ máu quái cao hơn máu của bạn.',
    howToObtain: [
      'Bậc I–V: dùng Enchantment Table.',
      'Bậc VI: Dark Auction hoặc Bazaar (/bz).',
      'Bậc VII: quay Experimentation Table (Superpairs).',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Giant_Killer',
  },
  {
    id: 'growth',
    name: 'Growth',
    aliases: ['Growth VI', 'Growth V', 'Growth VII'],
    kind: 'Combat / Dungeon',
    maxTier: 'VII',
    bazaarId: 'ENCHANTMENT_GROWTH_6',
    appliesTo: 'Giáp (4 mảnh)',
    enchantingReq: 'Enchanting 5',
    effect: 'Cộng trực tiếp thêm Health tối đa (+15 đến +105 HP mỗi mảnh).',
    howToObtain: [
      'Bậc I–V: dùng Enchantment Table (hoặc Dark Oak Collection).',
      'Bậc VI: Dark Auction hoặc Bazaar (/bz).',
      'Bậc VII: quay Experimentation Table (Superpairs).',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Growth',
  },
  {
    id: 'lure',
    name: 'Lure',
    aliases: ['Lure VI', 'Lure V'],
    kind: 'Fishing',
    maxTier: 'VI',
    bazaarId: 'ENCHANTMENT_LURE_6',
    appliesTo: 'Cần câu (Fishing Rod)',
    enchantingReq: 'Enchanting 1',
    effect: 'Giảm thời gian chờ cá cắn câu (tăng tốc độ câu).',
    howToObtain: [
      'Bậc I–V: dùng Enchantment Table.',
      'Bậc VI: rơi khi câu cá (Treasure catch) hoặc mua trên Bazaar (/bz).',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Lure',
  },
  {
    id: 'angler',
    name: 'Angler',
    aliases: ['Angler VI', 'Angler V'],
    kind: 'Fishing',
    maxTier: 'VI',
    bazaarId: 'ENCHANTMENT_ANGLER_6',
    appliesTo: 'Cần câu (Fishing Rod)',
    enchantingReq: 'Enchanting 1',
    effect: 'Tăng thêm +1% đến +6% Sea Creature Chance (SCC).',
    howToObtain: [
      'Bậc I–V: dùng Enchantment Table.',
      'Bậc VI: rơi khi câu cá hoặc mua trên Bazaar (/bz).',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Angler',
  },
  {
    id: 'piscary',
    name: 'Piscary',
    aliases: ['Piscary VI', 'Piscary V'],
    kind: 'Fishing',
    maxTier: 'VI',
    bazaarId: 'ENCHANTMENT_PISCARY_6',
    appliesTo: 'Cần câu (Fishing Rod)',
    enchantingReq: 'Enchanting 1',
    effect: 'Tăng trực tiếp +10 đến +60 Fishing Speed.',
    howToObtain: [
      'Bậc I–V: dùng Enchantment Table.',
      'Bậc VI: mua trên Bazaar (/bz) hoặc rơi từ Trophy/Lava Fishing.',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Piscary',
  },
  {
    id: 'blessing',
    name: 'Blessing',
    aliases: ['Blessing VI', 'Blessing V'],
    kind: 'Fishing',
    maxTier: 'VI',
    bazaarId: 'ENCHANTMENT_BLESSING_6',
    appliesTo: 'Cần câu (Fishing Rod)',
    enchantingReq: 'Enchanting 1',
    effect: 'Tăng cơ hội nhận gấp đôi vật phẩm khi câu cá.',
    howToObtain: [
      'Bậc I–V: dùng Enchantment Table.',
      'Bậc VI: rơi khi câu cá (Treasure catch) hoặc mua trên Bazaar (/bz).',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Blessing',
  },
  {
    id: 'frail',
    name: 'Frail',
    aliases: ['Frail VI', 'Frail V'],
    kind: 'Fishing',
    maxTier: 'VI',
    bazaarId: 'ENCHANTMENT_FRAIL_6',
    appliesTo: 'Cần câu (Fishing Rod)',
    enchantingReq: 'Enchanting 1',
    effect: 'Giảm tối đa 30% lượng máu của Sea Creatures khi câu lên.',
    howToObtain: [
      'Bậc I–V: dùng Enchantment Table.',
      'Bậc VI: rơi khi câu cá hoặc mua trên Bazaar (/bz).',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Frail',
  },
  {
    id: 'spiked_hook',
    name: 'Spiked Hook',
    aliases: ['Spiked Hook VI', 'Spiked Hook V'],
    kind: 'Fishing',
    maxTier: 'VI',
    bazaarId: 'ENCHANTMENT_SPIKED_HOOK_6',
    appliesTo: 'Cần câu (Fishing Rod)',
    enchantingReq: 'Enchanting 1',
    effect: 'Tăng sát thương cần câu gây ra lên Sea Creatures (+5% mỗi bậc).',
    howToObtain: [
      'Bậc I–V: dùng Enchantment Table.',
      'Bậc VI: rơi khi câu cá hoặc mua trên Bazaar (/bz).',
    ],
    wikiPage: 'Enchantments',
    wikiAnchor: 'Spiked_Hook',
  },
];

const ROMAN_SUFFIX_RE = /\s+(?:I{1,3}|IV|V|VI{0,3}|IX|X)(?:\s*[–-]\s*(?:I{1,3}|IV|V|VI{0,3}|IX|X))?$/i;

export function findEnchantmentGuide(
  titleOrId?: string | null,
  itemId?: string | null
): EnchantmentGuide | null {
  if (itemId) {
    const idUpper = itemId.toUpperCase();
    const idBase = idUpper.replace(/_\d+$/, '');
    const byBz = ENCHANTMENT_GUIDES.find((g) => {
      const bzBase = g.bazaarId.replace(/_\d+$/, '');
      return g.bazaarId === idUpper || bzBase === idBase;
    });
    if (byBz) return byBz;
  }

  if (!titleOrId) return null;
  const clean = titleOrId
    .replace(/['’]/g, "'")
    .replace(/\s*\(Book\)\s*$/i, '')
    .replace(/\s+Enchantment$/i, '')
    .trim();
  const lower = clean.toLowerCase();
  const baseLower = clean.replace(ROMAN_SUFFIX_RE, '').trim().toLowerCase();

  for (const g of ENCHANTMENT_GUIDES) {
    const gName = g.name.replace(/['’]/g, "'").toLowerCase();
    if (gName === lower || gName === baseLower) return g;
    if (g.aliases?.some((a) => a.replace(/['’]/g, "'").toLowerCase() === lower)) {
      return g;
    }
  }
  return null;
}
