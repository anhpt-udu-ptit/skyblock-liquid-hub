export interface SkillDeepRoadmapStep {
  levelRange: string;
  minLevel: number;
  maxLevel: number;
  title: string;
  goal: string;
  location: string;
  coords?: string;
  xpPerHour: string;
  whatToDo: string[];
  requiredGear: string[];
  targetsToFarm: string[];
}

export interface SkillRequiredItem {
  name: string;
  slot: string;
  stage: 'Early' | 'Mid' | 'Late' | 'Endgame';
  purpose: string;
  howToGet: string;
  estCost: string;
  wikiTitle: string;
}

export interface SkillFarmTarget {
  name: string;
  kind: 'Quái vật' | 'Khối / Quặng' | 'Cây trồng / Gỗ' | 'Sea Creature' | 'Shard' | 'Hoạt động';
  levelRange: string;
  location: string;
  coords?: string;
  requirementOrHp: string;
  xpReward: string;
  dropsToCollect: string;
  wikiTitle: string;
}

export interface SkillCollectibleMaterial {
  item: string;
  whereFrom: string;
  purpose: string;
  wikiTitle: string;
}

export interface SkillDeepDetail {
  overview: string;
  keyUnlocksByLevel: Array<{ level: number; label: string }>;
  detailedRoadmap: SkillDeepRoadmapStep[];
  requiredItems: SkillRequiredItem[];
  farmTargets: SkillFarmTarget[];
  collectibleMaterials: SkillCollectibleMaterial[];
}

