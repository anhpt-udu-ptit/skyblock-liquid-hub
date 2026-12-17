export type RoadmapStage =
  | 'Starter (Lv 0–15)'
  | 'Early Game (Lv 15–45)'
  | 'Early-Mid (Lv 45–90)'
  | 'Mid Game (Lv 90–160)'
  | 'Late Game (Lv 160–260)'
  | 'End Game (Lv 260+)';

export interface RoadmapStep {
  id: string;
  stage: RoadmapStage;
  title: string;
  description: string;
  f2pPriority: boolean;
  f2pTip: string;
  targetIslandId?: string;
  wikiTitle?: string;
}

export const ROADMAP_STAGES: RoadmapStage[] = [
  'Starter (Lv 0–15)',
  'Early Game (Lv 15–45)',
  'Early-Mid (Lv 45–90)',
  'Mid Game (Lv 90–160)',
  'Late Game (Lv 160–260)',
  'End Game (Lv 260+)',
];

export const ROADMAP_STEPS: RoadmapStep[] = [
  // 1. Starter
  {
    id: 'st-1',
    stage: 'Starter (Lv 0–15)',
    title: 'Vào Hub & Nhận 2 Booster Cookie Miễn Phí',
    description: 'Đến Community Center nói chuyện Elizabeth nhận 1 Cookie free, và làm Security Quest tại Brigette để nhận thêm 1 Cookie free (tổng 8 ngày buff!).',
    f2pPriority: true,
    f2pTip: 'Tài khoản Free không có sẵn Cookie: ăn ngay 1 cái để lấy +Bits, God Potion và không mất coin khi chết!',
    targetIslandId: 'hub',
    wikiTitle: 'Booster Cookie',
  },
  {
    id: 'st-2',
    stage: 'Starter (Lv 0–15)',
    title: 'Đặt Elizabeth Free Account Upgrades',
    description: 'Tại SkyBlock Level 3, mở menu Community Center → Account & Profile Upgrades để nâng cấp miễn phí (tốn thời gian chờ).',
    f2pPriority: true,
    f2pTip: 'Thứ tự vàng cho F2P: Accessory Bag Slots → Minion Slots → Ender Chest Pages → Bazaar Flipper.',
    targetIslandId: 'hub',
    wikiTitle: 'Elizabeth',
  },
  {
    id: 'st-3',
    stage: 'Starter (Lv 0–15)',
    title: 'Mở Khóa Bazaar ở SkyBlock Level 7',
    description: 'Chặt cây ở The Park, đào cát/đá, thu hoạch Wheat ở Hub/Barn và mở các Collection cấp 1 để đạt nhanh SB Level 7.',
    f2pPriority: true,
    f2pTip: 'Có Bazaar là tài khoản Free có thể kiếm tiền ngay bằng cách bán tài nguyên thô & lật kèo (flip).',
    targetIslandId: 'hub',
    wikiTitle: 'Bazaar',
  },
  {
    id: 'st-4',
    stage: 'Starter (Lv 0–15)',
    title: 'Mở /cf (Chocolate Factory) & Minion Đầu Tiên',
    description: 'Gõ /cf để chạy Chocolate Factory thụ động. Đặt Cobblestone / Redstone / Lapis Minion trên Private Island.',
    f2pPriority: true,
    f2pTip: 'Redstone Minion cực kỳ quan trọng để mở rộng Accessory Bag miễn phí thay vì tốn tiền mua.',
    targetIslandId: 'private-island',
    wikiTitle: 'Chocolate Factory',
  },
  {
    id: 'st-5',
    stage: 'Starter (Lv 0–15)',
    title: 'Lấy Lazy Miner Pickaxe & Lapis Armor',
    description: 'Vào Gold Mine lấy Iron Pickaxe có Smelting Touch miễn phí, rồi xuống Deep Caverns farm Lapis Zombie lấy Lapis Armor.',
    f2pPriority: false,
    f2pTip: 'Hoàn thành Quest của Rhys ở Obsidian Sanctuary để mở Dwarven Mines sớm.',
    targetIslandId: 'deep-caverns',
    wikiTitle: 'Lapis Armor',
  },

  // 2. Early Game
  {
    id: 'eg-1',
    stage: 'Early Game (Lv 15–45)',
    title: 'Mở The End & Lấy Void Sword + Ender Armor',
    description: 'Đạt Combat XII (12), vào The End nói chuyện Lone Adventurer. Mua Void Sword (200k) và farm Enderman rơi full Ender Armor + Equipment.',
    f2pPriority: true,
    f2pTip: 'Bộ Ender Armor + Void Sword cực rẻ nhưng đủ sức đánh one-shot Zealot khi có đủ Magical Power.',
    targetIslandId: 'end',
    wikiTitle: 'Void Sword',
  },
  {
    id: 'eg-2',
    stage: 'Early Game (Lv 15–45)',
    title: 'Mua Aspect of the End (AOTE) & Grappling Hook',
    description: 'Hai món đồ di chuyển bắt buộc phải có suốt cả game, giúp dịch chuyển tức thời & bay qua đảo dễ dàng.',
    f2pPriority: true,
    f2pTip: 'Non-Rank không dùng được Epic Travel Scroll, nên AOTE + Grappling Hook là đôi chân chính của bạn!',
    targetIslandId: 'hub',
    wikiTitle: 'Aspect of the End',
  },
  {
    id: 'eg-3',
    stage: 'Early Game (Lv 15–45)',
    title: 'Đạt 150–200 Magical Power (Accessories)',
    description: 'Gom các Talisman/Ring rẻ nhất (dưới 50k–100k) bỏ vào Accessory Bag, nói chuyện Maxwell ở Hub để chọn Power Stone (Bloody / Silky / Itchy).',
    f2pPriority: true,
    f2pTip: 'Đừng dồn hết tiền mua kiếm xịn khi MP còn thấp — 100 MP rẻ hơn nhưng tăng sát thương mạnh hơn nhiều.',
    targetIslandId: 'hub',
    wikiTitle: 'Magical Power',
  },
  {
    id: 'eg-4',
    stage: 'Early Game (Lv 15–45)',
    title: 'Lấy Glacite Armor & Bắt Đầu Daily Commissions',
    description: 'Vào Dwarven Mines đánh Glacite Walker lấy Glacite Armor, mua Fractured Mithril Pickaxe và làm 4 Daily Commissions mỗi ngày.',
    f2pPriority: false,
    f2pTip: '4 Commission đầu ngày cho bonus HOTM XP rất lớn — làm đều đặn 10 ngày là lên HOTM 4–5.',
    targetIslandId: 'dwarven-mines',
    wikiTitle: 'Heart of the Mountain',
  },
  {
    id: 'eg-5',
    stage: 'Early Game (Lv 15–45)',
    title: 'Mở The Garden & Farm Plot Đầu Tiên',
    description: 'Đạt SB Level 5, vào The Garden làm quest Sam, mở khóa Plot 1–2 và bắt đầu cày Jacob’s Farming Contest kiếm Ticket.',
    f2pPriority: true,
    f2pTip: 'Garden là nguồn tiền ổn định nhất cho F2P đầu game (4M–8M/giờ với đồ rẻ).',
    targetIslandId: 'garden',
    wikiTitle: 'The Garden',
  },

  // 3. Early-Mid
  {
    id: 'em-1',
    stage: 'Early-Mid (Lv 45–90)',
    title: 'Farm Zealot / Rift Kiếm Booster Cookie Đầu Tiên Bằng Coin',
    description: 'Cày Summoning Eye ở Dragon’s Nest hoặc vào Rift Dimension (miễn phí mỗi 4h) kiếm tiền mua Booster Cookie trên Bazaar để duy trì Bits.',
    f2pPriority: true,
    f2pTip: 'Khi Fame Rank tăng dần nhờ tiêu Bits (mua God Potion bán lại hoặc tự dùng), Cookie sẽ tự hòa vốn gần như 100%!',
    targetIslandId: 'rift',
    wikiTitle: 'Rift Dimension',
  },
  {
    id: 'em-2',
    stage: 'Early-Mid (Lv 45–90)',
    title: 'Mua Personal Compactor 4000 & Super Compactor 3000',
    description: 'Personal Compactor tự nén đồ khi farm/đào (bù đắp việc F2P chưa có Quick Craft tiện lợi). Lắp Super Compactor 3000 cho toàn bộ Minion.',
    f2pPriority: true,
    f2pTip: 'Ưu tiên 12–16 Minion Slots với Slime/Redstone/Cobblestone Minion có Enchanted Lava Bucket.',
    targetIslandId: 'private-island',
    wikiTitle: 'Personal Compactor 4000',
  },
  {
    id: 'em-3',
    stage: 'Early-Mid (Lv 45–90)',
    title: 'Nâng Giáp Dragon (Young / Strong) & Bắt Đầu Catacombs F1–F3',
    description: 'Mua Young Dragon Armor (chạy nhanh farm Zealot) hoặc Strong Dragon Armor + Aspect of the Dragons (AOTD) để đi Dungeon F1–F3.',
    f2pPriority: false,
    f2pTip: 'Non-Rank chỉ có 2 slot Wardrobe! Hãy dùng 1 slot cho bộ Combat/Dungeon và 1 slot cho bộ Mining/Farming.',
    targetIslandId: 'dungeon-hub',
    wikiTitle: 'Dragon Armor',
  },
  {
    id: 'em-4',
    stage: 'Early-Mid (Lv 45–90)',
    title: 'Đạt 300+ Magical Power & Mở Các Slayer Cấp 4–5',
    description: 'Cày Revenant Horror, Tarantula Broodfather, Sven Packmaster lên cấp 4–5 để mở Wand of Mending, Mana Flux Power Orb.',
    f2pPriority: false,
    f2pTip: 'Mana Flux Power Orb là vật phẩm hồi máu/mana sống còn khi solo Boss & Dungeon.',
    targetIslandId: 'hub',
    wikiTitle: 'Slayer',
  },

  // 4. Mid Game
  {
    id: 'mg-1',
    stage: 'Mid Game (Lv 90–160)',
    title: 'Hoàn Thành Catacombs F5 & Dùng Shadow Assassin Armor',
    description: 'Lên Catacombs 14+, nhờ party/tự đánh xong Floor 5 để mặc Shadow Assassin Armor + Livid Dagger hoặc Bouquet of Lies.',
    f2pPriority: false,
    f2pTip: 'Dùng Party Finder (/pf) miễn phí, học Secrets bằng mod hợp lệ hoặc luyện thuộc đường để được nhận vào party nhanh.',
    targetIslandId: 'dungeon-hub',
    wikiTitle: 'Shadow Assassin Armor',
  },
  {
    id: 'mg-2',
    stage: 'Mid Game (Lv 90–160)',
    title: 'Mở Khóa Crystal Hollows & Lên HOTM 6–7',
    description: 'Chế tạo Ruby/Gemstone Drill hoặc Gemstone Gauntlet, bắt đầu Powder Mining ở Jungle / Precursor Remnants để kiếm Mithril & Gemstone Powder.',
    f2pPriority: true,
    f2pTip: 'Powder Mining vừa cho 4M+ Powder cần thiết vừa bán Sludge Juice / Robot Parts kiếm coin mua đồ.',
    targetIslandId: 'crystal-hollows',
    wikiTitle: 'Crystal Hollows',
  },
  {
    id: 'mg-3',
    stage: 'Mid Game (Lv 90–160)',
    title: 'Đạt Enderman Slayer 5 & Chế Tạo Juju Shortbow',
    description: 'Cày Voidgloom Seraph lên Slayer 5 để dùng Juju Shortbow — cung DPS tầm trung mạnh nhất đi Floor 6–7.',
    f2pPriority: false,
    f2pTip: 'Nếu chưa solo được T2 Voidgloom, hãy cày T1 hoặc ghép Final Destination Armor + Katana.',
    targetIslandId: 'end',
    wikiTitle: 'Juju Shortbow',
  },
  {
    id: 'mg-4',
    stage: 'Mid Game (Lv 90–160)',
    title: 'Đạt 500+ Magical Power & Tối Ưu Garden Farming 40',
    description: 'Nâng bộ Fermento Armor (Squash → Cropie → Melon) và hoàn thành Jacob Gold Medals để mở Farming Level 50–60.',
    f2pPriority: true,
    f2pTip: 'Farming là nguồn tiền an toàn nhất khi giá Gemstone biến động.',
    targetIslandId: 'garden',
    wikiTitle: 'Fermento Armor',
  },

  // 5. Late Game
  {
    id: 'lg-1',
    stage: 'Late Game (Lv 160–260)',
    title: 'Hoàn Thành Catacombs F7 & Sở Hữu Necron / Storm Armor',
    description: 'Chinh phục Floor 7, mở khóa bộ giáp Wither (Necron cho Bers/Arch, Storm cho Mage, Goldor cho Tank) và Maxor Boots.',
    f2pPriority: false,
    f2pTip: 'Tập trung 1 class chính để tiết kiệm tiền thay vì mua cả 3 bộ giáp.',
    targetIslandId: 'dungeon-hub',
    wikiTitle: 'Necron\'s Armor',
  },
  {
    id: 'lg-2',
    stage: 'Late Game (Lv 160–260)',
    title: 'Đầu Tư Mining Endgame (Divan Armor + Drill 655)',
    description: 'Với 4M/4M+ Powder (hoặc Glacite Tunnels HOTM 10), mặc Divan Armor full Jaded + Perfect Topaz/Jade để kiếm 25M–40M+ coins/giờ.',
    f2pPriority: true,
    f2pTip: 'Đây là cỗ máy in tiền giúp F2P mua được Hyperion / Terminator mà không cần nạp Gem.',
    targetIslandId: 'crystal-hollows',
    wikiTitle: 'Armor of Divan',
  },
  {
    id: 'lg-3',
    stage: 'Late Game (Lv 160–260)',
    title: 'Khám Phá Crimson Isle & Đánh Kuudra Tier 1–3',
    description: 'Đạt Combat 22+, chọn phe Mage hoặc Barbarian, làm Daily Faction Quests lấy Heavy Pearls nâng cấp Crimson/Aurora Armor.',
    f2pPriority: false,
    f2pTip: 'Lấy Daily Heavy Pearls mỗi ngày rất quan trọng vì bị giới hạn thời gian.',
    targetIslandId: 'crimson-isle',
    wikiTitle: 'Crimson Isle',
  },
  {
    id: 'lg-4',
    stage: 'Late Game (Lv 160–260)',
    title: 'Đạt 800+ Magical Power & Museum Milestone',
    description: 'Gửi các món đồ soulbound/rẻ vào Museum để mở khóa SkyBlock XP, Bank Upgrade và Bits Multiplier.',
    f2pPriority: true,
    f2pTip: 'Museum + Skill Leveling là nguồn SkyBlock XP dồi dào nhất để tăng HP gốc.',
    targetIslandId: 'hub',
    wikiTitle: 'Museum',
  },

  // 6. End Game
  {
    id: 'end-1',
    stage: 'End Game (Lv 260+)',
    title: 'Sở Hữu Hyperion (Wither Impact) & Terminator',
    description: 'Hai vũ khí định hình Endgame: Hyperion (3 Scrolls) cho Mage/Kuudra/Clear và Terminator cho Master Mode Dungeons.',
    f2pPriority: false,
    f2pTip: 'Dùng tiền từ Mining/Kuudra/Rift mua từng Scroll hoặc craft từ Handle drop ở F7.',
    targetIslandId: 'dungeon-hub',
    wikiTitle: 'Hyperion',
  },
  {
    id: 'end-2',
    stage: 'End Game (Lv 260+)',
    title: 'Master Mode Dungeons (M5–M7) & Infernal Kuudra (T5)',
    description: 'Cày Catacombs 45–50+, nâng Crimson/Aurora lên cấp Infernal và sở hữu Golden Dragon Pet (lvl 200, 1B Bank).',
    f2pPriority: false,
    f2pTip: '1B coins trong Bank cho Golden Dragon đòi hỏi kỷ luật tiết kiệm lâu dài.',
    targetIslandId: 'crimson-isle',
    wikiTitle: 'Kuudra',
  },
  {
    id: 'end-3',
    stage: 'End Game (Lv 260+)',
    title: '1,200+ Magical Power, Skill Average 55+ & Galatea Hunting',
    description: 'Hoàn thiện toàn bộ Accessories, Recombobulate, cày Foraging/Hunting ở Galatea và tối đa hóa SkyBlock Level.',
    f2pPriority: true,
    f2pTip: 'Ở mức này F2P hoàn toàn ngang hàng với mọi người chơi trả phí!',
    targetIslandId: 'galatea',
    wikiTitle: 'SkyBlock Levels',
  },
];
