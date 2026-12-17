export interface SkillGuide {
  key: string;
  name: string;
  maxLevel: number;
  statReward: string;
  earlyMethod: string;
  midLateMethod: string;
  bestGear: string;
}

export interface StatGuide {
  name: string;
  meaning: string;
  howToIncrease: string[];
}

export const SKILL_GUIDES: SkillGuide[] = [
  {
    key: 'combat',
    name: 'Combat',
    maxLevel: 60,
    statReward: '+0.5% Crit Chance & +4% sát thương mob mỗi cấp',
    earlyMethod: 'Đánh Crypt Ghoul ở Hub (-152, 65, -90) hoặc Enderman ở The End để lên Combat 12–18.',
    midLateMethod: 'Chạy Catacombs F6 (Rose Run / Terracotta), làm Bestiary Milestones và cày Rev/Eman Slayer.',
    bestGear: 'Wolf Pet (tăng +30% Combat XP) + God Potion + Booster Cookie.',
  },
  {
    key: 'mining',
    name: 'Mining',
    maxLevel: 60,
    statReward: '+1–2 Defense mỗi cấp',
    earlyMethod: 'Đào ở Deep Caverns và làm 4 Daily Commissions tại Dwarven Mines.',
    midLateMethod: 'Đào Mithril/Gemstone trong Crystal Hollows hoặc Glacite Tunnels với HOTM 7–10.',
    bestGear: 'Glacite/Sorrow/Divan Armor + Silverfish Pet + Mithril/Titanium Drill.',
  },
  {
    key: 'farming',
    name: 'Farming',
    maxLevel: 60,
    statReward: '+2–5 Health & +4 Farming Fortune mỗi cấp',
    earlyMethod: 'Farm Wheat ở Hub/Barn lên Farming 5, mở The Garden dọn Plot đầu tiên.',
    midLateMethod: 'Farm Mushroom (nhiều XP nhất) hoặc Melon/Pumpkin trên Garden + làm Visitors.',
    bestGear: 'Rabbit Pet (XP) / Elephant & Mooshroom Cow (Tiền) + Melon/Fermento Armor.',
  },
  {
    key: 'foraging',
    name: 'Foraging',
    maxLevel: 54,
    statReward: '+1–2 Strength mỗi cấp',
    earlyMethod: 'Chặt Dark Oak hoặc Jungle Wood ở The Park bằng Jungle Axe.',
    midLateMethod: 'Chặt cây với Treecapitator ở The Park hoặc cày tiếp ở đảo Galatea (Foraging 12+).',
    bestGear: 'Ocelot Pet / Monkey Pet + Young Dragon Armor + Treecapitator.',
  },
  {
    key: 'fishing',
    name: 'Fishing',
    maxLevel: 50,
    statReward: '+2–5 Health mỗi cấp',
    earlyMethod: 'Câu ở Backwater Bayou hoặc Spider’s Den khi trời mưa; đặt Clay/Fishing Minion.',
    midLateMethod: 'Câu cá ở Crimson Isle (Lava Fishing từ Fishing 27+) và sự kiện Fishing Festival.',
    bestGear: 'Squid Pet (XP) / Ammonite / Flying Fish + Rod of the Sea / Magma Rod.',
  },
  {
    key: 'enchanting',
    name: 'Enchanting',
    maxLevel: 60,
    statReward: '+1–2 Intelligence & +0.5% Ability Damage mỗi cấp',
    earlyMethod: 'Đặt Experimentation Table trên Private Island (chỉ cần 1–2 phút mỗi ngày).',
    midLateMethod: 'Chơi Experimentation Table hằng ngày, dùng Booster Cookie để mở thêm lượt.',
    bestGear: 'Guardian Pet (tăng mạnh Enchanting XP) + Booster Cookie.',
  },
  {
    key: 'alchemy',
    name: 'Alchemy',
    maxLevel: 50,
    statReward: '+1–2 Intelligence mỗi cấp',
    earlyMethod: 'Không cần cày sớm — đợi khi có tiền hoặc Mayor Derpy.',
    midLateMethod: 'Pha Speed/Weakness Potion bằng Enchanted Sugar Cane hoặc Enchanted Fermented Spider Eye.',
    bestGear: 'Gắn 3 con Sheep/Parrot Pet vào để cày cấp Pet bán lại gỡ vốn!',
  },
  {
    key: 'taming',
    name: 'Taming',
    maxLevel: 60,
    statReward: '+1 Pet Luck mỗi cấp',
    earlyMethod: 'Tự động lên khi bạn đeo Pet và cày các Skill khác (đặc biệt Enchanting & Farming).',
    midLateMethod: 'Đạt Taming 50 rồi nộp các Pet hiếm cho George để mở cấp 51–60.',
    bestGear: 'Luôn bật Exp Share trên Pet phụ để không lãng phí XP.',
  },
  {
    key: 'carpentry',
    name: 'Carpentry',
    maxLevel: 50,
    statReward: '+1 Health mỗi cấp',
    earlyMethod: 'Nói chuyện Carpenter ở Hub (-30, 70, -70) nộp 64 Wool để mở khóa Skill.',
    midLateMethod: 'Craft Enchanted Diamond Block hoặc Enchanted Gemstone từ Bazaar (nhiều khi hòa vốn).',
    bestGear: 'Personal Compactor tự nén cũng cộng Carpentry XP.',
  },
  {
    key: 'runecrafting',
    name: 'Runecrafting',
    maxLevel: 25,
    statReward: 'Mở khóa ghép Rune trang trí vũ khí/giáp',
    earlyMethod: 'Tài khoản Free (Non-Rank) bị giới hạn tối đa ở Runecrafting Level 3.',
    midLateMethod: 'Đánh Runic Mobs & ghép Rune tại Dusk (gần Hub Blacksmith).',
    bestGear: 'Không ảnh hưởng sức mạnh chiến đấu — F2P không cần lo lắng giới hạn Lv 3.',
  },
  {
    key: 'social',
    name: 'Social',
    maxLevel: 25,
    statReward: 'Mở khóa đồ trang trí Private Island',
    earlyMethod: 'Tham quan đảo người chơi khác hoặc mời bạn bè thăm đảo của bạn.',
    midLateMethod: 'Treo AFK trên đảo người khác hoặc mở đảo công khai.',
    bestGear: 'Chỉ mang tính trang trí, không tăng chỉ số chiến đấu.',
  },
  {
    key: 'hunting',
    name: 'Hunting',
    maxLevel: 50,
    statReward: 'Tăng Tracking & mở khóa Attributes mới',
    earlyMethod: 'Đạt Foraging 12 vào đảo Galatea, làm nhiệm vụ hướng dẫn săn Shards.',
    midLateMethod: 'Săn Attributes & Shards tại Moonglade Marsh và Torrhus Canyon.',
    bestGear: 'Dùng bộ Hunting gear & Shards phù hợp khu vực.',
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
