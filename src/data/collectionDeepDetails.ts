export interface CollectionRoadmapStep {
  tierRange: string;
  targetTierNum: number;
  title: string;
  method: string;
  location: string;
  coords?: string;
  expectedRate: string;
  unlockSummary: string;
}

export interface CollectionRequiredItem {
  name: string;
  category: 'Công cụ' | 'Giáp' | 'Pet' | 'Minion' | 'Buff';
  purpose: string;
  howToGet: string;
  wikiTitle: string;
}

export interface CollectionFarmSource {
  sourceName: string;
  kind: 'Quái vật' | 'Khối / Quặng' | 'Cây trồng / Gỗ' | 'Câu cá' | 'Minion';
  location: string;
  coords?: string;
  yieldRate: string;
  bonusDrops: string;
  wikiTitle: string;
}

export interface CollectionCraftUsage {
  item: string;
  tierReq: string;
  whyCraft: string;
  wikiTitle: string;
}

export interface CollectionDeepDetail {
  overview: string;
  roadmapSteps: CollectionRoadmapStep[];
  requiredItems: CollectionRequiredItem[];
  farmSources: CollectionFarmSource[];
  craftUsage: CollectionCraftUsage[];
}

export const COLLECTION_DEEP_DETAILS: Record<string, CollectionDeepDetail> = {
  redstone: {
    overview: 'Collection quan trọng số 1 cho mọi tài khoản mới: mở rộng tối đa Accessory Bag (chứa thêm Talisman tăng Magical Power) và chuỗi Personal Compactor 4000 → 7000.',
    roadmapSteps: [
      { tierRange: 'Tier 0 → IV', targetTierNum: 4, title: 'Mở Accessory Bag cơ bản', method: 'Đào Redstone tại Deep Caverns (Pigmen’s Den) và đặt ngay 5–8 Redstone Minion.', location: 'Deep Caverns / Private Island', coords: '-22, 100, 16', expectedRate: '15–30 phút', unlockSummary: 'Mở Accessory Bag đầu tiên' },
      { tierRange: 'Tier IV → IX', targetTierNum: 9, title: 'Personal Compactor 4000', method: 'Nâng Redstone Minion lên T7 + Super Compactor 3000 + Enchanted Charcoal.', location: 'Private Island', expectedRate: '2–3 ngày (thụ động)', unlockSummary: 'Personal Compactor 4000' },
      { tierRange: 'Tier IX → XIV', targetTierNum: 14, title: 'Personal Compactor 7000 & Huge Bag', method: 'Đào thêm bằng Mineral Armor trong Crystal Hollows hoặc giữ 10–15 Minion.', location: 'Crystal Hollows (Magma Fields)', coords: '512, 100, 512', expectedRate: '5–10 ngày / 2h đào tay', unlockSummary: 'Huge Accessory Bag + Compactor 7000' },
      { tierRange: 'Tier XIV → XVI', targetTierNum: 16, title: 'Max Redstone (1.4M)', method: 'Hoàn tất bằng Minion hoặc phiên đào nhanh lúc Mining Fortune cao.', location: 'Crystal Hollows / Private Island', expectedRate: '1–2h đào tay / 4 ngày Minion', unlockSummary: 'Max Accessory Bag từ Collection' },
    ],
    requiredItems: [
      { name: 'Redstone Minion T7–T11', category: 'Minion', purpose: 'Nguồn Redstone thụ động ổn định nhất.', howToGet: 'Tự craft & nâng cấp', wikiTitle: 'Redstone Minion' },
      { name: 'Super Compactor 3000', category: 'Minion', purpose: 'Nén Redstone không bao giờ đầy hòm.', howToGet: 'Cobblestone X / Bazaar', wikiTitle: 'Super Compactor 3000' },
      { name: 'Mineral Armor', category: 'Giáp', purpose: 'Đào lan nhiều block Redstone cùng lúc.', howToGet: 'Refined Mineral (Cole) / AH', wikiTitle: 'Mineral Armor' },
      { name: 'Enchanted Lava Bucket', category: 'Minion', purpose: '+25% tốc độ vĩnh viễn cho Minion.', howToGet: 'Coal VIII / Bazaar', wikiTitle: 'Enchanted Lava Bucket' },
    ],
    farmSources: [
      { sourceName: 'Redstone Ore Veins', kind: 'Khối / Quặng', location: 'Crystal Hollows (Mines of Divan)', coords: '512, 100, 512', yieldRate: '300k–600k+/h', bonusDrops: 'Mining XP + Powder', wikiTitle: 'Redstone' },
      { sourceName: 'Redstone Minion (×10)', kind: 'Minion', location: 'Private Island', yieldRate: '80k–160k/ngày', bonusDrops: 'Kim cương (nếu gắn Spreading)', wikiTitle: 'Redstone Minion' },
      { sourceName: 'Pigmen’s Den Ore', kind: 'Khối / Quặng', location: 'Deep Caverns', coords: '-22, 100, 16', yieldRate: '30k–60k/h', bonusDrops: 'Mở sớm giai đoạn đầu', wikiTitle: 'Deep Caverns' },
    ],
    craftUsage: [
      { item: 'Personal Compactor 4000 → 7000', tierReq: 'Tier IX–XIV', whyCraft: 'Tự nén đồ khi farm/đào, cộng Carpentry XP', wikiTitle: 'Personal Compactor 4000' },
      { item: 'Accessory Bag Upgrades', tierReq: 'Tier IV–XVI', whyCraft: 'Tăng slot Talisman miễn phí thay vì trả Jacobus', wikiTitle: 'Accessory Bag' },
      { item: 'Enchanted Redstone Block', tierReq: 'Tier VIII', whyCraft: 'Nguyên liệu nâng Potion & bán Bazaar', wikiTitle: 'Enchanted Redstone Block' },
    ],
  },

  cobblestone: {
    overview: 'Nổi bật nhất với Super Compactor 3000 (sống còn cho mọi dàn Minion), Silverfish Pet (+30 Mining Wisdom) và Haste Ring. Nên farm tay bằng máy Cobble trên đảo để max trong < 1 giờ.',
    roadmapSteps: [
      { tierRange: 'Tier 0 → V', targetTierNum: 5, title: 'Mở Enchanted Cobblestone', method: 'Xây máy farm Cobblestone dài 30–40 block trên đảo.', location: 'Private Island', expectedRate: '10 phút', unlockSummary: 'Miner’s Outfit & E. Cobble' },
      { tierRange: 'Tier V → VI', targetTierNum: 6, title: 'Mở Silverfish Pet', method: 'Cầm Stonk + Haste III chạy giữ chuột trái.', location: 'Private Island', expectedRate: '10 phút', unlockSummary: 'Silverfish Pet (+30 Mining Wisdom)' },
      { tierRange: 'Tier VI → X', targetTierNum: 10, title: 'Max Tier X (70k) — Super Compactor 3000', method: 'Tiếp tục chạy máy farm thêm 20–30 phút.', location: 'Private Island', expectedRate: '20–30 phút', unlockSummary: 'Super Compactor 3000 & Haste Ring' },
    ],
    requiredItems: [
      { name: 'Stonk (Efficiency VI)', category: 'Công cụ', purpose: 'Phá tức thì Cobblestone không bị khựng.', howToGet: 'End Shop / AH', wikiTitle: 'Stonk' },
      { name: 'God Potion / Haste III', category: 'Buff', purpose: 'Đạt insta-break Cobblestone.', howToGet: 'Elizabeth / Brewing', wikiTitle: 'God Potion' },
      { name: 'Personal Compactor 4000', category: 'Minion', purpose: 'Tự nén Cobble không phải dừng lại.', howToGet: 'Redstone IX / AH', wikiTitle: 'Personal Compactor 4000' },
      { name: 'Silverfish Pet', category: 'Pet', purpose: 'Tăng Mining XP khi đào.', howToGet: 'Cobblestone VI', wikiTitle: 'Silverfish Pet' },
    ],
    farmSources: [
      { sourceName: 'Máy farm Cobblestone', kind: 'Khối / Quặng', location: 'Private Island', yieldRate: '80k–150k/h', bonusDrops: 'Mining XP + Rock Pet milestone', wikiTitle: 'Cobblestone' },
      { sourceName: 'Cobblestone Minion T4', kind: 'Minion', location: 'Private Island', yieldRate: 'Chỉ dùng lấy slot', bonusDrops: 'Minion Slot', wikiTitle: 'Cobblestone Minion' },
    ],
    craftUsage: [
      { item: 'Super Compactor 3000', tierReq: 'Tier X', whyCraft: 'Trang bị bắt buộc cho mọi dàn Minion', wikiTitle: 'Super Compactor 3000' },
      { item: 'Silverfish Pet', tierReq: 'Tier VI', whyCraft: 'Pet cày Mining XP số 1', wikiTitle: 'Silverfish Pet' },
      { item: 'Haste Ring', tierReq: 'Tier VIII', whyCraft: 'Rare Talisman + Haste vĩnh viễn', wikiTitle: 'Haste Ring' },
    ],
  },

  'ender-pearl': {
    overview: 'Mở khóa Aspect of the End (AOTE) — công cụ di chuyển cốt lõi suốt cả game — cùng Absolute Ender Pearl (lên AOTV / Ender Relic) và Enderman Pet.',
    roadmapSteps: [
      { tierRange: 'Tier 0 → IV', targetTierNum: 4, title: 'Mở Enchanted Ender Pearl', method: 'Đánh Enderman 4,500 HP ở tầng trên The End.', location: 'The End', coords: '-566, 20, -296', expectedRate: '15–20 phút', unlockSummary: 'Enchanted Ender Pearl' },
      { tierRange: 'Tier IV → VIII', targetTierNum: 8, title: 'Mở Aspect of the End (AOTE)', method: 'Đánh Enderman + Zealot quanh lối vào Dragon’s Nest.', location: 'The End', coords: '-610, 12, -280', expectedRate: '40–60 phút', unlockSummary: 'Aspect of the End (AOTE)' },
      { tierRange: 'Tier VIII → IX', targetTierNum: 9, title: 'Max Tier IX (50k)', method: 'Farm Zealot Bruiser ở Bruiser Hideout để kèm Summoning Eye.', location: 'Bruiser Hideout', coords: '-610, 12, -280', expectedRate: '30–45 phút', unlockSummary: 'Absolute Ender Pearl & Ender Relic' },
    ],
    requiredItems: [
      { name: 'Void Sword / AOTD', category: 'Công cụ', purpose: 'One-shot Enderman & Zealot.', howToGet: 'Pearl Dealer / AH', wikiTitle: 'Void Sword' },
      { name: 'Ender Armor', category: 'Giáp', stage: undefined, purpose: 'Tăng gấp đôi stat trên The End.', howToGet: 'Rớt từ Enderman', wikiTitle: 'Ender Armor' } as CollectionRequiredItem,
      { name: 'Enderman Pet', category: 'Pet', purpose: 'Giảm sát thương Enderman & tăng drop.', howToGet: 'Enderman / AH', wikiTitle: 'Enderman Pet' },
      { name: 'Personal Compactor', category: 'Minion', purpose: 'Tự nén Ender Pearl khi farm.', howToGet: 'Redstone IX', wikiTitle: 'Personal Compactor 4000' },
    ],
    farmSources: [
      { sourceName: 'Enderman (4,500–9,000 HP)', kind: 'Quái vật', location: 'The End', coords: '-566, 20, -296', yieldRate: '15k–30k/h', bonusDrops: 'Ender Armor, Enderman Pet', wikiTitle: 'Enderman' },
      { sourceName: 'Zealot Bruiser', kind: 'Quái vật', location: 'Bruiser Hideout', coords: '-610, 12, -280', yieldRate: '30k–60k/h', bonusDrops: 'Summoning Eye (tiền!)', wikiTitle: 'Zealot Bruiser' },
      { sourceName: 'Enderman Minion', kind: 'Minion', location: 'Private Island', yieldRate: '5k–15k/ngày', bonusDrops: 'Thụ động', wikiTitle: 'Enderman Minion' },
    ],
    craftUsage: [
      { item: 'Aspect of the End', tierReq: 'Tier VIII', whyCraft: 'Vũ khí dịch chuyển bắt buộc', wikiTitle: 'Aspect of the End' },
      { item: 'Absolute Ender Pearl', tierReq: 'Tier IX', whyCraft: 'Lên Aspect of the Void (AOTV) & Ender Relic', wikiTitle: 'Aspect of the Void' },
      { item: 'Enderman Pet', tierReq: 'Tier IX', whyCraft: 'Bắt buộc cho Voidgloom Slayer', wikiTitle: 'Enderman Pet' },
    ],
  },

  string: {
    overview: 'Mở khóa Grappling Hook, Quiver nâng cấp tối đa (đựng hàng nghìn mũi tên khi đi Dungeon/boss) và Runaan’s Bow.',
    roadmapSteps: [
      { tierRange: 'Tier 0 → IV', targetTierNum: 4, title: 'Mở Enchanted String & Small Quiver', method: 'Đánh nhện ở Spider’s Den & khu dưới hang.', location: 'Spider’s Den', coords: '-283, 49, -180', expectedRate: '15 phút', unlockSummary: 'Small Quiver' },
      { tierRange: 'Tier IV → VII', targetTierNum: 7, title: 'Mở Grappling Hook', method: 'Đánh Arachne (T1/T2) cùng lobby đông.', location: 'Arachne’s Sanctuary', coords: '-283, 49, -180', expectedRate: '30–45 phút', unlockSummary: 'Grappling Hook & Medium Quiver' },
      { tierRange: 'Tier VII → IX', targetTierNum: 9, title: 'Max Tier IX (50k) — Large Quiver', method: 'Kết hợp làm Tarantula Slayer để tối đa cả 2 mục.', location: 'Arachne’s Sanctuary', coords: '-283, 49, -180', expectedRate: '45–60 phút', unlockSummary: 'Large Quiver & Runaan’s Bow' },
    ],
    requiredItems: [
      { name: 'Void Sword / AOTD', category: 'Công cụ', purpose: 'Dọn nhanh đàn nhện & Arachne’s Brood.', howToGet: 'AH / The End', wikiTitle: 'Aspect of the Dragons' },
      { name: 'Strong Dragon / SA Armor', category: 'Giáp', purpose: 'Đủ sát thương & tốc độ dọn bãi.', howToGet: 'AH / Dungeons', wikiTitle: 'Shadow Assassin Armor' },
      { name: 'Wolf Pet', category: 'Pet', purpose: '+30 Combat Wisdom kèm cày Spider Slayer.', howToGet: 'AH / Spruce VIII', wikiTitle: 'Wolf Pet' },
      { name: 'Spider Minion T5–T7', category: 'Minion', purpose: 'Kéo thụ động nếu không muốn đánh tay.', howToGet: 'Craft từ String', wikiTitle: 'Spider Minion' },
    ],
    farmSources: [
      { sourceName: 'Arachne Boss & Brood', kind: 'Quái vật', location: 'Arachne’s Sanctuary', coords: '-283, 49, -180', yieldRate: '25k–50k/h', bonusDrops: 'Soul String, Arachne’s Keeper', wikiTitle: 'Arachne' },
      { sourceName: 'Weaver / Voracious Spider', kind: 'Quái vật', location: 'Spider’s Den', coords: '-283, 49, -180', yieldRate: '15k–30k/h', bonusDrops: 'Tarantula Slayer XP', wikiTitle: 'Spider’s Den' },
      { sourceName: 'Spider / Tarantula Minion', kind: 'Minion', location: 'Private Island', yieldRate: '8k–20k/ngày', bonusDrops: 'Spider Eye', wikiTitle: 'Tarantula Minion' },
    ],
    craftUsage: [
      { item: 'Grappling Hook', tierReq: 'Tier VII', whyCraft: 'Di chuyển siêu nhanh đầu game', wikiTitle: 'Grappling Hook' },
      { item: 'Quiver Upgrades', tierReq: 'Tier IV–IX', whyCraft: 'Đựng tối đa mũi tên cho Shortbow', wikiTitle: 'Quiver' },
      { item: 'Runaan’s Bow', tierReq: 'Tier IX', whyCraft: 'Cung kinh điển cho Early/Mid', wikiTitle: 'Runaan’s Bow' },
    ],
  },

  coal: {
    overview: 'Mở Enchanted Charcoal (+20% tốc độ Minion siêu rẻ), Enchanted Lava Bucket (+25% vĩnh viễn) và Travel Scroll to Forge.',
    roadmapSteps: [
      { tierRange: 'Tier 0 → V', targetTierNum: 5, title: 'Mở Enchanted Charcoal', method: 'Đào Coal ở Coal Mine / Royal Mines.', location: 'Dwarven Mines (Royal Mines)', coords: '130, 155, 45', expectedRate: '20 phút', unlockSummary: 'Enchanted Charcoal' },
      { tierRange: 'Tier V → VIII', targetTierNum: 8, title: 'Mở Enchanted Lava Bucket', method: 'Dùng Mineral Armor quét Coal veins trong Crystal Hollows.', location: 'Crystal Hollows', coords: '512, 100, 512', expectedRate: '30–45 phút', unlockSummary: 'Enchanted Lava Bucket' },
      { tierRange: 'Tier VIII → IX', targetTierNum: 9, title: 'Max Tier IX (50k)', method: 'Hoàn tất để mở Travel Scroll to Forge.', location: 'Royal Mines / Crystal Hollows', expectedRate: '20 phút', unlockSummary: 'Travel Scroll to Forge' },
    ],
    requiredItems: [
      { name: 'Mineral Armor', category: 'Giáp', purpose: 'Đào lan Coal cực nhanh.', howToGet: 'AH / Mining Fiesta', wikiTitle: 'Mineral Armor' },
      { name: 'Mithril/Titanium Drill', category: 'Công cụ', purpose: 'Mining Fortune cao x3 sản lượng.', howToGet: 'The Forge / AH', wikiTitle: 'Mithril Drill SX-R226' },
      { name: 'Silverfish Pet', category: 'Pet', purpose: '+30 Mining Wisdom kèm Haste III.', howToGet: 'Cobble VI / AH', wikiTitle: 'Silverfish Pet' },
      { name: 'Coal Minion T5', category: 'Minion', purpose: 'Lấy Minion Slot nhanh.', howToGet: 'Craft từ Coal', wikiTitle: 'Coal Minion' },
    ],
    farmSources: [
      { sourceName: 'Coal Veins (Royal Mines)', kind: 'Khối / Quặng', location: 'Dwarven Mines', coords: '130, 155, 45', yieldRate: '35k–80k/h', bonusDrops: 'Mining XP', wikiTitle: 'Dwarven Mines' },
      { sourceName: 'Crystal Hollows Coal', kind: 'Khối / Quặng', location: 'Crystal Hollows', coords: '512, 100, 512', yieldRate: '100k+/h', bonusDrops: 'Mining XP + Powder', wikiTitle: 'Crystal Hollows' },
      { sourceName: 'Coal Minion', kind: 'Minion', location: 'Private Island', yieldRate: '10k–20k/ngày', bonusDrops: 'Thụ động', wikiTitle: 'Coal Minion' },
    ],
    craftUsage: [
      { item: 'Enchanted Charcoal', tierReq: 'Tier V', whyCraft: 'Fuel rẻ nhất đẩy tốc dàn Minion sớm', wikiTitle: 'Enchanted Charcoal' },
      { item: 'Enchanted Lava Bucket', tierReq: 'Tier VIII', whyCraft: '+25% tốc độ Minion vĩnh viễn', wikiTitle: 'Enchanted Lava Bucket' },
      { item: 'Travel Scroll to Forge', tierReq: 'Tier IX', whyCraft: 'Warp thẳng tới The Forge', wikiTitle: 'Dwarven Mines' },
    ],
  },

  'gold-ingot': {
    overview: 'Bắt buộc để nâng cấp giới hạn Bank Account (Deluxe → Super Deluxe → Premier → Palatial) và tối ưu sát thương cho Golden Dragon Pet.',
    roadmapSteps: [
      { tierRange: 'Tier 0 → VI', targetTierNum: 6, title: 'Mở Deluxe Bank', method: 'Đào Gold ở Gold Mine / Dwarven Mines.', location: 'Dwarven Mines (Royal Mines)', coords: '130, 155, 45', expectedRate: '20–30 phút', unlockSummary: 'Deluxe Bank Account' },
      { tierRange: 'Tier VI → IX', targetTierNum: 9, title: 'Mines of Divan (Max Tier IX)', method: 'Đào Gold blocks trong Mines of Divan với Mineral Armor.', location: 'Crystal Hollows (Mines of Divan)', coords: '512, 100, 512', expectedRate: '45–60 phút', unlockSummary: 'Golden Tooth & Super Deluxe Bank' },
      { tierRange: 'Tier IX → 100M+', targetTierNum: 9, title: 'Endgame: Cày cho Golden Dragon', method: 'Mỗi mốc Gold Collection tăng thêm Magic Find & Damage cho GDrag.', location: 'Mines of Divan', coords: '512, 100, 512', expectedRate: '500k–1M+/h', unlockSummary: 'Max perk Golden Dragon' },
    ],
    requiredItems: [
      { name: 'Mineral Armor', category: 'Giáp', purpose: 'Phá đồng loạt Gold blocks ở Mines of Divan.', howToGet: 'AH / Cole', wikiTitle: 'Mineral Armor' },
      { name: 'Mithril/Titanium Drill', category: 'Công cụ', purpose: 'Fortune cao thu nhiều Gold hơn.', howToGet: 'The Forge / AH', wikiTitle: 'Mithril Drill SX-R226' },
      { name: 'Silverfish / Scatha Pet', category: 'Pet', purpose: 'Tốc độ & XP đào mỏ.', howToGet: 'AH', wikiTitle: 'Silverfish Pet' },
      { name: 'Gold Minion T7', category: 'Minion', purpose: 'Dùng nếu chưa mở Crystal Hollows.', howToGet: 'Craft từ Gold', wikiTitle: 'Gold Minion' },
    ],
    farmSources: [
      { sourceName: 'Gold Blocks (Mines of Divan)', kind: 'Khối / Quặng', location: 'Crystal Hollows', coords: '512, 100, 512', yieldRate: '300k–1M+/h', bonusDrops: 'Bán BZ kiếm tiền + GDrag perk', wikiTitle: 'Crystal Hollows' },
      { sourceName: 'Gold Ore (Royal Mines)', kind: 'Khối / Quặng', location: 'Dwarven Mines', coords: '130, 155, 45', yieldRate: '40k–80k/h', bonusDrops: 'Mining XP', wikiTitle: 'Gold Ingot' },
    ],
    craftUsage: [
      { item: 'Bank Account Upgrades', tierReq: 'Tier VI–IX+', whyCraft: 'Chứa hàng trăm triệu → tỷ coins an toàn', wikiTitle: 'Bank' },
      { item: 'Golden Tooth', tierReq: 'Tier IX', whyCraft: 'Nguyên liệu Sven Slayer (Mana Flux / Overflux)', wikiTitle: 'Golden Tooth' },
      { item: 'Enchanted Gold Block', tierReq: 'Tier VIII', whyCraft: 'Bán Bazaar & nâng Minion', wikiTitle: 'Enchanted Gold Block' },
    ],
  },

  'iron-ingot': {
    overview: 'Mở khóa Enchanted Hopper (tự bán đồ Minion giá 90% NPC — trụ cột kiếm tiền AFK), Personal Deletor 4000 và Budget Hopper.',
    roadmapSteps: [
      { tierRange: 'Tier 0 → V', targetTierNum: 5, title: 'Mở Budget Hopper', method: 'Đào Iron ở Gold Mine / Dwarven Mines.', location: 'Dwarven Mines', coords: '-20, 72, -300', expectedRate: '20 phút', unlockSummary: 'Budget Hopper (50% NPC)' },
      { tierRange: 'Tier V → VII', targetTierNum: 7, title: 'Mở Personal Deletor 4000', method: 'Tiếp tục đào Iron bằng Mineral Armor hoặc đặt 3 Iron Minion.', location: 'Dwarven Mines', expectedRate: '30 phút / 2 ngày Minion', unlockSummary: 'Personal Deletor 4000' },
      { tierRange: 'Tier VII → IX', targetTierNum: 9, title: 'Max Tier IX (50k) — Enchanted Hopper', method: 'Hoàn tất để tự craft Enchanted Hopper cho dàn Slime Minion.', location: 'Dwarven Mines / Crystal Hollows', expectedRate: '45 phút đào tay', unlockSummary: 'Enchanted Hopper (90% NPC)' },
    ],
    requiredItems: [
      { name: 'Mineral Armor', category: 'Giáp', purpose: 'Đào lan Iron ore nhanh.', howToGet: 'AH', wikiTitle: 'Mineral Armor' },
      { name: 'Mithril Pickaxe / Drill', category: 'Công cụ', purpose: 'Tăng sản lượng Iron.', howToGet: 'Bubu / The Forge', wikiTitle: 'Mithril Drill SX-R226' },
      { name: 'Iron Minion T5–T7', category: 'Minion', purpose: 'Kéo thụ động nếu lười đào.', howToGet: 'Craft từ Iron', wikiTitle: 'Iron Minion' },
      { name: 'Silverfish Pet', category: 'Pet', purpose: '+30 Mining Wisdom.', howToGet: 'Cobble VI', wikiTitle: 'Silverfish Pet' },
    ],
    farmSources: [
      { sourceName: 'Iron Ore Veins', kind: 'Khối / Quặng', location: 'Dwarven Mines / Crystal Hollows', coords: '-20, 72, -300', yieldRate: '40k–120k/h', bonusDrops: 'Mining XP', wikiTitle: 'Iron Ingot' },
      { sourceName: 'Iron Minion', kind: 'Minion', location: 'Private Island', yieldRate: '10k–25k/ngày', bonusDrops: 'Minion Slot', wikiTitle: 'Iron Minion' },
    ],
    craftUsage: [
      { item: 'Enchanted Hopper', tierReq: 'Tier IX', whyCraft: 'Bắt buộc cho dàn Slime Minion AFK', wikiTitle: 'Enchanted Hopper' },
      { item: 'Personal Deletor 4000', tierReq: 'Tier VII', whyCraft: 'Tự động xóa rác khi farm/Dungeon', wikiTitle: 'Personal Deletor 4000' },
      { item: 'Golem Armor / Sword', tierReq: 'Tier VI–VIII', whyCraft: 'Craft cho Museum lấy SB XP rẻ', wikiTitle: 'Golem Armor' },
    ],
  },

  diamond: {
    overview: 'Nổi tiếng với Diamond Spreading (+10% kim cương miễn phí cho mọi Minion). Bạn không cần treo Diamond Minion riêng — chỉ cần gắn Diamond Spreading là tự max!',
    roadmapSteps: [
      { tierRange: 'Tier 0 → VI', targetTierNum: 6, title: 'Mở Diamond Spreading', method: 'Đào Diamond ở Deep Caverns (Obsidian Sanctuary).', location: 'Deep Caverns', coords: '-22, 100, 16', expectedRate: '20–30 phút', unlockSummary: 'Diamond Spreading' },
      { tierRange: 'Tier VI → IX', targetTierNum: 9, title: 'Gắn Spreading & Tự Max IX (50k)', method: 'Gắn Diamond Spreading vào 10–15 Minion bất kỳ (Slime/Redstone/Snow).', location: 'Private Island', expectedRate: '3–7 ngày tự động', unlockSummary: 'Refined Diamond & Crystal recipes' },
      { tierRange: 'Tier IX+', targetTierNum: 9, title: 'Tích lũy thụ động bán lời', method: 'Tiếp tục nhận kim cương miễn phí từ dàn Minion.', location: 'Private Island', expectedRate: 'Thụ động 24/7', unlockSummary: 'Thu nhập phụ ổn định' },
    ],
    requiredItems: [
      { name: 'Diamond Spreading', category: 'Minion', purpose: 'Tạo kim cương thụ động trên mọi Minion.', howToGet: 'Diamond VI / Bazaar', wikiTitle: 'Diamond Spreading' },
      { name: 'Super Compactor 3000', category: 'Minion', purpose: 'Tự nén kim cương thành Enchanted Diamond.', howToGet: 'Cobble X', wikiTitle: 'Super Compactor 3000' },
      { name: 'Mineral Armor', category: 'Giáp', purpose: 'Nếu muốn đào tay nhanh ở Deep Caverns.', howToGet: 'AH', wikiTitle: 'Mineral Armor' },
      { name: 'Silverfish Pet', category: 'Pet', purpose: '+30 Mining Wisdom.', howToGet: 'Cobble VI', wikiTitle: 'Silverfish Pet' },
    ],
    farmSources: [
      { sourceName: 'Diamond Spreading (×15 Minion)', kind: 'Minion', location: 'Private Island', yieldRate: '10k–30k/ngày miễn phí', bonusDrops: 'Tiền bán BZ/NPC', wikiTitle: 'Diamond Spreading' },
      { sourceName: 'Diamond Ore', kind: 'Khối / Quặng', location: 'Deep Caverns (Diamond Reserve)', yieldRate: '30k–60k/h', bonusDrops: 'Mining XP', wikiTitle: 'Diamond' },
    ],
    craftUsage: [
      { item: 'Diamond Spreading', tierReq: 'Tier VI', whyCraft: 'Nâng cấp rẻ & lời nhất cho Minion', wikiTitle: 'Diamond Spreading' },
      { item: 'Refined Diamond', tierReq: 'Tier IX', whyCraft: 'Nguyên liệu rèn đồ Mining Endgame', wikiTitle: 'Refined Diamond' },
      { item: 'Hardened Diamond Armor', tierReq: 'Tier VII', whyCraft: 'Giáp sớm + cho Museum lấy SB XP', wikiTitle: 'Hardened Diamond Armor' },
    ],
  },
};