export const SKILL_DEEP_DETAILS: Record<string, SkillDeepDetail> = {
  combat: {
    overview:
      'Combat quyết định khả năng mở khóa các đảo chiến đấu (Spider’s Den, The End, Crimson Isle), vũ khí/giáp meta và tăng +0.5% Crit Chance + +4% sát thương lên mob mỗi cấp. Con đường nhanh nhất từ 0 → 60 kết hợp Bestiary Milestones, F6 Rose Run và Ghost/Flare Farm với Wolf Pet + Champion X.',
    keyUnlocksByLevel: [
      { level: 1, label: 'Mở Graveyard & Coal Mine' },
      { level: 5, label: 'Vào Spider’s Den' },
      { level: 12, label: 'Vào The End (bước ngoặt lớn!)' },
      { level: 16, label: 'Mặc Dragon Armor' },
      { level: 18, label: 'Dùng Aspect of the Dragons (AOTD)' },
      { level: 24, label: 'Vào Crimson Isle & Kuudra' },
      { level: 60, label: 'Max Combat (+30% CC, +240% dmg mob)' },
    ],
    detailedRoadmap: [
      {
        levelRange: 'Lv 0–5',
        minLevel: 0,
        maxLevel: 5,
        title: 'Khởi động ở Graveyard Hub',
        goal: 'Lên nhanh Combat 5 để mở Spider’s Den và kiếm tiền đầu tiên.',
        location: 'Hub Graveyard',
        coords: '-102, 72, -110',
        xpPerHour: '40k – 80k XP/h',
        whatToDo: [
          'Mua Undead Sword từ NPC Weaponsmith (-15, 70, -115) rồi enchant Sharpness/Smite V + First Strike IV.',
          'Đánh Zombie/Villager Zombie tại Graveyard cho tới khi đủ Lv.5.',
          'Nói chuyện với Adventurer & gom các Talisman miễn phí đầu tiên.',
        ],
        requiredGear: ['Undead Sword (Smite V)', 'Farm Suit / Lapis Armor'],
        targetsToFarm: ['Zombie (Graveyard)', 'Zombie Villager'],
      },
      {
        levelRange: 'Lv 5–12',
        minLevel: 5,
        maxLevel: 12,
        title: 'Crypt Ghoul & Ice Walker (Mở The End)',
        goal: 'Chạm Combat 12 nhanh nhất có thể để vào The End.',
        location: 'Hub Crypt / Dwarven Mines (Great Ice Wall)',
        coords: '-152, 65, -90',
        xpPerHour: '150k – 350k XP/h',
        whatToDo: [
          'Xuống Hub Crypt (-152, 65, -90) đánh Crypt Ghoul — vừa có Combat XP vừa mở Bestiary + Rotten Flesh Collection.',
          'Nếu đã mở Mining 12, lên Dwarven Mines cầm Pickaxe one-shot Ice Walker (cho Glacite Armor miễn phí!).',
          'Mở /bestiary nhận thêm cục XP từ các mốc dễ.',
        ],
        requiredGear: ['Undead Sword / Void Sword', 'Glacite Armor', 'Common/Epic Wolf Pet'],
        targetsToFarm: ['Crypt Ghoul (2,000 HP)', 'Ice Walker (888 HP — đánh bằng Pickaxe)'],
      },
      {
        levelRange: 'Lv 12–18',
        minLevel: 12,
        maxLevel: 18,
        title: 'Làm chủ The End (Enderman & Ender Armor)',
        goal: 'Gom full Ender Armor, Void Sword & đủ 200+ MP để chuẩn bị Dragon/AOTD.',
        location: 'The End (tầng trên & giữa)',
        coords: '-566, 20, -296',
        xpPerHour: '300k – 550k XP/h',
        whatToDo: [
          'Nói chuyện Pearl Dealer nhận Void Sword, cày Enderman 4,500 HP để tự rớt full bộ Ender Armor & Equipment.',
          'Đẩy Magical Power lên tối thiểu 180–250 MP với Power Stone Silky / Bloody.',
          'Canh lobby có rồng để ké thưởng hoặc chuẩn bị tiền mua AOTD ở Lv.18.',
        ],
        requiredGear: ['Void Sword → AOTD', 'Ender Armor (Pure/Fierce)', 'Epic Wolf Pet', 'God Potion'],
        targetsToFarm: ['Enderman (4,500 HP)', 'Watcher / Obsidian Defender'],
      },
      {
        levelRange: 'Lv 18–24',
        minLevel: 18,
        maxLevel: 24,
        title: 'Zealot Bruiser & Bestiary (Mở Crimson Isle)',
        goal: 'Vừa farm Summoning Eye kiếm tiền vừa chạm Combat 24 vào Crimson Isle.',
        location: 'The End — Bruiser Hideout',
        coords: '-610, 12, -280',
        xpPerHour: '500k – 900k XP/h',
        whatToDo: [
          'Chuyển sang Dragon Armor (Strong/Young) + AOTD hoặc Juju Shortbow nếu đã có Eman 5.',
          'Đánh Zealot Bruiser ở Bruiser Hideout để rớt Summoning Eye bán Bazaar lời cực ngon.',
          'Quét các mốc Bestiary dễ ở Hub/Deep Caverns/Spider’s Den để lấy thêm hàng trăm nghìn XP.',
        ],
        requiredGear: ['Young/Strong Dragon Armor', 'AOTD / Livid Dagger', 'Wolf Pet + Booster Cookie'],
        targetsToFarm: ['Zealot (13,000 HP)', 'Zealot Bruiser (65,000 HP)', 'Arachne (Spider’s Den)'],
      },
      {
        levelRange: 'Lv 24–40',
        minLevel: 24,
        maxLevel: 40,
        title: 'Catacombs F6 Rose Run & Slayer 6/6/6',
        goal: 'Đẩy Combat lên 40 kèm Catacombs 24+ và mở Auto-Slayer.',
        location: 'Catacombs Floor 6 / Hub Crypt',
        coords: '-152, 65, -90',
        xpPerHour: '900k – 1.8M XP/h',
        whatToDo: [
          'Chạy F6 Solo (hoặc Party) tới giai đoạn Terracotta rồi thoát (Rose Run) — XP mỗi giờ cực cao.',
          'Kết hợp cày Revenant T4/T5 khi có Mayor Aatrox để lên Rev 7/8 & kéo Combat song song.',
          'Gắn Champion I → X lên vũ khí chính để cộng tối đa +10 Combat Wisdom.',
        ],
        requiredGear: ['Shadow Assassin / Necron Armor', 'Bouquet of Lies / Juju Shortbow', 'Wolf Pet (Champion X)'],
        targetsToFarm: ['F6 Terracotta & Golem', 'Revenant Horror T4/T5', 'Voidgloom Seraph T2–T4'],
      },
      {
        levelRange: 'Lv 40–60',
        minLevel: 40,
        maxLevel: 60,
        title: 'Endgame Speedrun: Ghost, Flare & F6/M6',
        goal: 'Cán mốc Combat 60 (+240% dmg mob) và cày luôn Golden Dragon Lv.200.',
        location: 'Dwarven Mines (The Mist) / Crimson Isle (Flare)',
        coords: '-52, 76, -15',
        xpPerHour: '1.5M – 2.5M+ XP/h',
        whatToDo: [
          'Dùng Soul Whip hoặc Hyperion farm Ghost ở The Mist (rớt Sorrow, Volta, Plasma bán lời).',
          'Hoặc spam Flare ở Crimson Isle bằng Hyperion + Veteran Equipment (tối ưu nhất cho Combat 60 + GDrag).',
          'Dùng Autopet Rules: gọi mob/chạy phòng bằng Wolf (+30 Combat Wisdom), đánh boss đổi GDrag/Lion.',
        ],
        requiredGear: ['Necron / Infernal Crimson / Aurora', 'Soul Whip / Hyperion / Dark Claymore', 'Wolf ↔ Golden Dragon', 'Veteran Equipment'],
        targetsToFarm: ['Ghost (1M HP — The Mist)', 'Flare (Crimson Isle)', 'Master Mode / F6 Terracotta'],
      },
    ],
    requiredItems: [
      { name: 'Undead Sword', slot: 'Vũ khí', stage: 'Early', purpose: 'Bonus sát thương cực lớn cho Crypt Ghoul & Zombie.', howToGet: 'Mua Weaponsmith (Hub -15, 70, -115)', estCost: '~100 coins', wikiTitle: 'Undead Sword' },
      { name: 'Void Sword', slot: 'Vũ khí', stage: 'Early', purpose: 'Vũ khí chuẩn trong The End (scale theo Ender Armor).', howToGet: 'Mua Pearl Dealer tại The End', estCost: '200k coins', wikiTitle: 'Void Sword' },
      { name: 'Aspect of the End', slot: 'Di chuyển', stage: 'Early', purpose: 'Teleport nhanh giữa các bãi quái.', howToGet: 'Ender Pearl VIII hoặc AH', estCost: '~250k–1M', wikiTitle: 'Aspect of the End' },
      { name: 'Wolf Pet', slot: 'Pet', stage: 'Early', purpose: '+30 Combat Wisdom vĩnh viễn khi cày mob & gọi Slayer.', howToGet: 'Spruce Wood VIII hoặc AH', estCost: '~1M–4M', wikiTitle: 'Wolf Pet' },
      { name: 'Champion Enchantment', slot: 'Enchant', stage: 'Mid', purpose: '+1 → +10 Combat Wisdom trên vũ khí chính.', howToGet: 'Elizabeth Bits Shop (4,000 Bits) hoặc AH', estCost: '~5M–8M', wikiTitle: 'Champion Enchantment' },
      { name: 'Bouquet of Lies', slot: 'Vũ khí', stage: 'Mid', purpose: 'Clear phòng & F6 Rose Run cực rẻ mà mạnh.', howToGet: 'Craft từ F6 Rose hoặc AH', estCost: '~15M–25M', wikiTitle: 'Bouquet of Lies' },
      { name: 'Soul Whip', slot: 'Vũ khí', stage: 'Late', purpose: 'Vũ khí farm Ghost số 1 (xuyên nhiều mục tiêu).', howToGet: 'Fishing 26 hoặc AH', estCost: '~12M–20M', wikiTitle: 'Soul Whip' },
      { name: 'God Potion', slot: 'Buff', stage: 'Early', purpose: 'Cộng toàn bộ chỉ số, Crit Chance, Speed & XP boost.', howToGet: 'Elizabeth (1,500 Bits) / AH', estCost: '~1.5M–2.5M', wikiTitle: 'God Potion' },
    ],
    farmTargets: [
      { name: 'Crypt Ghoul', kind: 'Quái vật', levelRange: 'Lv 5–15', location: 'Hub Crypt', coords: '-152, 65, -90', requirementOrHp: '2,000 HP', xpReward: '~35 Combat XP/kill', dropsToCollect: 'Rotten Flesh, Ghoul Pet (hiếm)', wikiTitle: 'Crypt Ghoul' },
      { name: 'Glacite Walker', kind: 'Quái vật', levelRange: 'Lv 8–15', location: 'Dwarven Mines', coords: '0, 128, 160', requirementOrHp: '888 HP (dùng Pickaxe!)', xpReward: '~42 XP/kill', dropsToCollect: 'Glacite Jewel, Glacite Armor', wikiTitle: 'Glacite Walker' },
      { name: 'Enderman', kind: 'Quái vật', levelRange: 'Lv 12–18', location: 'The End', coords: '-566, 20, -296', requirementOrHp: '4,500–9,000 HP', xpReward: '~28–40 XP/kill', dropsToCollect: 'Ender Pearl, Ender Armor, Enderman Pet', wikiTitle: 'Enderman' },
      { name: 'Zealot Bruiser', kind: 'Quái vật', levelRange: 'Lv 18–30', location: 'Bruiser Hideout', coords: '-610, 12, -280', requirementOrHp: '65,000 HP', xpReward: '~65 XP/kill', dropsToCollect: 'Summoning Eye, Enchanted Ender Pearl', wikiTitle: 'Zealot Bruiser' },
      { name: 'Ghost', kind: 'Quái vật', levelRange: 'Lv 35–60', location: 'Dwarven Mines (The Mist)', coords: '-52, 76, -15', requirementOrHp: '1,000,000 HP', xpReward: '~125+ XP/kill', dropsToCollect: 'Sorrow, Volta, Plasma, Ghostly Boots', wikiTitle: 'Ghost' },
    ],
    collectibleMaterials: [
      { item: 'Rotten Flesh', whereFrom: 'Crypt Ghoul & Revenant Slayer', purpose: 'Mở Zombie’s Heart → Reaper Mask', wikiTitle: 'Rotten Flesh' },
      { item: 'Ender Pearl', whereFrom: 'Enderman / Zealot ở The End', purpose: 'Mở AOTE, Absolute Ender Pearl & Enderman Pet', wikiTitle: 'Ender Pearl' },
      { item: 'Summoning Eye', whereFrom: 'Zealot & Zealot Bruiser', purpose: 'Bán Bazaar kiếm vốn nâng MP/Armor', wikiTitle: 'Summoning Eye' },
      { item: 'Sorrow', whereFrom: 'Ghost ở The Mist', purpose: 'Craft Sorrow Armor (Magic Find & True Defense)', wikiTitle: 'Sorrow' },
    ],
  },

  mining: {
    overview:
      'Mining là trụ cột kiếm tiền ổn định và mở khóa chỉ số Defense nền (+1–2 Def/cấp). Lộ trình chuẩn đi từ Deep Caverns → Dwarven Mines Commissions → Crystal Hollows (HOTM 7 + 4M/4M Powder) → Glacite Tunnels (nhanh nhất hiện tại để chạm Mining 60).',
    keyUnlocksByLevel: [
      { level: 1, label: 'Vào Gold Mine' },
      { level: 5, label: 'Vào Deep Caverns' },
      { level: 12, label: 'Mở Dwarven Mines & HOTM (bước ngoặt!)' },
      { level: 15, label: 'Mở Crystal Hollows (cùng HOTM 3)' },
      { level: 30, label: 'Đủ nền tảng rèn & cày Powder' },
      { level: 60, label: 'Max Mining (Defense nền cao)' },
    ],
    detailedRoadmap: [
      {
        levelRange: 'Lv 0–5',
        minLevel: 0,
        maxLevel: 5,
        title: 'Coal Mine & Gold Mine',
        goal: 'Lên nhanh Mining 5 mở Deep Caverns.',
        location: 'Hub Coal Mine → Gold Mine',
        coords: '-20, 72, -300',
        xpPerHour: '60k – 120k XP/h',
        whatToDo: [
          'Đào Coal, Iron và Gold để mở Collection sớm.',
          'Mua Promising Pickaxe (hoặc Iron/Golden Pickaxe + Efficiency V).',
        ],
        requiredGear: ['Iron/Golden Pickaxe (Eff V)', 'Miner Armor'],
        targetsToFarm: ['Coal Ore', 'Iron Ore', 'Gold Ore'],
      },
      {
        levelRange: 'Lv 5–12',
        minLevel: 5,
        maxLevel: 12,
        title: 'Deep Caverns & Mở Dwarven Mines',
        goal: 'Đạt Mining 12 và nộp nguyên liệu cho Rhys để vào Dwarven Mines.',
        location: 'Deep Caverns (Lapis / Diamond / Obsidian)',
        coords: '-22, 121, 16',
        xpPerHour: '150k – 280k XP/h',
        whatToDo: [
          'Đào Redstone/Lapis/Diamond ở các tầng dưới để vừa mở Collection vừa lên cấp.',
          'Lên Mining 12 gặp Rhys (Obsidian Sanctuary) nộp 10× Enchanted Iron/Redstone/Gold để mở cửa Dwarven Mines.',
          'Craft sớm Silverfish Pet (Cobblestone VI) lấy +30 Mining Wisdom.',
        ],
        requiredGear: ['Diamond Pickaxe / Pickonimbus 2000', 'Glacite Armor', 'Silverfish Pet'],
        targetsToFarm: ['Redstone Ore', 'Lapis Ore', 'Diamond & Obsidian'],
      },
      {
        levelRange: 'Lv 12–25',
        minLevel: 12,
        maxLevel: 25,
        title: 'Dwarven Mines & 4 Daily Commissions',
        goal: 'Đẩy HOTM 1 → 3 để mở cổng Crystal Hollows.',
        location: 'Dwarven Mines',
        coords: '-10, 201, -103',
        xpPerHour: '300k – 650k XP/h',
        whatToDo: [
          'Mỗi ngày làm ĐỦ 4 Daily Commissions (bonus XP gấp 2–3×).',
          'Mua Bandaged/Fractured Mithril Pickaxe ở Bubu (-10, 201, -103) rồi lên Mithril Drill SX-R226.',
          'Làm Puzzler & Fetchur hằng ngày nhận thêm Mithril Powder miễn phí.',
        ],
        requiredGear: ['Glacite Armor', 'Mithril Pickaxe / Pickonimbus', 'Silverfish Pet'],
        targetsToFarm: ['Mithril Ore', 'Titanium Ore', 'Goblin / Ice Walker Comm'],
      },
      {
        levelRange: 'Lv 25–40',
        minLevel: 25,
        maxLevel: 40,
        title: 'Crystal Hollows, HOTM 7 & Powder Mining',
        goal: 'Đạt HOTM 7 + tối thiểu 4M Mithril & 4M Gemstone Powder.',
        location: 'Crystal Hollows',
        coords: '512, 100, 512',
        xpPerHour: '800k – 1.5M XP/h',
        whatToDo: [
          'Làm Commissions kết hợp Nucleus Runs (+800–1,000 HOTM XP/run + cơ hội Divan’s Alloy!).',
          'Khi chạm HOTM 7, nâng max Great Explorer + Mole + Powder Buff → cầm Jungle Pickaxe đào hard stone mở rương Powder.',
          'Mở Royal Pigeon (mốc 500 Commissions) để trả quest ngay tại chỗ.',
        ],
        requiredGear: ['Sorrow Armor', 'Jungle Pickaxe (Powder) / Gemstone Gauntlet', 'Silverfish / Scatha Pet'],
        targetsToFarm: ['Hard Stone + Treasure Chests (Jungle)', 'Gemstone Veins (Ruby/Jade/Topaz)'],
      },
      {
        levelRange: 'Lv 40–60',
        minLevel: 40,
        maxLevel: 60,
        title: 'Glacite Tunnels Speedrun (Max XP/h)',
        goal: 'Cán mốc Mining 60 và cày Glacite Powder (HOTM 10).',
        location: 'Glacite Tunnels (Dwarven Base Camp)',
        coords: '0, 120, 225',
        xpPerHour: '1.8M – 3M+ XP/h',
        whatToDo: [
          'Làm Commissions liên tục tại Glacite Tunnels — tốc độ Mining XP/h cao nhất toàn game.',
          'Kết hợp đào Tungsten, Umber & Glacite để vừa up HOTM 10 vừa mở khóa đồ Endgame.',
          'Canh Mayor Cole (Mining Fiesta) để nhận gấp đôi drops & bứt phá Lv.60.',
        ],
        requiredGear: ['Armor of Divan', 'Titanium Drill DR-X655 (Compact X)', 'Legendary Silverfish Pet'],
        targetsToFarm: ['Tungsten', 'Umber', 'Glacite', 'Sus Scrap / Fossils'],
      },
    ],
    requiredItems: [
      { name: 'Pickonimbus 2000', slot: 'Công cụ', stage: 'Early', purpose: 'Mining Speed siêu cao, giá rẻ cho giai đoạn Lv.12–25.', howToGet: 'Rơi từ Nucleus Run / mua AH', estCost: '~300k–600k', wikiTitle: 'Pickonimbus 2000' },
      { name: 'Glacite Armor', slot: 'Giáp', stage: 'Early', purpose: 'Bộ giáp đào mỏ đầu game siêu rẻ.', howToGet: 'Ice Walker / AH', estCost: '~200k–400k', wikiTitle: 'Glacite Armor' },
      { name: 'Silverfish Pet', slot: 'Pet', stage: 'Early', purpose: '+30 Mining Wisdom & Haste III vĩnh viễn.', howToGet: 'Cobblestone VI hoặc AH', estCost: '~500k–2M', wikiTitle: 'Silverfish Pet' },
      { name: 'Mithril Drill SX-R226', slot: 'Công cụ', stage: 'Mid', purpose: 'Mở đường đúc Drill cấp cao tại The Forge.', howToGet: 'The Forge / AH', estCost: '~3M–5M', wikiTitle: 'Mithril Drill SX-R226' },
      { name: 'Sorrow Armor', slot: 'Giáp', stage: 'Mid', purpose: 'Giáp đào + Magic Find trung gian tốt nhất.', howToGet: 'Forge từ Sorrow (Ghost) / AH', estCost: '~20M–30M', wikiTitle: 'Sorrow Armor' },
      { name: 'Gemstone Gauntlet', slot: 'Công cụ', stage: 'Mid', purpose: 'Đào Gemstone & Powder tốt với chi phí vừa.', howToGet: 'Forge từ Flawless Ruby / AH', estCost: '~15M–25M', wikiTitle: 'Gemstone Gauntlet' },
      { name: 'Armor of Divan', slot: 'Giáp', stage: 'Late', purpose: 'Giáp đào mỏ Endgame tốt nhất toàn game.', howToGet: 'Forge từ Divan’s Fragment / AH', estCost: '~150M–250M', wikiTitle: 'Armor of Divan' },
    ],
    farmTargets: [
      { name: 'Mithril & Titanium', kind: 'Khối / Quặng', levelRange: 'Lv 12–30', location: 'Dwarven Mines', coords: '-10, 201, -103', requirementOrHp: 'Mining 12+', xpReward: '45–150 XP/block', dropsToCollect: 'Mithril, Refined Titanium, Mithril Powder', wikiTitle: 'Mithril' },
      { name: 'Hard Stone Chests', kind: 'Khối / Quặng', levelRange: 'Lv 25–45', location: 'Crystal Hollows (Jungle)', coords: '512, 100, 512', requirementOrHp: 'HOTM 7 khuyên dùng', xpReward: 'Powder + Sludge Juice', dropsToCollect: 'Mithril/Gemstone Powder, Sludge Juice', wikiTitle: 'Crystal Hollows' },
      { name: 'Gemstone Veins', kind: 'Khối / Quặng', levelRange: 'Lv 25–60', location: 'Crystal Hollows', coords: '512, 100, 512', requirementOrHp: 'Breaking Power 7+', xpReward: 'XP + 15M–40M c/h', dropsToCollect: 'Ruby, Jade, Topaz, Sapphire', wikiTitle: 'Gemstone' },
      { name: 'Tungsten / Umber / Glacite', kind: 'Khối / Quặng', levelRange: 'Lv 40–60', location: 'Glacite Tunnels', coords: '0, 120, 225', requirementOrHp: 'HOTM 7+ & Cold Res', xpReward: '1.8M–3M+ XP/h', dropsToCollect: 'Tungsten, Umber, Suspicious Scrap', wikiTitle: 'Glacite Tunnels' },
    ],
    collectibleMaterials: [
      { item: 'Enchanted Mithril', whereFrom: 'Dwarven Mines', purpose: 'Craft Drill, Equipment & mở Mithril Collection', wikiTitle: 'Enchanted Mithril' },
      { item: 'Refined Titanium', whereFrom: 'Rèn ở The Forge từ Titanium', purpose: 'Nguyên liệu nâng cấp Drill & Armor', wikiTitle: 'Refined Titanium' },
      { item: 'Flawless Ruby Gemstone', whereFrom: 'Crystal Hollows', purpose: 'Gắn Pristine/Fortune & craft Gemstone Gauntlet', wikiTitle: 'Flawless Ruby Gemstone' },
    ],
  },

  farming: {
    overview:
      'Farming là kỹ năng nhàn nhất, vừa tăng vĩnh viễn +2–5 Health và +4 Farming Fortune mỗi cấp vừa là máy in tiền AFK trên The Garden. Muốn lên Lv.60 nhanh nhất: farm Mushroom Superfarm bằng Fungi Cutter + Rabbit Pet.',
    keyUnlocksByLevel: [
      { level: 5, label: 'Mở The Garden (bước ngoặt!)' },
      { level: 25, label: 'Mặc Melon Armor' },
      { level: 30, label: 'Mặc Cropie Armor' },
      { level: 35, label: 'Mặc Squash Armor' },
      { level: 40, label: 'Mặc Fermento Armor (Endgame)' },
      { level: 50, label: 'Đổi Jacob’s Medal ở Anita để mở 51–60' },
    ],
    detailedRoadmap: [
      {
        levelRange: 'Lv 0–5',
        minLevel: 0,
        maxLevel: 5,
        title: 'Mở The Garden trong 10 phút',
        goal: 'Lên Farming 5 để rời khỏi Hub Farm và mở The Garden.',
        location: 'Hub Farm / The Barn',
        coords: '20, 71, -24',
        xpPerHour: '80k – 150k XP/h',
        whatToDo: [
          'Thu hoạch Wheat ở Hub Farm hoặc The Barn tới khi đủ Farming 5.',
          'Gặp NPC Sam tại The Garden để nhận Sam’s Scythe miễn phí.',
        ],
        requiredGear: ['Basic Hoe → Sam’s Scythe'],
        targetsToFarm: ['Wheat (Hub/Barn)'],
      },
      {
        levelRange: 'Lv 5–25',
        minLevel: 5,
        maxLevel: 25,
        title: 'Xây Mushroom Superfarm & Phục vụ Visitors',
        goal: 'Đạt Farming 25 (mở Melon Armor) với tốc độ XP cao nhất.',
        location: 'The Garden (Plot Mushroom)',
        coords: '0, 72, 0',
        xpPerHour: '400k – 850k XP/h',
        whatToDo: [
          'Dọn 3–5 Plot nối liền để xây hàng Mushroom dài (farm 1 phím di chuyển).',
          'Mua Fungi Cutter + Rabbit Pet (Epic/Legendary) để tối đa Farming Wisdom.',
          'Trả tất cả Garden Visitors giá rẻ để lấy cục Farming XP lớn + Copper.',
        ],
        requiredGear: ['Fungi Cutter (Cultivating)', 'Epic/Leg Rabbit Pet', 'Lotus Equipment (mua bằng Copper)'],
        targetsToFarm: ['Red & Brown Mushroom', 'Garden Visitors'],
      },
      {
        levelRange: 'Lv 25–35',
        minLevel: 25,
        maxLevel: 35,
        title: 'Nâng cấp Melon → Cropie → Squash Armor',
        goal: 'Tăng mạnh Fortune & thu thập Cropie/Squash tự rớt.',
        location: 'The Garden',
        coords: '0, 72, 0',
        xpPerHour: '700k – 1.1M XP/h',
        whatToDo: [
          'Mặc Melon Armor (Lv.25) + Rancher’s Boots chỉnh tốc độ chuẩn ~233 Speed cho Mushroom.',
          'Tích Cropie nâng Cropie Armor (Lv.30) rồi tích Squash lên Squash Armor (Lv.35).',
          'Gắn Dedication III và Harvesting VI lên Fungi Cutter.',
        ],
        requiredGear: ['Melon → Cropie → Squash Armor', 'Rancher’s Boots', 'Fungi Cutter (Cultivating X)'],
        targetsToFarm: ['Mushroom (Max XP)', 'Melon / Sugar Cane (khi cần tiền/Cropie)'],
      },
      {
        levelRange: 'Lv 35–50',
        minLevel: 35,
        maxLevel: 50,
        title: 'Fermento Armor & Giật Huy Chương Vàng Jacob',
        goal: 'Chạm Farming 50 và bắt đầu thắng Gold Medal ở Jacob’s Contest.',
        location: 'The Garden',
        coords: '0, 72, 0',
        xpPerHour: '1M – 1.4M XP/h',
        whatToDo: [
          'Lên Fermento Armor (Lv.40) + Mooshroom Cow/Elephant khi thi Jacob Contest.',
          'Đeo lại Rabbit Pet khi cày XP thuần ở Mushroom Superfarm.',
          'Dùng Copper đổi Lotus Equipment & Dedication IV tại SkyMart.',
        ],
        requiredGear: ['Fermento Armor + Rancher’s Boots', 'Rabbit Pet (XP) / Mooshroom Cow (Tiền)'],
        targetsToFarm: ['Mushroom Superfarm', 'Jacob’s Farming Contest'],
      },
      {
        levelRange: 'Lv 50–60',
        minLevel: 50,
        maxLevel: 60,
        title: 'Mở cap Lv.51–60 tại Anita & Max Farming',
        goal: 'Hoàn tất Farming 60 (+240 Farming Fortune nền!).',
        location: 'Hub Farm (Anita) / The Garden',
        coords: '20, 71, -24',
        xpPerHour: '1.1M – 1.4M+ XP/h',
        whatToDo: [
          'Nộp Gold Medal + Jacob’s Ticket cho Anita để mở từng cấp cap 51 → 60.',
          'Hoàn thành Crop Milestones & dồn Visitors vào kỳ Mayor Finnegan.',
        ],
        requiredGear: ['Maxed Fermento + Mossy', 'Fungi Cutter (Cultivating X)', 'Leg Rabbit Pet'],
        targetsToFarm: ['Mushroom (Max XP)', 'Melon (Max Coins)'],
      },
    ],
    requiredItems: [
      { name: 'Fungi Cutter', slot: 'Công cụ', stage: 'Early', purpose: 'Công cụ cày Farming XP nhanh nhất (Mushroom).', howToGet: 'SkyMart (Garden) hoặc AH', estCost: '~1M–3M', wikiTitle: 'Fungi Cutter' },
      { name: 'Rabbit Pet', slot: 'Pet', stage: 'Early', purpose: '+30 Farming Wisdom (vô địch cày XP).', howToGet: 'Raw Rabbit II hoặc AH', estCost: '~300k–1.5M', wikiTitle: 'Rabbit Pet' },
      { name: 'Rancher’s Boots', slot: 'Giáp', stage: 'Early', purpose: 'Chỉnh Speed chuẩn để không trượt hàng cây.', howToGet: 'Pumpkin XI hoặc AH', estCost: '~2.5M–4M', wikiTitle: 'Rancher’s Boots' },
      { name: 'Melon → Fermento Armor', slot: 'Giáp', stage: 'Mid', purpose: 'Chuỗi giáp Farming meta bắt buộc.', howToGet: 'Melon VII → Cropie → Squash → Fermento', estCost: '~5M → 45M', wikiTitle: 'Fermento Armor' },
      { name: 'Mooshroom Cow Pet', slot: 'Pet', stage: 'Late', purpose: 'Pet kiếm tiền Farming số 1 (rớt Mushroom miễn phí).', howToGet: 'Mushroom/Mycelium hoặc AH', estCost: '~15M–25M', wikiTitle: 'Mooshroom Cow Pet' },
      { name: 'Lotus Equipment', slot: 'Equipment', stage: 'Mid', purpose: 'Tăng mạnh Fortune theo số Visitors đã phục vụ.', howToGet: 'SkyMart (đổi bằng Copper)', estCost: 'Copper', wikiTitle: 'Lotus Equipment' },
    ],
    farmTargets: [
      { name: 'Wheat', kind: 'Cây trồng / Gỗ', levelRange: 'Lv 0–5', location: 'Hub Farm / Barn', coords: '20, 71, -24', requirementOrHp: 'Lv 0', xpReward: 'Mở The Garden', dropsToCollect: 'Wheat, Seed', wikiTitle: 'Wheat' },
      { name: 'Red/Brown Mushroom', kind: 'Cây trồng / Gỗ', levelRange: 'Lv 5–60', location: 'The Garden (Superfarm)', coords: '0, 72, 0', requirementOrHp: 'Fungi Cutter', xpReward: '600k–1.4M+ XP/h', dropsToCollect: 'Mushroom, Burrowing Spores (hiếm!)', wikiTitle: 'Mushroom' },
      { name: 'Melon', kind: 'Cây trồng / Gỗ', levelRange: 'Lv 25–60', location: 'The Garden', coords: '0, 72, 0', requirementOrHp: 'Melon Dicer', xpReward: 'Kiếm tiền số 1', dropsToCollect: 'Melon, Cropie/Fermento', wikiTitle: 'Melon' },
      { name: 'Garden Visitors', kind: 'Hoạt động', levelRange: 'Lv 5–60', location: 'The Garden', coords: '0, 72, 0', requirementOrHp: 'Nguyên liệu rẻ', xpReward: 'Cục XP lớn + Copper', dropsToCollect: 'Copper, Overgrown Grass (hiếm)', wikiTitle: 'Visitors' },
    ],
    collectibleMaterials: [
      { item: 'Copper', whereFrom: 'Phục vụ Visitors ở The Garden', purpose: 'Mua Lotus Equipment, Dedication, Turbo-Crop tại SkyMart', wikiTitle: 'Copper' },
      { item: 'Cropie / Squash / Fermento', whereFrom: 'Rớt ngẫu nhiên khi farm trên Garden', purpose: 'Nâng cấp chuỗi giáp Melon → Fermento', wikiTitle: 'Fermento' },
      { item: 'Burrowing Spores', whereFrom: 'Farm Mushroom trên Garden', purpose: 'Bán Bazaar lời hoặc craft đồ hiếm', wikiTitle: 'Burrowing Spores' },
    ],
  },

  foraging: {
    overview:
      'Foraging cộng +1–2 Strength mỗi cấp. Hiện tại con đường nhanh nhất là chặt Dark Oak ở The Park lên Foraging 12, sau đó sang đảo Galatea chặt Fig Log & Mangrove Log kết hợp Hina’s Chapters và Foraging Wisdom Boosters.',
    keyUnlocksByLevel: [
      { level: 1, label: 'Vào The Park (chặt Dark Oak)' },
      { level: 12, label: 'Vào đảo Galatea (bước ngoặt lớn!)' },
      { level: 30, label: 'Tối ưu Mangrove & Max HOTF Timber' },
      { level: 54, label: 'Max Foraging hiện tại' },
    ],
    detailedRoadmap: [
      {
        levelRange: 'Lv 0–5',
        minLevel: 0,
        maxLevel: 5,
        title: 'Oak Wood tại Hub / The Park',
        goal: 'Mở Oak Collection lấy Medium/Large Storage và qua The Park.',
        location: 'Hub Forest → The Park',
        coords: '-100, 72, -30',
        xpPerHour: '80k – 150k XP/h',
        whatToDo: ['Mua Jungle Axe trên AH (~100k) hoặc chặt Oak mở đường lên Dark Thicket.'],
        requiredGear: ['Jungle Axe', 'Young Dragon Armor'],
        targetsToFarm: ['Oak Wood'],
      },
      {
        levelRange: 'Lv 5–12',
        minLevel: 5,
        maxLevel: 12,
        title: 'Dark Oak tại The Park (Mở Galatea)',
        goal: 'Đạt Foraging 12 thật nhanh để sang đảo Galatea.',
        location: 'The Park (Dark Thicket)',
        coords: '-350, 108, -112',
        xpPerHour: '180k – 380k XP/h',
        whatToDo: [
          'Dùng Treecapitator + Ocelot Pet chặt thân cây Dark Oak 2×2.',
          'Kết hợp mở Dark Oak Collection lấy Armor of Growth & Sack.',
        ],
        requiredGear: ['Treecapitator', 'Ocelot Pet', 'Young Dragon Armor'],
        targetsToFarm: ['Dark Oak Wood (2×2)'],
      },
      {
        levelRange: 'Lv 12–22',
        minLevel: 12,
        maxLevel: 22,
        title: 'Đảo Galatea — Fig Log & Hina’s Chapters',
        goal: 'Chuyển sang gỗ mới có XP gấp 2.5× gỗ thường và mở Heart of the Forest.',
        location: 'Galatea (Fig area)',
        coords: '0, 100, 0',
        xpPerHour: '400k – 700k XP/h',
        whatToDo: [
          'Gặp Hina & làm Hina’s Chapters để nhận cục Foraging XP + Hunting XP + HOTF XP.',
          'Mua Foraging Wisdom Boosters trên Bazaar (~20k) gắn lên toàn bộ Equipment.',
        ],
        requiredGear: ['Fig Axe', 'Canopy Armor', 'Ocelot Pet', 'Wisdom Boosters'],
        targetsToFarm: ['Fig Log (+15 XP/log)', 'Hina’s Chapters'],
      },
      {
        levelRange: 'Lv 22–38',
        minLevel: 22,
        maxLevel: 38,
        title: 'Nâng cấp Timber & Fig Armor',
        goal: 'Hạ cả cây chỉ trong 1–2 nhát chặt.',
        location: 'Galatea',
        coords: '0, 100, 0',
        xpPerHour: '650k – 950k XP/h',
        whatToDo: ['Đẩy chỉ số Timber trong Heart of the Forest và mặc Fig Armor.'],
        requiredGear: ['Fig Axe (Toil)', 'Fig Armor', 'Leg Ocelot Pet'],
        targetsToFarm: ['Fig Log', 'Mangrove Log'],
      },
      {
        levelRange: 'Lv 38–54',
        minLevel: 38,
        maxLevel: 54,
        title: 'Mangrove Speedrun tới Lv.54',
        goal: 'Tối đa hóa Foraging XP/h trên bãi Mangrove.',
        location: 'Galatea (Mangrove)',
        coords: '0, 100, 0',
        xpPerHour: '850k – 1.2M+ XP/h',
        whatToDo: ['Chặt Mangrove (+20 XP/log) với full Wisdom stack + canh Mayor Derpy nếu muốn tiết kiệm giờ cày.'],
        requiredGear: ['Fig/Mangrove Axe', 'Fig Armor', 'Leg Ocelot Pet', 'Full Wisdom Boosters'],
        targetsToFarm: ['Mangrove Log (+20 XP/log)'],
      },
    ],
    requiredItems: [
      { name: 'Treecapitator', slot: 'Công cụ', stage: 'Early', purpose: 'Hạ nhiều block gỗ cùng lúc ở The Park.', howToGet: 'Obsidian VIII hoặc AH', estCost: '~2M–3M', wikiTitle: 'Treecapitator' },
      { name: 'Ocelot Pet', slot: 'Pet', stage: 'Early', purpose: '+30 Foraging Wisdom ổn định nhất.', howToGet: 'Jungle Wood IX hoặc AH', estCost: '~300k–1.5M', wikiTitle: 'Ocelot Pet' },
      { name: 'Young Dragon Armor', slot: 'Giáp', stage: 'Early', purpose: 'Tăng max Speed chạy giữa các cây.', howToGet: 'The End / AH', estCost: '~2M–4M', wikiTitle: 'Young Dragon Armor' },
      { name: 'Foraging Wisdom Boosters', slot: 'Equipment', stage: 'Mid', purpose: 'Cộng trực tiếp Wisdom cho Foraging khi gắn vào Equipment.', howToGet: 'Bazaar (/bz)', estCost: '~20k/cái', wikiTitle: 'Foraging' },
      { name: 'Fig Axe & Canopy/Fig Armor', slot: 'Công cụ/Giáp', stage: 'Mid', purpose: 'Trang bị chuyên dụng trên đảo Galatea.', howToGet: 'Galatea progression', estCost: 'Craft trên Galatea', wikiTitle: 'Galatea' },
    ],
    farmTargets: [
      { name: 'Dark Oak Wood', kind: 'Cây trồng / Gỗ', levelRange: 'Lv 5–12', location: 'The Park', coords: '-350, 108, -112', requirementOrHp: 'Lv 1', xpReward: '180k–380k XP/h', dropsToCollect: 'Dark Oak Log (Armor of Growth)', wikiTitle: 'Dark Oak Wood' },
      { name: 'Fig Log', kind: 'Cây trồng / Gỗ', levelRange: 'Lv 12–35', location: 'Galatea', coords: '0, 100, 0', requirementOrHp: 'Foraging 12+', xpReward: '+15 XP/log', dropsToCollect: 'Fig Log, HOTF XP', wikiTitle: 'Galatea' },
      { name: 'Mangrove Log', kind: 'Cây trồng / Gỗ', levelRange: 'Lv 30–54', location: 'Galatea', coords: '0, 100, 0', requirementOrHp: 'Timber cao', xpReward: '+20 XP/log', dropsToCollect: 'Mangrove Log', wikiTitle: 'Galatea' },
    ],
    collectibleMaterials: [
      { item: 'Oak Wood', whereFrom: 'Hub / The Park', purpose: 'Mở Medium/Large Storage cho Minion', wikiTitle: 'Oak Wood' },
      { item: 'Dark Oak Wood', whereFrom: 'The Park', purpose: 'Mở Armor of Growth & Foraging Sack', wikiTitle: 'Dark Oak Wood' },
      { item: 'Fig & Mangrove Log', whereFrom: 'Galatea', purpose: 'Craft đồ Galatea & cày HOTF', wikiTitle: 'Galatea' },
    ],
  },

  fishing: {
    overview:
      'Fishing cộng +2–5 Health mỗi cấp. Nguyên tắc vàng: chạm 100% Sea Creature Chance trước → đẩy Fishing Speed sát cap (300 nước / 350 Lava) → dồn phần dư vào Double Hook & Fishing Wisdom. Mốc bùng nổ là Fishing 27 (Lava Fishing ở Crimson Isle).',
    keyUnlocksByLevel: [
      { level: 10, label: 'Challenging Rod & câu Backwater Bayou hiệu quả' },
      { level: 18, label: 'Mở đường Rod of Legends / Shark Scale' },
      { level: 24, label: 'Mặc Shark Scale Armor' },
      { level: 27, label: 'Mở Lava Fishing tại Crimson Isle (bước ngoặt!)' },
      { level: 45, label: 'Mặc Magma Lord Armor (Endgame)' },
      { level: 50, label: 'Max Fishing' },
    ],
    detailedRoadmap: [
      {
        levelRange: 'Lv 0–10',
        minLevel: 0,
        maxLevel: 10,
        title: 'Khởi động ở Backwater Bayou / Minion',
        goal: 'Bỏ qua giai đoạn câu chậm bằng Hotspot ở Backwater Bayou.',
        location: 'Backwater Bayou',
        coords: '-22, 72, 16',
        xpPerHour: '80k – 180k XP/h',
        whatToDo: [
          'Ném phao vào đúng vòng Hotspot ở Backwater Bayou.',
          'Gặp NPC Roddy gắn Hook/Line/Sinker rẻ đầu tiên.',
          'Có thể đặt 2–4 Clay/Fishing Minion để kéo thụ động qua Lv.10–15.',
        ],
        requiredGear: ['Starter Rod → Winter/Challenging Rod', 'Angler Armor', 'Common Squid/Ammonite'],
        targetsToFarm: ['Backwater Bayou Hotspot', 'Clay/Fishing Minion'],
      },
      {
        levelRange: 'Lv 10–18',
        minLevel: 10,
        maxLevel: 18,
        title: 'Tối ưu Hotspot & Mồi câu',
        goal: 'Tăng dần Sea Creature Chance lên 60–80%.',
        location: 'Backwater Bayou / The Park (Mưa)',
        coords: '-22, 72, 16',
        xpPerHour: '180k – 350k XP/h',
        whatToDo: [
          'Gắn Hotspot Hook + Hotspot Sinker tại NPC Roddy.',
          'Nếu bật mưa ở The Park, câu Squid kiếm Ink Sac mở Bait Ring.',
        ],
        requiredGear: ['Challenging Rod (Expertise)', 'Salmon Armor', 'Ammonite/Squid Pet'],
        targetsToFarm: ['Sea Walker / Night Squid', 'Hotspot Sea Creatures'],
      },
      {
        levelRange: 'Lv 18–27',
        minLevel: 18,
        maxLevel: 27,
        title: 'Spider’s Den (Mưa) & Mayor Marina',
        goal: 'Chạm mốc Fishing 27 để vào Lava Fishing tại Crimson Isle.',
        location: 'Spider’s Den / Jerry’s Workshop',
        coords: '-190, 74, -270',
        xpPerHour: '400k – 750k XP/h',
        whatToDo: [
          'Mặc Shark Scale Armor + Finwave (Reforge Snowy) + Rod of the Sea.',
          'Tận dụng Fishing Festival (Mayor Marina: +15 SCC, +50 Wisdom) để nhảy cấp nhanh.',
          'Cài Autopet: On Cast → Ammonite/Dolphin; On Enter Combat → Squid (+30 Wisdom).',
        ],
        requiredGear: ['Rod of the Sea', 'Shark Scale Armor', 'Finwave Equipment', 'Dolphin/Ammonite ↔ Squid'],
        targetsToFarm: ['Great White Shark (Marina)', 'Yeti (Winter)', 'Sea Emperor'],
      },
      {
        levelRange: 'Lv 27–45',
        minLevel: 27,
        maxLevel: 45,
        title: 'Lava Fishing tại Crimson Isle',
        goal: 'Kinh nghiệm & tiền tăng vọt gấp 2–3 lần câu nước.',
        location: 'Crimson Isle (Lava Hotspot)',
        coords: '-360, 80, -720',
        xpPerHour: '900k – 1.5M XP/h',
        whatToDo: [
          'Đẩy 100% SCC & 350 Fishing Speed trên Starter Lava Rod → Magma Rod → Inferno Rod.',
          'Kết hợp câu barn fishing hoặc solo hotspot với Autopet đổi Squid khi giết mob.',
        ],
        requiredGear: ['Magma/Inferno Rod (Expertise X, Flash)', 'Slug/Moogma Armor', 'Flying Fish ↔ Squid'],
        targetsToFarm: ['Lava Blaze', 'Magma Slug', 'Pyroclastic Worm', 'Thunder'],
      },
      {
        levelRange: 'Lv 45–50',
        minLevel: 45,
        maxLevel: 50,
        title: 'Magma Lord Endgame & Max Fishing 50',
        goal: 'Hoàn tất Fishing 50 & săn Lord Jawbus.',
        location: 'Crimson Isle',
        coords: '-360, 80, -720',
        xpPerHour: '1.3M – 1.8M+ XP/h',
        whatToDo: ['Mặc Magma Lord (Submerged, Bobbin’ Time) + Hellfire Rod săn Thunder & Lord Jawbus.'],
        requiredGear: ['Hellfire Rod', 'Magma Lord Armor', 'Mythic Flying Fish ↔ Squid'],
        targetsToFarm: ['Thunder', 'Lord Jawbus (drop Radioactive Vial)'],
      },
    ],
    requiredItems: [
      { name: 'Rod of the Sea', slot: 'Cần câu', stage: 'Mid', purpose: 'Cần câu nước meta (trước khi lên Lava).', howToGet: 'Craft nâng cấp hoặc AH', estCost: '~5M–8M', wikiTitle: 'Rod of the Sea' },
      { name: 'Shark Scale Armor', slot: 'Giáp', stage: 'Mid', purpose: 'Giáp câu nước chuẩn (chống mất SCC).', howToGet: 'Shark Fins (Marina) + Sponge', estCost: '~6M–10M', wikiTitle: 'Shark Scale Armor' },
      { name: 'Ammonite Pet', slot: 'Pet', stage: 'Mid', purpose: 'Scale SCC & FS theo tổng Mining + Fishing Lv.', howToGet: 'Forge (Helix Fossil) / AH', estCost: '~5M–12M', wikiTitle: 'Ammonite Pet' },
      { name: 'Squid Pet', slot: 'Pet', stage: 'Early', purpose: '+30 Fishing Wisdom qua Autopet khi giết mob.', howToGet: 'Câu cá hoặc AH', estCost: '~500k–3M', wikiTitle: 'Squid Pet' },
      { name: 'Expertise Enchantment', slot: 'Enchant', stage: 'Early', purpose: '+2 → +20 Fishing Wisdom & +SCC trên cần.', howToGet: 'Elizabeth Bits Shop (4,000 Bits)', estCost: '~5M–8M', wikiTitle: 'Expertise Enchantment' },
      { name: 'Magma Lord Armor', slot: 'Giáp', stage: 'Endgame', purpose: 'Giáp Lava Fishing mạnh nhất game.', howToGet: 'Lord Jawbus / Thunder / AH', estCost: '~120M+', wikiTitle: 'Magma Lord Armor' },
    ],
    farmTargets: [
      { name: 'Backwater Bayou Hotspots', kind: 'Hoạt động', levelRange: 'Lv 0–18', location: 'Backwater Bayou', coords: '-22, 72, 16', requirementOrHp: 'Hook/Sinker Roddy', xpReward: '120k–350k XP/h', dropsToCollect: 'Raw Fish, Sponge, Bayou drops', wikiTitle: 'Backwater Bayou' },
      { name: 'Night Squid', kind: 'Sea Creature', levelRange: 'Lv 10–27', location: 'The Park (Rain)', coords: '-330, 75, -60', requirementOrHp: 'Dark Bait + Squid Pet', xpReward: 'XP ổn + Ink Sac', dropsToCollect: 'Ink Sac (Bait Ring)', wikiTitle: 'Night Squid' },
      { name: 'Great White Shark', kind: 'Sea Creature', levelRange: 'Lv 24+', location: 'Fishing Festival', coords: 'Hub / Bayou', requirementOrHp: 'Mayor Marina', xpReward: 'Rất nhiều XP', dropsToCollect: 'Shark Tooth, Megalodon Pet', wikiTitle: 'Great White Shark' },
      { name: 'Thunder & Lord Jawbus', kind: 'Sea Creature', levelRange: 'Lv 36–50', location: 'Crimson Isle', coords: '-360, 80, -720', requirementOrHp: 'Lava Fishing 36+/45+', xpReward: 'XP & Coins khủng', dropsToCollect: 'Thunder Shards, Radioactive Vial', wikiTitle: 'Lord Jawbus' },
    ],
    collectibleMaterials: [
      { item: 'Ink Sac', whereFrom: 'Squid / Night Squid ở The Park', purpose: 'Craft Bait Ring & Dark Bait', wikiTitle: 'Ink Sac' },
      { item: 'Sponge', whereFrom: 'Câu cá / Fishing Festival', purpose: 'Craft Sponge → Shark Scale Armor', wikiTitle: 'Sponge' },
      { item: 'Magmafish', whereFrom: 'Lava Fishing Crimson Isle', purpose: 'Nâng cấp Lava Rod & Trophy Fishing', wikiTitle: 'Magmafish' },
    ],
  },

  hunting: {
    overview:
      'Hunting (Max Lv.50) nằm trên đảo Galatea (cần Foraging 12). Kỹ năng này tăng chỉ số Tracking và mở khóa Attributes mới qua Fusion Machine. Cách lên nhanh nhất là làm chuỗi Hina’s Chapters tại Moonglade Marsh rồi lên Torrhus Canyon.',
    keyUnlocksByLevel: [
      { level: 1, label: 'Mở hướng dẫn Hina & David (Galatea)' },
      { level: 15, label: 'Săn hiệu quả tại Moonglade Marsh' },
      { level: 35, label: 'Mở bãi săn Torrhus Canyon' },
      { level: 50, label: 'Max Hunting & tối đa Attributes' },
    ],
    detailedRoadmap: [
      {
        levelRange: 'Lv 0–10',
        minLevel: 0,
        maxLevel: 10,
        title: 'Nhập môn Hunting với Hina & David',
        goal: 'Mở dụng cụ bắt Shard & làm quen Fusion Machine.',
        location: 'Galatea (Khu Hina & David)',
        coords: '0, 100, 0',
        xpPerHour: '200k – 350k XP/h',
        whatToDo: [
          'Đạt Foraging 12 để vào đảo Galatea (/warp galatea).',
          'Nói chuyện Hina & David để nhận Hunting Trap & hướng dẫn săn Shard cơ bản.',
        ],
        requiredGear: ['Hunting Trap cơ bản', 'Canopy Armor'],
        targetsToFarm: ['Shards cơ bản gần khu Hina'],
      },
      {
        levelRange: 'Lv 10–25',
        minLevel: 10,
        maxLevel: 25,
        title: 'Hoàn thành Hina’s Chapters (Giai đoạn 1)',
        goal: 'Lấy cục Hunting XP, Foraging XP và HOTF XP cùng lúc.',
        location: 'Moonglade Marsh (Galatea)',
        xpPerHour: '400k – 650k XP/h',
        whatToDo: [
          'Bám sát nhiệm vụ Hina’s Chapters tại Moonglade Marsh.',
          'Bỏ các Shard trùng vào Fusion Machine để mở khóa Attribute mới.',
        ],
        requiredGear: ['Hunting Trap nâng cấp', 'Hunting gear cơ bản'],
        targetsToFarm: ['Moonglade Marsh Shards'],
      },
      {
        levelRange: 'Lv 25–35',
        minLevel: 25,
        maxLevel: 35,
        title: 'Tối ưu Tracking & Fusion Attributes',
        goal: 'Đẩy chỉ số Tracking cao để bắt Shard hiếm nhanh hơn.',
        location: 'Moonglade Marsh (Galatea)',
        xpPerHour: '550k – 800k XP/h',
        whatToDo: ['Ưu tiên mở & nâng cấp các Attribute tăng Tracking và tốc độ săn.'],
        requiredGear: ['Full Hunting gear + Equipment có Attributes'],
        targetsToFarm: ['Shard hiếm tại Moonglade Marsh'],
      },
      {
        levelRange: 'Lv 35–45',
        minLevel: 35,
        maxLevel: 45,
        title: 'Bãi săn Torrhus Canyon',
        goal: 'Chuyển lên khu vực cấp cao để tối đa XP/giờ.',
        location: 'Torrhus Canyon (Galatea)',
        xpPerHour: '700k – 950k XP/h',
        whatToDo: ['Thiết lập vòng lặp đặt Trap & thu Shard tại Torrhus Canyon.'],
        requiredGear: ['Hunting gear nâng cấp + Booster Cookie'],
        targetsToFarm: ['Torrhus Canyon Shards'],
      },
      {
        levelRange: 'Lv 45–50',
        minLevel: 45,
        maxLevel: 50,
        title: 'Max Hunting 50 & Hoàn thiện Attributes',
        goal: 'Chạm Lv.50 và tối ưu toàn bộ Attributes hữu ích cho Combat/Mining/Foraging.',
        location: 'Torrhus Canyon + Fusion Machine',
        xpPerHour: '850k – 1M+ XP/h',
        whatToDo: ['Kết hợp Mayor Derpy (+50% XP) để bứt phá nốt 5 cấp cuối.'],
        requiredGear: ['Max Hunting Setup + Fusion Machine'],
        targetsToFarm: ['Torrhus Canyon Shards (hiếm)'],
      },
    ],
    requiredItems: [
      { name: 'Hunting Traps', slot: 'Công cụ', stage: 'Early', purpose: 'Dụng cụ chính để bắt Shards.', howToGet: 'Nhận/mua từ David (Galatea)', estCost: 'Progression', wikiTitle: 'Hunting' },
      { name: 'Canopy / Hunting Gear', slot: 'Giáp', stage: 'Early', purpose: 'Tăng chỉ số sinh tồn & Tracking trên Galatea.', howToGet: 'Galatea progression', estCost: 'Progression', wikiTitle: 'Galatea' },
      { name: 'Fusion Machine', slot: 'Tiện ích', stage: 'Mid', purpose: 'Ghép Shards dư mở khóa Attributes mạnh.', howToGet: 'Đảo Galatea', estCost: 'Miễn phí', wikiTitle: 'Galatea' },
      { name: 'Booster Cookie & God Potion', slot: 'Buff', stage: 'Early', purpose: '+25 Wisdom & tăng tốc di chuyển.', howToGet: 'Bazaar / Elizabeth', estCost: 'Biến động', wikiTitle: 'Booster Cookie' },
    ],
    farmTargets: [
      { name: 'Galatea Basic Shards', kind: 'Shard', levelRange: 'Lv 0–15', location: 'Galatea', coords: '0, 100, 0', requirementOrHp: 'Foraging 12+', xpReward: '200k–400k XP/h', dropsToCollect: 'Basic Shards', wikiTitle: 'Galatea' },
      { name: 'Moonglade Marsh Shards', kind: 'Shard', levelRange: 'Lv 15–35', location: 'Moonglade Marsh', requirementOrHp: 'Hina’s Chapters', xpReward: '450k–750k XP/h', dropsToCollect: 'Marsh Shards + HOTF XP', wikiTitle: 'Hina' },
      { name: 'Torrhus Canyon Shards', kind: 'Shard', levelRange: 'Lv 35–50', location: 'Torrhus Canyon', requirementOrHp: 'Tracking cao', xpReward: '700k–1M+ XP/h', dropsToCollect: 'Canyon Shards (hiếm)', wikiTitle: 'Galatea' },
    ],
    collectibleMaterials: [
      { item: 'Shards (Các loại)', whereFrom: 'Moonglade Marsh & Torrhus Canyon', purpose: 'Ghép trong Fusion Machine mở Attributes', wikiTitle: 'Galatea' },
      { item: 'Hina’s Chapter Rewards', whereFrom: 'Chuỗi nhiệm vụ Hina', purpose: 'Cục Hunting XP, Foraging XP & HOTF XP', wikiTitle: 'Hina' },
    ],
  },

  enchanting: {
    overview: 'Skill dễ max 60 nhất toàn game: chỉ tốn 2–5 phút/ngày trên Experimentation Table kèm Guardian Pet, vừa tăng Intelligence/Ability Damage vừa rớt sách T6/T7 bán cực lời.',
    keyUnlocksByLevel: [
      { level: 10, label: 'Mở công thức Experimentation Table' },
      { level: 25, label: 'Mở Ultrasequencer' },
      { level: 36, label: 'Dùng được hầu hết sách enchant mạnh (Soul Eater, Legion...)' },
      { level: 60, label: 'Max Enchanting' },
    ],
    detailedRoadmap: [
      { levelRange: 'Lv 0–10', minLevel: 0, maxLevel: 10, title: 'Mở khóa Experimentation Table', goal: 'Lên Enchanting 10 trong 5 phút.', location: 'Hub Library / Private Island', coords: '-35, 70, -110', xpPerHour: '5 phút xong', whatToDo: ['Dùng Grand EXP Bottle enchant đồ cơ bản vài lần là đủ Lv.10.', 'Craft & đặt Experimentation Table trên đảo.'], requiredGear: ['Enchanting Table + Bookshelves', 'Grand EXP Bottle'], targetsToFarm: ['Enchant đồ thường'] },
      { levelRange: 'Lv 10–25', minLevel: 10, maxLevel: 25, title: '1 lượt Experimentation mỗi ngày', goal: 'Lên đều 1–2 cấp/ngày, kéo kèm Taming.', location: 'Private Island', xpPerHour: '1.5M+ XP/ngày (2 phút)', whatToDo: ['Chơi Chronomatron trước để lấy thêm lượt lật cho Superpairs.', 'Luôn đeo Guardian Pet trước khi nhấn Start!'], requiredGear: ['Experimentation Table', 'Epic Guardian Pet'], targetsToFarm: ['Chronomatron', 'Superpairs'] },
      { levelRange: 'Lv 25–40', minLevel: 25, maxLevel: 40, title: 'Mở Ultrasequencer & Reset lượt', goal: 'Bắt đầu săn sách T6 giá trị.', location: 'Private Island', xpPerHour: '2.5M+ XP/ngày (4 phút)', whatToDo: ['Dùng Bits/EXP reset tối đa 3 lượt mỗi ngày nếu có Booster Cookie.'], requiredGear: ['Legendary Guardian Pet', 'Grand/Titanic EXP Bottle'], targetsToFarm: ['Ultrasequencer', 'Superpairs'] },
      { levelRange: 'Lv 40–60', minLevel: 40, maxLevel: 60, title: 'Săn sách T7 & Max Enchanting 60', goal: 'Hoàn tất Lv.60 + kiếm tiền từ sách T7.', location: 'Private Island', xpPerHour: '3M–5M+ XP/ngày (5 phút)', whatToDo: ['Nâng Guardian lên Mythic nếu muốn tăng cơ hội trúng sách T7 trong Superpairs.'], requiredGear: ['Mythic Guardian Pet', 'Titanic EXP Bottle', 'Booster Cookie'], targetsToFarm: ['Metaphysical Superpairs'] },
    ],
    requiredItems: [
      { name: 'Experimentation Table', slot: 'Tiện ích', stage: 'Early', purpose: 'Nguồn Enchanting XP chính (2–5 phút/ngày).', howToGet: 'Craft (Enchanting X)', estCost: '~50k coins', wikiTitle: 'Experimentation Table' },
      { name: 'Guardian Pet', slot: 'Pet', stage: 'Early', purpose: '+30% Enchanting XP & thêm cơ hội T7 ở Mythic.', howToGet: 'AH / Sea Guardian', estCost: '~500k–15M', wikiTitle: 'Guardian Pet' },
      { name: 'Grand Experience Bottle', slot: 'Tiêu hao', stage: 'Early', purpose: 'Trả phí lượt chơi Experimentation giá rẻ.', howToGet: 'Lapis V / Bazaar', estCost: '~5k/chai', wikiTitle: 'Grand Experience Bottle' },
    ],
    farmTargets: [
      { name: 'Chronomatron & Ultrasequencer', kind: 'Hoạt động', levelRange: 'Lv 10–60', location: 'Private Island', requirementOrHp: 'Lv 10+/25+', xpReward: 'Thêm lượt lật Superpairs', dropsToCollect: 'Bonus clicks', wikiTitle: 'Experimentation Table' },
      { name: 'Superpairs', kind: 'Hoạt động', levelRange: 'Lv 10–60', location: 'Private Island', requirementOrHp: 'Lv 10+', xpReward: '2M–5M+ XP/ngày', dropsToCollect: 'Sách T6/T7 (Sharp VII, Growth VII...)', wikiTitle: 'Experimentation Table' },
    ],
    collectibleMaterials: [
      { item: 'Grand/Titanic EXP Bottle', whereFrom: 'Lapis Collection / Bazaar', purpose: 'Kích hoạt lượt Experimentation Table', wikiTitle: 'Titanic Experience Bottle' },
      { item: 'T6/T7 Enchanted Books', whereFrom: 'Superpairs', purpose: 'Dùng hoặc bán AH kiếm hàng chục triệu coins', wikiTitle: 'Experimentation Table' },
    ],
  },

  alchemy: {
    overview: 'Skill nhanh nhất toàn game: có thể lên 0 → 50 chỉ trong 25–40 phút bằng Auto-Brewer. Tuyệt đối chờ Mayor Derpy (+50% XP) và Spider Slayer 8 (+10 Wisdom) để tiết kiệm 35–40% chi phí, đồng thời đeo 3 con Sheep Pet bán lại Lv.100 gỡ vốn!',
    keyUnlocksByLevel: [
      { level: 1, label: 'Pha Potion cơ bản' },
      { level: 25, label: 'Tăng thời lượng God/Potion' },
      { level: 50, label: 'Max Alchemy (+86 Intelligence nền)' },
    ],
    detailedRoadmap: [
      { levelRange: 'Lv 0–15', minLevel: 0, maxLevel: 15, title: 'Không vội — Gom nguyên liệu giá rẻ', goal: 'Để dành tiền cho Magical Power & Armor trước.', location: 'The Garden / Bazaar', xpPerHour: 'Chưa ưu tiên', whatToDo: ['Đặt buy order Enchanted Sugar Cane khi giá thấp hoặc tự farm trên Garden.'], requiredGear: ['Không yêu cầu'], targetsToFarm: ['Tích trữ Enchanted Sugar Cane'] },
      { levelRange: 'Lv 15–30', minLevel: 15, maxLevel: 30, title: 'Dựng Auto-Brewer 3–6 giàn', goal: 'Chuẩn bị sẵn trước ngày Mayor Derpy nhậm chức.', location: 'Private Island', xpPerHour: 'Chuẩn bị 10 phút', whatToDo: ['Xây Auto-Brewer nối hopper + Brewing Stand + rương chứa nước.', 'Mua 3 con Sheep/Parrot Pet Lv.1 (2 con gắn Exp Share).'], requiredGear: ['Auto-Brewer', '3× Sheep Pet (2× Exp Share)'], targetsToFarm: ['Enchanted Sugar Cane + Glowstone'] },
      { levelRange: 'Lv 30–50', minLevel: 30, maxLevel: 50, title: 'Bứt phá Lv.50 trong kỳ Derpy', goal: 'Hoàn tất Alchemy 50 trong 25–40 phút & gỡ vốn bằng Pet.', location: 'Private Island', xpPerHour: '12M – 25M+ XP/h', whatToDo: ['Pha Speed/Weakness Potion + thêm Enchanted Glowstone Dust (tăng giá bán NPC).', 'Nhặt Potion khi đang đeo 1 Sheep chính + 2 Sheep Exp Share.', 'Bán Potion cho NPC & bán 3 con Sheep Lv.100 lên AH.'], requiredGear: ['Spider Slayer 8', 'Mayor Derpy', 'Booster Cookie', '3× Sheep Pet'], targetsToFarm: ['Brewing Stand (Auto-Brewer)'] },
    ],
    requiredItems: [
      { name: 'Enchanted Sugar Cane', slot: 'Nguyên liệu', stage: 'Mid', purpose: 'Cho lượng Alchemy XP/coin rẻ & ổn định nhất.', howToGet: 'Bazaar / The Garden', estCost: 'Biến động BZ', wikiTitle: 'Enchanted Sugar Cane' },
      { name: 'Sheep Pet (×3)', slot: 'Pet', stage: 'Mid', purpose: 'Nuôi từ Lv.1 → 100 rồi bán AH gỡ vốn.', howToGet: 'Mutton VII / AH', estCost: '~3M–5M/con', wikiTitle: 'Sheep Pet' },
      { name: 'Exp Share (×2)', slot: 'Pet Item', stage: 'Mid', purpose: 'Nhân đôi tốc độ kéo cấp Pet phụ.', howToGet: 'AH / Exp Share Core', estCost: '~1M–2M/cái', wikiTitle: 'Exp Share' },
    ],
    farmTargets: [
      { name: 'Speed Potion (E. Sugar Cane)', kind: 'Hoạt động', levelRange: 'Lv 15–50', location: 'Private Island', requirementOrHp: 'Auto-Brewer', xpReward: '15,000+ XP/lọ (chưa buff)', dropsToCollect: 'Bán NPC lấy lại vốn', wikiTitle: 'Alchemy' },
      { name: 'Weakness Potion (E. Ferm. Spider Eye)', kind: 'Hoạt động', levelRange: 'Lv 15–50', location: 'Private Island', requirementOrHp: 'Auto-Brewer', xpReward: 'Tương đương Sugar Cane (check giá rẻ hơn)', dropsToCollect: 'Bán NPC lấy lại vốn', wikiTitle: 'Alchemy' },
    ],
    collectibleMaterials: [
      { item: 'Enchanted Sugar Cane', whereFrom: 'Bazaar / Garden', purpose: 'Nguyên liệu chính lên Alchemy 50', wikiTitle: 'Enchanted Sugar Cane' },
      { item: 'Enchanted Glowstone Dust', whereFrom: 'Crimson Isle / Bazaar', purpose: 'Tăng cấp Potion để bán NPC lời hơn', wikiTitle: 'Enchanted Glowstone Dust' },
    ],
  },

  taming: {
    overview: 'Taming tăng +1 Pet Luck mỗi cấp và tự động lên song song khi bạn đeo Pet cày các Skill khác (nhanh nhất qua Experimentation Table + Alchemy). Để mở Lv.51–60, nộp 10 Pet chỉ định cho George tại Hub.',
    keyUnlocksByLevel: [
      { level: 20, label: 'Tự động lên khi cày Combat/Mining' },
      { level: 50, label: 'Max cơ bản (+50 Pet Luck)' },
      { level: 60, label: 'Nộp 10 Pet cho George (Hub)' },
    ],
    detailedRoadmap: [
      { levelRange: 'Lv 0–25', minLevel: 0, maxLevel: 25, title: 'Không bao giờ để trống slot Pet', goal: 'Lên tự nhiên khi làm Quest & Mining.', location: 'Mọi đảo', xpPerHour: 'Tự động', whatToDo: ['Đeo đúng Pet theo Skill đang cày + gắn Exp Boost mua ở Zog.'], requiredGear: ['Wolf / Silverfish / Rabbit Pet'], targetsToFarm: ['Cày Skill bình thường'] },
      { levelRange: 'Lv 25–50', minLevel: 25, maxLevel: 50, title: 'Kéo siêu tốc bằng Enchanting & Alchemy', goal: 'Chạm Taming 50 mà không cần cày riêng.', location: 'Private Island', xpPerHour: '2M–6M+ XP/h (song song)', whatToDo: ['Chơi Experimentation Table với Guardian Pet + pha Alchemy với 3 Sheep Pet.'], requiredGear: ['Guardian Pet', '3× Sheep Pet', 'Exp Share'], targetsToFarm: ['Experimentation Table', 'Auto-Brewer'] },
      { levelRange: 'Lv 50–60', minLevel: 50, maxLevel: 60, title: 'Mở khóa Cap 51–60 tại George', goal: 'Mở từng cấp +1 tới tối đa Lv.60.', location: 'Hub Pet Care (George)', coords: '22, 74, -59', xpPerHour: 'Theo tiến độ nộp Pet', whatToDo: ['Chuẩn bị 10 Pet hiếm theo yêu cầu George rồi nộp để mở từng mốc.'], requiredGear: ['10 Pet theo danh sách George'], targetsToFarm: ['NPC George (Hub)'] },
    ],
    requiredItems: [
      { name: 'Pet Exp Boost Items', slot: 'Pet Item', stage: 'Early', purpose: '+20–50% XP cho Pet → tăng tốc Taming.', howToGet: 'Zog (Hub 10, 69, -71)', estCost: '100k–2M', wikiTitle: 'Zog' },
      { name: 'Exp Share', slot: 'Pet Item', stage: 'Mid', purpose: 'Chia XP sang 2 Pet phụ không hao hụt.', howToGet: 'AH / Deep Caverns', estCost: '~1M–2M', wikiTitle: 'Exp Share' },
    ],
    farmTargets: [
      { name: 'Experimentation Table', kind: 'Hoạt động', levelRange: 'Lv 10–50', location: 'Private Island', requirementOrHp: 'Guardian Pet', xpReward: 'Rất nhiều Taming XP', dropsToCollect: 'Tự động lên cấp', wikiTitle: 'Experimentation Table' },
      { name: 'George Pet Turn-in', kind: 'Hoạt động', levelRange: 'Lv 50–60', location: 'Hub Pet Care', coords: '22, 74, -59', requirementOrHp: '10 Pet chỉ định', xpReward: 'Mở Cap 51–60', dropsToCollect: '+10 Pet Luck', wikiTitle: 'George' },
    ],
    collectibleMaterials: [
      { item: 'Exp Share Core', whereFrom: 'Redstone Pigman (Deep Caverns)', purpose: 'Craft Exp Share', wikiTitle: 'Exp Share' },
      { item: 'Pet George yêu cầu', whereFrom: 'Dungeon / Fishing / Rift / AH', purpose: 'Mở giới hạn Taming 51–60', wikiTitle: 'George' },
    ],
  },

  carpentry: {
    overview: 'Carpentry cộng +1 Health mỗi cấp (+50 HP vĩnh viễn + 1,000+ SB XP rẻ). Chỉ cần nộp 64 Wool cho Carpenter để mở khóa, sau đó dùng Craft-Flip trên Bazaar trong kỳ Mayor Derpy là max Lv.50 gần như 0 đồng!',
    keyUnlocksByLevel: [
      { level: 1, label: 'Nộp 64 Wool cho Carpenter (-137, 74, -41)' },
      { level: 50, label: 'Max Carpentry (+50 Health & SB XP)' },
    ],
    detailedRoadmap: [
      { levelRange: 'Lv 0–10', minLevel: 0, maxLevel: 10, title: 'Mở khóa Skill Carpentry', goal: 'Kích hoạt tích lũy XP khi nén đồ.', location: 'Hub Carpenter', coords: '-137, 74, -41', xpPerHour: '5 phút xong', whatToDo: ['Mua 64 Wool tại Wool Weaver (-17, 71, -57) rồi nộp Carpenter.'], requiredGear: ['64 Wool', 'Personal Compactor 4000'], targetsToFarm: ['NPC Carpenter'] },
      { levelRange: 'Lv 10–35', minLevel: 10, maxLevel: 35, title: 'Nén đồ tự động & Craft-Flip nhỏ', goal: 'Lên đều không tốn coins.', location: 'Bazaar (Hub)', coords: '-32, 70, -78', xpPerHour: '5M–10M XP/h', whatToDo: ['Mở mục Kinh Tế → AI Dự Đoán Flip → Craft-Flip BZ chọn món lãi/hòa vốn.'], requiredGear: ['Vốn 5M–15M', 'Booster Cookie (/craft)'], targetsToFarm: ['Enchanted Diamond / Hay Bale'] },
      { levelRange: 'Lv 35–50', minLevel: 35, maxLevel: 50, title: 'Max Carpentry 50 kỳ Derpy', goal: 'Hoàn tất trong < 1 giờ không lỗ.', location: 'Bazaar (Hub)', coords: '-32, 70, -78', xpPerHour: '12M–20M+ XP/h', whatToDo: ['Dồn craft Flawless Gemstone / Enchanted Diamond Block trong kỳ Derpy (+50% XP).'], requiredGear: ['Booster Cookie', 'Mayor Derpy'], targetsToFarm: ['Enchanted Diamond Block / Flawless Gem'] },
    ],
    requiredItems: [
      { name: 'Personal Compactor 4000–7000', slot: 'Talisman', stage: 'Early', purpose: 'Tự nén nguyên liệu & cộng Carpentry XP thụ động.', howToGet: 'Redstone IX+ / AH', estCost: '1M–15M', wikiTitle: 'Personal Compactor 4000' },
      { name: 'Booster Cookie', slot: 'Buff', stage: 'Early', purpose: 'Mở lệnh /craft và +25 Wisdom.', howToGet: 'Bazaar', estCost: 'Biến động BZ', wikiTitle: 'Booster Cookie' },
    ],
    farmTargets: [
      { name: 'Craft-Flip Bazaar', kind: 'Hoạt động', levelRange: 'Lv 10–50', location: 'Bazaar', coords: '-32, 70, -78', requirementOrHp: 'Vốn xoay vòng', xpReward: '8M–20M+ XP/h', dropsToCollect: 'Lãi nhẹ hoặc hòa vốn', wikiTitle: 'Carpentry' },
    ],
    collectibleMaterials: [
      { item: '64 Wool', whereFrom: 'Wool Weaver (-17, 71, -57)', purpose: 'Mở khóa Carpentry Lv.1', wikiTitle: 'Carpenter' },
      { item: 'Nguyên liệu Craft-Flip', whereFrom: 'Bazaar', purpose: 'Craft lên Enchanted Block nhận XP khủng', wikiTitle: 'Carpentry' },
    ],
  },

  runecrafting: {
    overview: 'Runecrafting chỉ phục vụ gắn hiệu ứng Rune trang trí lên vũ khí/giáp/giày, KHÔNG cộng bất kỳ chỉ số chiến đấu nào. Tài khoản Free (Non-Rank) giới hạn ở Lv.3.',
    keyUnlocksByLevel: [
      { level: 3, label: 'Giới hạn tối đa của tài khoản Non-Rank' },
      { level: 25, label: 'Max Runecrafting (cần Rank VIP+)' },
    ],
    detailedRoadmap: [
      { levelRange: 'Lv 0–3', minLevel: 0, maxLevel: 3, title: 'Mức cơ bản cho mọi tài khoản', goal: 'Đủ gắn Rune trang trí đơn giản.', location: 'Hub Blacksmith (Dusk)', coords: '11, 63, -126', xpPerHour: 'Tự động', whatToDo: ['Đánh Runic Mobs khi chơi bình thường hoặc ghép Rune tại Dusk.'], requiredGear: ['Không yêu cầu'], targetsToFarm: ['Runic Mobs'] },
      { levelRange: 'Lv 3–25', minLevel: 3, maxLevel: 25, title: 'Chỉ dành cho VIP+ (Trang trí)', goal: 'Hoàn toàn không bắt buộc.', location: 'Hub Blacksmith (Dusk)', coords: '11, 63, -126', xpPerHour: 'Thụ động', whatToDo: ['Chỉ ghép Rune cao cấp khi dư tiền hoặc thích hiệu ứng đẹp.'], requiredGear: ['Rank VIP+'], targetsToFarm: ['Runic Mobs (Dungeon/Slayer)'] },
    ],
    requiredItems: [
      { name: 'Rune trang trí', slot: 'Khác', stage: 'Early', purpose: 'Chỉ để làm đẹp hiệu ứng.', howToGet: 'Runic Mobs / AH', estCost: 'Tùy loại', wikiTitle: 'Runecrafting' },
    ],
    farmTargets: [
      { name: 'Runic Mobs', kind: 'Quái vật', levelRange: 'Lv 0–25', location: 'Mọi đảo / Dungeon', requirementOrHp: 'Hiếm khi xuất hiện', xpReward: 'Rune XP + drop Rune', dropsToCollect: 'Runes', wikiTitle: 'Runecrafting' },
    ],
    collectibleMaterials: [
      { item: 'Runes', whereFrom: 'Runic Mobs', purpose: 'Ghép 2 Rune cùng loại tại Dusk', wikiTitle: 'Dusk' },
    ],
  },

  social: {
    overview: 'Social chỉ mở khóa đồ trang trí trên Private Island, không tăng sát thương hay sức mạnh chiến đấu. Nên làm sau cùng khi đã xong các Skill cốt lõi.',
    keyUnlocksByLevel: [
      { level: 5, label: 'Mở một số tiện ích trang trí cơ bản' },
      { level: 25, label: 'Max Social' },
    ],
    detailedRoadmap: [
      { levelRange: 'Lv 0–5', minLevel: 0, maxLevel: 5, title: 'Ghé thăm đảo cộng đồng', goal: 'Lên tự nhiên khi sử dụng PortalHub.', location: 'Private Island / PortalHub', xpPerHour: 'Thụ động', whatToDo: ['Dùng lệnh /visit PortalHub hoặc ghé đảo bạn bè.'], requiredGear: ['Không yêu cầu'], targetsToFarm: ['Khách tham quan'] },
      { levelRange: 'Lv 5–25', minLevel: 5, maxLevel: 25, title: 'Mở đảo công khai', goal: 'Hoàn thành sau cùng cho đẹp hồ sơ.', location: 'Private Island', xpPerHour: 'Thụ động', whatToDo: ['Mở cổng khách ghé đảo hoặc xây đảo đẹp thu hút người chơi.'], requiredGear: ['Đồ trang trí (Amelia)'], targetsToFarm: ['NPC Amelia'] },
    ],
    requiredItems: [
      { name: 'Đồ trang trí (Amelia)', slot: 'Khác', stage: 'Early', purpose: 'Trang trí Private Island.', howToGet: 'NPC Amelia (Hub)', estCost: 'Tùy chọn', wikiTitle: 'Amelia' },
    ],
    farmTargets: [
      { name: 'PortalHub / Visit', kind: 'Hoạt động', levelRange: 'Lv 0–25', location: 'Private Island', requirementOrHp: '/visit', xpReward: 'Thụ động theo thời gian', dropsToCollect: 'Không có', wikiTitle: 'Social' },
    ],
    collectibleMaterials: [
      { item: 'Social Displays', whereFrom: 'NPC Amelia (Hub)', purpose: 'Trang trí đảo cá nhân', wikiTitle: 'Amelia' },
    ],
  },
};