// Sinh dữ liệu chi tiết đầy đủ cho 16 Collections còn lại để đảm bảo phủ 100% 24/24 Collections
function makeCollectionDetail(
  _id: string,
  name: string,
  overview: string,
  targetTierNum: number,
  midTier: number,
  location: string,
  coords: string | undefined,
  gear: string[],
  sourceKind: CollectionFarmSource['kind'],
  sourceName: string,
  rate: string,
  bonus: string,
  crafts: Array<[string, string, string, string]>,
  wikiTitle: string
): CollectionDeepDetail {
  return {
    overview,
    roadmapSteps: [
      {
        tierRange: `Tier 0 → ${Math.min(4, midTier)}`,
        targetTierNum: Math.min(4, midTier),
        title: `Mở khóa cơ bản ${name}`,
        method: `Bắt đầu thu thập ${name} trực tiếp tại ${location} để mở công thức Enchanted đầu tiên.`,
        location,
        coords,
        expectedRate: '15–30 phút',
        unlockSummary: `Mở công thức Enchanted ${name}`,
      },
      {
        tierRange: `Tier ${Math.min(4, midTier)} → ${midTier}`,
        targetTierNum: midTier,
        title: `Tăng tốc giữa chặng`,
        method: `Trang bị đầy đủ ${gear[0]} và ${gear[1] || 'Buff Wisdom'} để đẩy nhanh sản lượng.`,
        location,
        coords,
        expectedRate: rate,
        unlockSummary: crafts[0]?.[0] || `Mở công thức bậc giữa ${name}`,
      },
      {
        tierRange: `Tier ${midTier} → ${targetTierNum}`,
        targetTierNum,
        title: `Chạm mốc mục tiêu ${name} Tier ${targetTierNum}`,
        method: `Duy trì vòng lặp farm tối ưu (hoặc kết hợp Minion khi offline) cho tới khi hoàn thành.`,
        location,
        coords,
        expectedRate: rate,
        unlockSummary: crafts[crafts.length - 1]?.[0] || `Max ${name} Collection`,
      },
    ],
    requiredItems: gear.map((g, i) => ({
      name: g,
      category: i === 0 ? 'Công cụ' : i === 1 ? 'Giáp' : i === 2 ? 'Pet' : 'Minion',
      purpose: i === 0 ? `Tối ưu tốc độ thu thập ${name}.` : i === 1 ? 'Tăng chỉ số farm/sinh tồn.' : i === 2 ? 'Tăng Wisdom/Fortune hoặc tỷ lệ rơi.' : 'Tự động tích lũy khi offline.',
      howToGet: 'Bazaar / Auction House hoặc tự craft',
      wikiTitle: g.split(' (')[0].split(' /')[0],
    })),
    farmSources: [
      {
        sourceName,
        kind: sourceKind,
        location,
        coords,
        yieldRate: rate,
        bonusDrops: bonus,
        wikiTitle,
      },
      {
        sourceName: `${name} Minion (nếu có)`,
        kind: 'Minion',
        location: 'Private Island',
        yieldRate: 'Thụ động khi offline',
        bonusDrops: 'Cộng Unique Minion Craft & SB XP',
        wikiTitle: `${name.split(' &')[0]} Minion`,
      },
    ],
    craftUsage: crafts.map(([item, tierReq, whyCraft, craftWiki]) => ({
      item,
      tierReq,
      whyCraft,
      wikiTitle: craftWiki,
    })),
  };
}

Object.assign(COLLECTION_DEEP_DETAILS, {
  'lapis-lazuli': makeCollectionDetail(
    'lapis-lazuli',
    'Lapis Lazuli',
    'Mở Grand Experience Bottle, Titanic Experience Bottle và Experience Artifact — nguồn EXP thiết yếu cho Experimentation Table.',
    9, 5, 'Deep Caverns (Lapis Quarry)', '-22, 121, 16',
    ['Mithril/Titanium Drill', 'Mineral Armor', 'Silverfish Pet', 'Lapis Minion T7'],
    'Khối / Quặng', 'Lapis Ore Veins', '50k–120k/h', 'Mining XP + bán Grand EXP Bottle',
    [['Grand Experience Bottle', 'Tier V', 'Nguyên liệu Experimentation Table hằng ngày', 'Grand Experience Bottle'], ['Titanic Experience Bottle', 'Tier VII', 'Bán lời hoặc đẩy Enchanting cấp cao', 'Titanic Experience Bottle'], ['Experience Artifact', 'Tier IX', 'Epic Talisman cộng +25% XP orbs', 'Experience Artifact']],
    'Lapis Lazuli Collection'
  ),
  emerald: makeCollectionDetail(
    'emerald',
    'Emerald',
    'Mở Personal Bank (tiện ích sống còn tránh mất nửa ví coins khi chết) và Emerald Ring.',
    9, 6, 'Deep Caverns (Slimehill)', '-22, 70, 16',
    ['Mithril/Titanium Pickaxe', 'Mineral Armor', 'Silverfish Pet', 'Emerald Minion T5–T7'],
    'Khối / Quặng', 'Emerald Ore (Slimehill)', '40k–100k/h', 'Mining XP',
    [['Emerald Ring', 'Tier V', 'Uncommon Talisman rẻ', 'Emerald Ring'], ['Personal Bank', 'Tier VI', 'Rút/gửi tiền ở mọi nơi', 'Personal Bank'], ['Emerald Blade', 'Tier VIII', 'Cho Museum lấy SB XP', 'Emerald Blade']],
    'Emerald Collection'
  ),
  obsidian: makeCollectionDetail(
    'obsidian',
    'Obsidian',
    'Mở sớm Obsidian VIII để tự craft Treecapitator — công cụ bắt buộc khi cày Foraging và mở đảo Galatea.',
    8, 4, 'The End (trụ rồng & vách đá)', '-635, 22, -260',
    ['Pickaxe Efficiency V', 'Mineral Armor', 'Silverfish Pet', 'Obsidian Minion T5'],
    'Khối / Quặng', 'Obsidian Pillars (The End)', '40k–80k/h', 'Mining XP',
    [['Gravity Talisman', 'Tier III', 'Talisman miễn phí tăng MP sớm', 'Gravity Talisman'], ['Enchanted Obsidian', 'Tier IV', 'Nguyên liệu craft Treecapitator', 'Enchanted Obsidian'], ['Treecapitator', 'Tier VIII', 'Rìu chặt cây siêu tốc', 'Treecapitator']],
    'Obsidian Collection'
  ),
  mithril: makeCollectionDetail(
    'mithril',
    'Mithril',
    'Nền tảng của Dwarven Mines: mở Mithril Drill, Titanium Talisman/Ring và Beacon I–V.',
    9, 5, 'Dwarven Mines', '-10, 201, -103',
    ['Mithril Drill SX-R226', 'Glacite / Sorrow Armor', 'Silverfish Pet', 'Royal Pigeon'],
    'Khối / Quặng', 'Mithril Veins + Commissions', '60k–150k/h', 'HOTM XP + Titanium + Powder',
    [['Mithril Drill SX-R226', 'Tier V', 'Bước đệm đúc Drill cấp cao', 'Mithril Drill SX-R226'], ['Titanium Talisman/Ring', 'Tier VIII', 'Accessory Mining rất tốt', 'Titanium Talisman'], ['Beacon I–V', 'Tier IX', 'Tăng tốc toàn bộ Minion trên đảo', 'Beacon']],
    'Mithril Collection'
  ),
  gemstone: makeCollectionDetail(
    'gemstone',
    'Gemstone',
    'Mở toàn bộ Gemstone Slots, Artifact of Power và trang bị Mining Endgame. Không có Minion — bắt buộc đào tay.',
    11, 7, 'Crystal Hollows (Ruby/Jade/Topaz)', '512, 100, 512',
    ['Gemstone Gauntlet / DR-X655', 'Sorrow / Armor of Divan', 'Bal / Scatha Pet', 'Pristine V'],
    'Khối / Quặng', 'Gemstone Veins (Crystal Hollows)', '150k–500k+/h', 'Tiền cực lớn (15M–40M c/h)',
    [['Flawless Gemstone', 'Tier VII', 'Gắn vào giáp/vũ khí tăng Fortune', 'Flawless Ruby Gemstone'], ['Gemstone Gauntlet', 'Tier VII', 'Công cụ đào Gemstone giá tốt', 'Gemstone Gauntlet'], ['Artifact of Power', 'Tier X', 'Legendary Talisman chứa 5 Gemstones', 'Artifact of Power']],
    'Gemstone Collection'
  ),
  'nether-quartz': makeCollectionDetail(
    'nether-quartz',
    'Nether Quartz',
    'Mở Day Crystal & Night Crystal (2 Rare Talisman rất rẻ cho Magical Power) và Solar Panel.',
    9, 7, 'Crimson Isle (Combat 24+)', '-360, 80, -450',
    ['Titanium Drill', 'Mineral Armor', 'Silverfish Pet', 'Quartz Minion T5–T7'],
    'Khối / Quặng', 'Nether Quartz Veins', '50k–120k/h', 'Mining XP',
    [['Day Crystal', 'Tier VII', 'Rare Talisman (+Strength ban ngày)', 'Day Crystal'], ['Night Crystal', 'Tier VII', 'Rare Talisman (+Defense ban đêm)', 'Night Crystal'], ['Solar Panel', 'Tier IX', 'Minion fuel +25% ban ngày', 'Solar Panel']],
    'Nether Quartz Collection'
  ),
  'glowstone-dust': makeCollectionDetail(
    'glowstone-dust',
    'Glowstone Dust',
    'Mở Enchanted Glowstone (tăng cấp Potion Alchemy bán NPC gỡ vốn) và Gauntlet of Contagion.',
    8, 6, 'Crimson Isle (Volcano)', '-380, 110, -560',
    ['Pickaxe Efficiency V', 'Mineral Armor', 'Silverfish Pet', 'Glowstone Minion T5'],
    'Khối / Quặng', 'Glowstone Blocks', '40k–100k/h', 'Mining XP',
    [['Enchanted Glowstone', 'Tier VI', 'Nâng Potion Alchemy lên cấp cao', 'Enchanted Glowstone Dust'], ['Gauntlet of Contagion', 'Tier VIII', 'Equipment clear mob cực mạnh', 'Gauntlet of Contagion']],
    'Glowstone Dust Collection'
  ),
  slimeball: makeCollectionDetail(
    'slimeball',
    'Slimeball',
    'Mở Slime Hat (miễn knockback đầu game) và tự max miễn phí khi chạy dàn Slime Minion kiếm tiền AFK.',
    8, 6, 'Deep Caverns (Slimehill) / Private Island', '-22, 70, 16',
    ['Void Sword / AOTD', 'Ender / Dragon Armor', 'Wolf Pet', 'Slime Minion T9–T11'],
    'Minion', 'Slime Minion (Corrupt Soil + E. Hopper)', 'Tự động 24/7', 'Máy in tiền AFK số 1',
    [['Slime Hat', 'Tier VI', 'Miễn knockback miễn phí', 'Slime Hat'], ['Enchanted Slime Block', 'Tier VIII', 'Nâng cấp dàn Slime Minion T11', 'Slime Minion']],
    'Slimeball Collection'
  ),
  'oak-wood': makeCollectionDetail(
    'oak-wood',
    'Oak Wood',
    'Mở khóa Small, Medium và Large Storage giúp dàn Minion chứa được nhiều đồ hơn khi treo offline.',
    9, 7, 'Hub Forest / The Park', '-100, 72, -30',
    ['Jungle Axe / Treecapitator', 'Young Dragon Armor', 'Ocelot Pet', 'Oak Minion T4'],
    'Cây trồng / Gỗ', 'Oak Trees (Hub / Park)', '40k–90k/h', 'Foraging XP',
    [['Medium Storage', 'Tier VII', 'Mở rộng rương chứa Minion', 'Minion Storage'], ['Large Storage', 'Tier IX', 'Tránh đầy hòm khi offline lâu', 'Minion Storage']],
    'Oak Wood Collection'
  ),
  'dark-oak-wood': makeCollectionDetail(
    'dark-oak-wood',
    'Dark Oak Wood',
    'Mở Armor of Growth (nguyên liệu lên Mastiff Armor đánh Sven) và Large Foraging Sack.',
    9, 7, 'The Park (Dark Thicket)', '-350, 108, -112',
    ['Treecapitator', 'Young Dragon Armor', 'Ocelot Pet', 'Foraging Wisdom Boosters'],
    'Cây trồng / Gỗ', 'Dark Oak Trees (2×2)', '80k–160k/h', 'Cách nhanh nhất lên Foraging 12',
    [['Armor of Growth', 'Tier VII', 'Nâng lên Mastiff Armor (Sven Slayer)', 'Mastiff Armor'], ['Large Foraging Sack', 'Tier IX', 'Chứa hàng chục nghìn gỗ gọn gàng', 'Sack']],
    'Dark Oak Wood Collection'
  ),
  'sugar-cane': makeCollectionDetail(
    'sugar-cane',
    'Sugar Cane & Cocoa Beans',
    'Cung cấp Enchanted Sugar Cane (lên Alchemy 50), Speed Artifact và Enchant Replenish (từ Cocoa VII).',
    9, 8, 'The Garden', '0, 72, 0',
    ['Turing Sugar Cane Hoe / Cocoa Chopper', 'Melon / Fermento Armor', 'Rabbit / Elephant Pet', 'Lotus Equipment'],
    'Cây trồng / Gỗ', 'Garden Superfarm (Sugar Cane / Cocoa)', '100k–250k/h', 'Farming XP + Visitors Copper',
    [['Speed Ring / Artifact', 'Tier V–VIII', 'Talisman +Speed vĩnh viễn', 'Speed Artifact'], ['Enchanted Sugar Cane', 'Tier VIII', 'Nguyên liệu chính Alchemy 50', 'Enchanted Sugar Cane'], ['Replenish Enchant', 'Cocoa VII', 'Tự trồng lại cây khi farm', 'Replenish Enchantment']],
    'Cocoa Beans Collection'
  ),
  mushroom: makeCollectionDetail(
    'mushroom',
    'Mushroom',
    'Max cực nhanh khi farm Mushroom Superfarm để kéo Farming 15 → 60, mở Night Vision Charm miễn phí MP.',
    9, 7, 'The Garden (Mushroom Superfarm)', '0, 72, 0',
    ['Fungi Cutter (Cultivating)', 'Melon / Fermento Armor', 'Rabbit Pet', 'Rancher’s Boots'],
    'Cây trồng / Gỗ', 'Mushroom Superfarm (5 Plot)', '80k–200k/h', 'Farming XP cao nhất + Burrowing Spores',
    [['Night Vision Charm', 'Tier VII', 'Common Talisman miễn phí MP', 'Night Vision Charm'], ['Enchanted Mushroom', 'Tier IV', 'Phục vụ Visitors & Alchemy', 'Mushroom']],
    'Mushroom Collection'
  ),
  melon: makeCollectionDetail(
    'melon',
    'Melon',
    'Mở khóa Melon Armor (khởi đầu chuỗi giáp Farming meta → Cropie → Squash → Fermento) & là cây kiếm tiền số 1.',
    9, 7, 'The Garden (Plot Melon)', '0, 72, 0',
    ['Melon Dicer 1.0–3.0 (Bountiful)', 'Melon / Fermento Armor', 'Mooshroom Cow / Elephant Pet', 'Lotus Equipment'],
    'Cây trồng / Gỗ', 'Melon Superfarm (The Garden)', '150k–400k+/h', 'Tiền bán NPC cực ổn định + RNGesus Dicer',
    [['Melon Armor', 'Tier VII', 'Giáp Farming 25 (lên Fermento)', 'Melon Armor'], ['Enchanted Melon Block', 'Tier VI', 'Bán NPC kiếm tiền', 'Melon']],
    'Melon Collection'
  ),
  'raw-fish': makeCollectionDetail(
    'raw-fish',
    'Raw Fish & Sponge',
    'Mở khóa Fishing Sack, Sponge → Shark Scale Armor và Water Orb.',
    11, 6, 'Backwater Bayou (Hotspot)', '-22, 72, 16',
    ['Rod of the Sea (Expertise)', 'Shark Scale Armor', 'Ammonite / Squid Pet', 'Fishing Minion T7–T11'],
    'Câu cá', 'Backwater Bayou Hotspot', '3k–10k/h', 'Fishing XP + Sponge/Shark Fin',
    [['Fishing Sack', 'Tier VI', 'Chứa cá gọn gàng', 'Sack'], ['Water Orb', 'Tier IX', 'Talisman & nâng cấp câu cá', 'Water Orb'], ['Shark Scale Armor', 'Sponge IX', 'Giáp câu cá nước meta', 'Shark Scale Armor']],
    'Raw Fish Collection'
  ),
  'ink-sac': makeCollectionDetail(
    'ink-sac',
    'Ink Sac',
    'Mở Bait Ring (tiết kiệm 5% mồi câu) và Ink Wand. Cách nhanh nhất là bật mưa tại The Park kèm Squid Pet.',
    9, 7, 'The Park (Rain)', '-330, 75, -60',
    ['Rod of the Sea', 'Shark Scale Armor', 'Squid Pet (bắt buộc!)', 'Dark / Spiked Bait'],
    'Câu cá', 'Night Squid (The Park khi mưa)', '800–2,000/h', 'Fishing XP + Ink Sac x2',
    [['Dark Bait', 'Tier IV', 'Tăng tỷ lệ câu Night Squid', 'Dark Bait'], ['Bait Ring', 'Tier VII', 'Rare Talisman tiết kiệm 5% mồi', 'Bait Ring'], ['Ink Wand', 'Tier IX', 'Vũ khí phép vui & cho Museum', 'Ink Wand']],
    'Ink Sac Collection'
  ),
  'rotten-flesh': makeCollectionDetail(
    'rotten-flesh',
    'Rotten Flesh & Bone',
    'Mở Zombie’s Heart → Crystalized Heart → Reaper Mask (+2× Healing cực mạnh cho Tank Dungeon & Slayer).',
    9, 6, 'Hub Crypt (Crypt Ghoul)', '-152, 65, -90',
    ['Revenant / Reaper Falchion', 'Shadow Assassin / Necron', 'Wolf Pet', 'Revenant Minion'],
    'Quái vật', 'Crypt Ghoul (Hub Crypt)', '15k–40k/h', 'Revenant Slayer XP + Combat XP',
    [['Zombie’s Heart', 'Tier VI', 'Nhân đôi hồi máu cơ bản', 'Zombie’s Heart'], ['Revenant Viscera', 'Tier VIII', 'Nguyên liệu craft đồ Rev Slayer', 'Revenant Viscera'], ['Reaper Mask', 'Tier IX', 'Mũ Tank & Slayer mạnh nhất', 'Reaper Mask']],
    'Rotten Flesh Collection'
  ),
});
