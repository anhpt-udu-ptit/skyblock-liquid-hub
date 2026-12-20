export type RoadmapStage =
  | 'Starter (Lv 0–15)'
  | 'Early Game (Lv 15–45)'
  | 'Early-Mid (Lv 45–90)'
  | 'Mid Game (Lv 90–160)'
  | 'Late Game (Lv 160–260)'
  | 'End Game (Lv 260+)';

export interface RoadmapSubStep {
  id: string;
  title: string;
  details: string[];
}

export interface RoadmapStep {
  id: string;
  stage: RoadmapStage;
  title: string;
  description: string;
  subSteps: RoadmapSubStep[];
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
    description: 'Đến Community Center nói chuyện Elizabeth nhận 1 Booster Cookie free, và làm Security Quest tại Brigette để nhận thêm 1 Cookie free (tổng 8 ngày buff!).',
    subSteps: [
      {
        id: 'st-1-1',
        title: 'Đi qua cổng Portal trên Private Island vào Hub',
        details: [
          'Từ Private Island đi thẳng qua cổng Portal màu tím để tới Hub tại (-3, 70, -70).',
          'Mở SkyBlock Menu (Nether Star) kiểm tra mục SkyBlock Levels để nắm các mốc mở tính năng tiếp theo.',
        ],
      },
      {
        id: 'st-1-2',
        title: 'Nhận Booster Cookie miễn phí đầu tiên từ Elizabeth',
        details: [
          'Từ Hub đi thẳng hướng Bắc vào tòa nhà mái vòm Community Center (2, 72, -104).',
          'Nói chuyện với Elizabeth → bấm biểu tượng Booster Cookie để nhận 1 cái miễn phí (mỗi tài khoản 1 lần).',
          'Lưu ý Cookie miễn phí có thể bị khóa giao dịch (Soulbound) nên hãy ăn trực tiếp thay vì tìm cách bán.',
        ],
      },
      {
        id: 'st-1-3',
        title: 'Làm Security Quest tại Brigette ở SkyBlock Lv.10',
        details: [
          'Khi đạt SkyBlock Level 10, gặp Brigette (-5, 72, -110) ngay cạnh Community Center.',
          'Hoàn thành các bước xác minh bảo mật tài khoản (2FA/Email) để nhận thêm 1 Booster Cookie miễn phí thứ 2.',
        ],
      },
      {
        id: 'st-1-4',
        title: 'Kích hoạt Booster Cookie & tối ưu Bits',
        details: [
          'Cầm Booster Cookie trên tay rồi chuột phải để ăn (4 ngày buff liên tục: +25% Skill Wisdom, +15 Magic Find, giữ nguyên coins khi chết).',
          'Tận dụng Bits tích được trong 4 ngày để đổi God Potion (1,500 Bits) tại Elizabeth giúp tăng toàn bộ chỉ số & tốc độ chạy.',
        ],
      },
    ],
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
    subSteps: [
      {
        id: 'st-2-1',
        title: 'Mở khóa mục Account & Profile Upgrades',
        details: [
          'Đạt SkyBlock Level 3 (thu hoạch vài cây Wheat hoặc chặt gỗ gần Hub là đủ).',
          'Gặp Elizabeth (2, 72, -104) → chọn biểu tượng bàn chế tạo "Account & Profile Upgrades".',
        ],
      },
      {
        id: 'st-2-2',
        title: 'Ưu tiên 1: Nâng cấp Accessory Bag Slots',
        details: [
          'Bắt đầu nâng cấp Accessory Bag Slots ngay vì ô túi phụ kiện quyết định trực tiếp lượng Magical Power.',
          'Nâng cấp hoàn toàn miễn phí nhưng cần chờ từ vài giờ đến vài ngày — hãy luôn giữ 1 ô nâng cấp đang chạy.',
        ],
      },
      {
        id: 'st-2-3',
        title: 'Ưu tiên 2: Profile Minion Slots & Ender Chest Pages',
        details: [
          'Sau khi xong Accessory Bag, chuyển sang nâng Minion Slots để tăng nguồn tiền thụ động trên Private Island.',
          'Xen kẽ mở thêm Ender Chest Pages nếu bạn bắt đầu thiếu chỗ chứa đồ khi đi Dungeon hoặc Mining.',
        ],
      },
      {
        id: 'st-2-4',
        title: 'Ưu tiên 3: Bazaar Flipper & Allowance',
        details: [
          'Nâng cấp Bazaar Flipper giúp giảm thuế bán trên Bazaar — rất lợi khi lật kèo số lượng lớn.',
          'Nếu còn thời gian trống, nâng Allowance để nhận thêm vài chục nghìn coins miễn phí mỗi ngày.',
        ],
      },
    ],
    f2pPriority: true,
    f2pTip: 'Thứ tự vàng: Accessory Bag Slots → Minion Slots → Ender Chest Pages → Bazaar Flipper.',
    targetIslandId: 'hub',
    wikiTitle: 'Elizabeth',
  },
  {
    id: 'st-3',
    stage: 'Starter (Lv 0–15)',
    title: 'Mở Khóa Bazaar ở SkyBlock Level 7',
    description: 'Chặt cây ở The Park, đào cát/đá, thu hoạch Wheat ở Hub/Barn và mở các Collection cấp 1 để đạt nhanh SB Level 7.',
    subSteps: [
      {
        id: 'st-3-1',
        title: 'Thu hoạch Wheat & mở Farming Collection đầu tiên',
        details: [
          'Chạy ra ruộng lúa cạnh Hub (-30, 70, -40) hoặc qua cổng vào The Barn.',
          'Thu hoạch Wheat, Carrot, Potato và bán bớt cho NPC Merchant để kiếm vài nghìn coins đầu tiên.',
        ],
      },
      {
        id: 'st-3-2',
        title: 'Chặt đủ 6 loại gỗ ở The Park',
        details: [
          'Đi về hướng Tây Hub để vào The Park (Oak, Birch, Spruce, Dark Oak, Acacia, Jungle).',
          'Mỗi loại gỗ mở Collection I cho thêm SkyBlock XP và Foraging XP nhanh hơn rất nhiều so với đánh quái.',
        ],
      },
      {
        id: 'st-3-3',
        title: 'Đào quặng ở Coal Mine để chạm SB Level 7',
        details: [
          'Vào Coal Mine ngay sát Hub đào Coal, Iron và Stone để lấy Mining Collection I.',
          'Kết hợp mở Fairy Souls trên đường đi và nói chuyện với các NPC ở Hub để nhận XP miễn phí.',
        ],
      },
      {
        id: 'st-3-4',
        title: 'Mở giao diện Bazaar & đặt Buy/Sell Order đầu tiên',
        details: [
          'Đạt SkyBlock Level 7 → đến khu Bazaar (-32, 70, -78) (hoặc gõ /bz nếu đã ăn Booster Cookie).',
          'Tập thói quen dùng "Create Buy Order" và "Create Sell Offer" thay vì mua/bán nhanh để lời thêm 10%–25%.',
        ],
      },
    ],
    f2pPriority: true,
    f2pTip: 'Có Bazaar là bạn có thể kiếm tiền ngay bằng cách bán tài nguyên thô & dùng tab Thị Trường / Tính Toán để flip.',
    targetIslandId: 'hub',
    wikiTitle: 'Bazaar',
  },
  {
    id: 'st-4',
    stage: 'Starter (Lv 0–15)',
    title: 'Mở /cf (Chocolate Factory) & Minion Đầu Tiên',
    description: 'Gõ /cf để chạy Chocolate Factory thụ động. Đặt Cobblestone Minion, Redstone Minion và Lapis Minion trên Private Island.',
    subSteps: [
      {
        id: 'st-4-1',
        title: 'Khởi động Chocolate Factory bằng lệnh /cf',
        details: [
          'Gõ /cf ở bất kỳ đâu để mở giao diện Chocolate Factory.',
          'Bấm thu hoạch chocolate thủ công lúc đầu để thuê Rabbit Employee đầu tiên sinh chocolate tự động.',
        ],
      },
      {
        id: 'st-4-2',
        title: 'Nâng cấp Coach Jackrabbit & tìm trứng ở Hoppity',
        details: [
          'Ưu tiên nâng các Rabbit Employee rẻ nhất để tăng sản lượng Chocolate mỗi giây.',
          'Vào sự kiện Hoppity’s Hunt định kỳ để nhặt trứng Chocolate Rabbit mở khóa SkyBlock XP và buff.',
        ],
      },
      {
        id: 'st-4-3',
        title: 'Đặt Redstone Minion & Lapis Minion trên đảo',
        details: [
          'Đặt tối thiểu 2–3 Redstone Minion để tự mở rộng Accessory Bag miễn phí lên tối đa.',
          'Thêm Cobblestone Minion và Lapis Minion để lấy đá/nguyên liệu nâng cấp Minion và bán trên Bazaar.',
        ],
      },
      {
        id: 'st-4-4',
        title: 'Mở khóa nhanh 10–12 Minion Slots',
        details: [
          'Craft mỗi loại Minion khác nhau lên Tier 1 → Tier 4 (rất rẻ khi mua nguyên liệu trên Bazaar).',
          'Mỗi mốc unique minion mới sẽ mở thêm 1 slot miễn phí giúp tăng gấp đôi thu nhập thụ động.',
        ],
      },
    ],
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
    subSteps: [
      {
        id: 'st-5-1',
        title: 'Nhận Iron Pickaxe có Smelting Touch từ Lazy Miner',
        details: [
          'Vào Gold Mine (qua cổng Bắc Hub), đi lên phía trên gặp Lazy Miner (-20, 76, -305).',
          'Đi xuống hang động ngay bên dưới (-20, 56, -330) để nhặt Iron Pickaxe có sẵn Smelting Touch (tự nung quặng).',
        ],
      },
      {
        id: 'st-5-2',
        title: 'Mua Undead Sword tại Hub Weaponsmith',
        details: [
          'Về Hub gặp Weaponsmith (-28, 70, -56) mua Undead Sword (~100 coins) — gây +100% sát thương lên Zombie & Skeleton.',
          'Enchant Sharpness V và First Strike IV để giết quái nhanh trong Deep Caverns.',
        ],
      },
      {
        id: 'st-5-3',
        title: 'Farm Lapis Zombie ở tầng 2 Deep Caverns',
        details: [
          'Xuống Deep Caverns tầng 2 (Lapis Quarry) đánh Lapis Zombie để nhặt đủ 4 mảnh Lapis Armor.',
          'Nếu thiếu 1 mảnh sau 10 phút, mua luôn mảnh đó trên Auction House cho đỡ mất thời gian.',
        ],
      },
      {
        id: 'st-5-4',
        title: 'Làm Quest Rhys mở khóa Dwarven Mines',
        details: [
          'Xuống tầng đáy Obsidian Sanctuary (tầng 6) gặp Rhys để nhận nhiệm vụ đưa 10× quặng Enchanted.',
          'Mua nhanh 10× Enchanted Redstone hoặc Coal trên Bazaar để nộp ngay và mở cổng Dwarven Mines.',
        ],
      },
    ],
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
    description: 'Đạt Combat XII (12), vào The End nói chuyện Lone Adventurer. Mua Void Sword (200k) và farm Enderman rơi full Ender Armor + Ender Equipment.',
    subSteps: [
      {
        id: 'eg-1-1',
        title: 'Cày Combat XII (12) tại Crypt Ghoul',
        details: [
          'Đi vào nghĩa trang Hub → xuống hang Crypt Ghoul (-152, 65, -90) với Undead Sword (có Smite V càng tốt).',
          'Kết hợp đánh Spider ở Spider’s Den hoặc cày Bestiary milestone để lên nhanh Combat 12.',
        ],
      },
      {
        id: 'eg-1-2',
        title: 'Vào cổng The End & gặp Lone Adventurer',
        details: [
          'Leo lên đỉnh Spider’s Den (-200, 125, -245) rồi đi qua cổng lớn sang đảo The End.',
          'Nói chuyện với Lone Adventurer (-502, 101, -275) để nhận chuỗi nhiệm vụ mở khóa Void Sword.',
        ],
      },
      {
        id: 'eg-1-3',
        title: 'Mua Void Sword & farm đủ 4 mảnh Ender Armor',
        details: [
          'Mua Void Sword (200,000 coins) từ Lone Adventurer — sức mạnh tăng mạnh theo mỗi mảnh Ender Armor đang mặc.',
          'Đánh Enderman 4,500 HP ở khu vực ngoài để nhặt đủ 4 mảnh Ender Armor (rất mạnh khi đứng trên đảo The End).',
        ],
      },
      {
        id: 'eg-1-4',
        title: 'Hoàn tất 4 món Ender Equipment',
        details: [
          'Tiếp tục farm Enderman, Watcher và Obsidian Defender để rơi đủ 4 món Ender Equipment (Necklace, Cloak, Belt, Gauntlet).',
          'Reforge Ender Armor sang Fierce để đủ Crit Chance 100% và tăng Crit Damage.',
        ],
      },
    ],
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
    subSteps: [
      {
        id: 'eg-2-1',
        title: 'Mua Grappling Hook giá rẻ trên AH',
        details: [
          'Mở Auction House (phím tắt /ah khi có Cookie) lọc BIN thấp nhất mua Grappling Hook (~3k–5k coins).',
          'Hoặc tự craft từ 3× Enchanted String + 2× Stick trong mục Chế Tạo nếu đã mở String Collection VII.',
        ],
      },
      {
        id: 'eg-2-2',
        title: 'Sắm Aspect of the End (AOTE)',
        details: [
          'Mua Aspect of the End (AOTE) trên Auction House (~150k–250k coins).',
          'Chuột phải để dịch chuyển tức thời 8 block về phía trước — cực kỳ tiện để đi lại và nhặt Fairy Souls.',
        ],
      },
      {
        id: 'eg-2-3',
        title: 'Nâng cấp Ultimate Wise V khi đủ vốn',
        details: [
          'Gắn enchant Ultimate Wise V vào AOTE giúp giảm 50% lượng Mana tiêu hao mỗi lần dịch chuyển.',
          'Kết hợp AOTE + Grappling Hook sẽ giúp bạn di chuyển nhanh hơn hầu hết Travel Scroll trên đảo lớn.',
        ],
      },
      {
        id: 'eg-2-4',
        title: 'Tập combo di chuyển để cày nhanh hơn',
        details: [
          'Móc Grappling Hook về phía trước để lấy đà rồi bấm chuột phải AOTE để vượt địa hình sâu hoặc vách núi.',
          'Đặt AOTE và Grappling Hook ở 2 ô hotbar cạnh nhau để đổi tay mượt mà.',
        ],
      },
    ],
    f2pPriority: true,
    f2pTip: 'Non-Rank không dùng được Epic Travel Scroll, nên AOTE + Grappling Hook là đôi chân chính của bạn!',
    targetIslandId: 'hub',
    wikiTitle: 'Aspect of the End',
  },
  {
    id: 'eg-3',
    stage: 'Early Game (Lv 15–45)',
    title: 'Đạt 150–200 Magical Power (Accessories)',
    description: 'Gom các Talisman/Ring rẻ nhất (dưới 50k–100k) bỏ vào Accessory Bag, nói chuyện Maxwell ở Hub để chọn Power Stone.',
    subSteps: [
      {
        id: 'eg-3-1',
        title: 'Mua bộ Talisman cơ bản tại Hub Adventurer NPC',
        details: [
          'Gặp Adventurer ở Hub (-41, 70, -64) mua ngay Zombie Talisman, Skeleton Talisman, Village Affinity Talisman, Mine Affinity Talisman, Intimidation Talisman và Scavenger Talisman.',
          'Mỗi món chỉ tốn vài trăm đến vài nghìn coins nhưng cho lượng Magical Power đầu game rất lớn.',
        ],
      },
      {
        id: 'eg-3-2',
        title: 'Lấy Melody’s Hair miễn phí tại The Park',
        details: [
          'Leo lên đỉnh The Park gặp Melody (-385, 109, -48) để chơi đàn Harp.',
          'Hoàn thành bài hát cuối để nhận phụ kiện EPIC miễn phí Melody’s Hair (+16 MP khi Recombobulate hoặc +12 MP gốc).',
        ],
      },
      {
        id: 'eg-3-3',
        title: 'Chạy End Race lấy Pig’s Foot',
        details: [
          'Tại đảo The End gặp Guber (-512, 101, -264) để nhận nhiệm vụ chạy đua End Race.',
          'Dùng AOTE + Grappling Hook hoàn thành đường đua dưới 48 giây để nhận Pig’s Foot (RARE).',
        ],
      },
      {
        id: 'eg-3-4',
        title: 'Chọn Power Stone tại Maxwell ở Hub',
        details: [
          'Mở kho phụ kiện Redstone Collection đủ rộng rồi gặp Maxwell (-25, 70, -100) tại tòa nhà Thaumaturgist.',
          'Mua 9× Luxurious Spool trên Bazaar để mở khóa Power Stone Silky (tăng mạnh Crit Damage rất rẻ cho đầu game).',
        ],
      },
    ],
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
    subSteps: [
      {
        id: 'eg-4-1',
        title: 'Farm Glacite Walker ở Great Ice Wall',
        details: [
          'Vào Dwarven Mines đi xuống cầu thang tới Great Ice Wall (0, 128, 160).',
          'Đánh Glacite Walker bằng Pickaxe (sát thương của cuốc cao hơn kiếm trên quái này) để rơi đủ 4 mảnh Glacite Armor.',
        ],
      },
      {
        id: 'eg-4-2',
        title: 'Mua Fractured Mithril Pickaxe tại Bubu',
        details: [
          'Gặp NPC Bubu (-10, 200, -103) tại Dwarven Village để mua Fractured Mithril Pickaxe (~10k coins).',
          'Có đủ Breaking Power để đào Mithril và nâng cấp dần lên Bandaged / Titanium Pickaxe.',
        ],
      },
      {
        id: 'eg-4-3',
        title: 'Làm 4 Daily Commissions mỗi ngày',
        details: [
          'Nhận nhiệm vụ tại King (129, 196, 195) hoặc Emissary gần lối vào Dwarven Mines.',
          '4 Commission đầu tiên mỗi ngày được cộng thưởng Heart of the Mountain XP rất lớn (bonus 900 XP mỗi cái).',
        ],
      },
      {
        id: 'eg-4-4',
        title: 'Phân bổ cây Heart of the Mountain đầu game',
        details: [
          'Ưu tiên nâng Mining Speed, Mining Fortune và Titanium Insanium để tăng tốc độ làm Commission.',
          'Giữ chuỗi 4 nhiệm vụ đều đặn ~10 ngày là bạn sẽ đạt HOTM 4–5 sẵn sàng mở Crystal Hollows.',
        ],
      },
    ],
    f2pPriority: false,
    f2pTip: '4 Commission đầu ngày cho bonus HOTM XP rất lớn — làm đều đặn 10 ngày là lên HOTM 4–5.',
    targetIslandId: 'dwarven-mines',
    wikiTitle: 'Heart of the Mountain',
  },
  {
    id: 'eg-5',
    stage: 'Early Game (Lv 15–45)',
    title: 'Mở The Garden & Farm Plot Đầu Tiên',
    description: 'Đạt SB Level 5, vào The Garden làm quest Sam, mở khóa Plot 1–2 và bắt đầu cày Jacob’s Farming Contest kiếm Jacob Ticket.',
    subSteps: [
      {
        id: 'eg-5-1',
        title: 'Mở khóa The Garden qua NPC Sam',
        details: [
          'Khi đạt SkyBlock Level 5, nói chuyện với Sam ở Hub (hoặc gõ /warp garden).',
          'Nhận Sam’s Scythe miễn phí và hoàn thành hướng dẫn cơ bản để mở khóa bàn quản lý Desk.',
        ],
      },
      {
        id: 'eg-5-2',
        title: 'Dọn cỏ Plot 1 & áp dụng Preset nông trại',
        details: [
          'Vào Plot 1 dọn sạch cỏ, đá và cây cối cho tới khi đạt 100% Cleaned.',
          'Mở Desk → chọn Preset có sẵn (Wheat / Carrot / Melon) để hệ thống tự xây luống ruộng thẳng hàng.',
        ],
      },
      {
        id: 'eg-5-3',
        title: 'Phục vụ Garden Visitors để lên Garden Level',
        details: [
          'Mỗi khi có NPC ghé thăm trước cổng Garden, mua đúng nông sản trên Bazaar nộp để nhận Copper & Farming XP.',
          'Dùng Copper tích được mua Lotus Equipment tại SkyMart tăng Farming Fortune.',
        ],
      },
      {
        id: 'eg-5-4',
        title: 'Tham gia Jacob’s Farming Contest mỗi giờ',
        details: [
          'Contest diễn ra ở phút :15 mỗi giờ ngoài đời thực kéo dài 20 phút.',
          'Chỉ cần thu hoạch tối thiểu 100 nông sản đúng loại để nhận Jacob Ticket (bán được giá hoặc dùng đổi sách).',
        ],
      },
    ],
    f2pPriority: true,
    f2pTip: 'Garden là nguồn tiền ổn định nhất đầu game (4M–8M/giờ với đồ rẻ).',
    targetIslandId: 'garden',
    wikiTitle: 'The Garden',
  },

  // 3. Early-Mid
  {
    id: 'em-1',
    stage: 'Early-Mid (Lv 45–90)',
    title: 'Farm Zealot / Rift Kiếm Booster Cookie Đầu Tiên Bằng Coin',
    description: 'Cày Summoning Eye ở Dragon’s Nest hoặc vào Rift Dimension (miễn phí mỗi 4h) kiếm tiền mua Booster Cookie trên Bazaar để duy trì Bits.',
    subSteps: [
      {
        id: 'em-1-1',
        title: 'Kiểm tra ngưỡng 1-hit Zealot (13,000 HP)',
        details: [
          'Xuống tầng đáy The End vào Dragon’s Nest (-671, 5, -275) đánh thử Zealot bằng Void Sword + Ender Armor.',
          'Nếu chưa 1-hit được, quay lại gom thêm Talisman (lên 180–220 MP) và nâng cấp God Potion.',
        ],
      },
      {
        id: 'em-1-2',
        title: 'Farm Special Zealot lấy Summoning Eye',
        details: [
          'Cứ mỗi ~420 Zealot bị hạ sẽ xuất hiện 1 Special Zealot (cầm cổng End) — giết ngay để nhặt Summoning Eye.',
          'Bán Summoning Eye trên Bazaar bằng Sell Offer để tối đa hóa lợi nhuận (~1M+ coins/mắt).',
        ],
      },
      {
        id: 'em-1-3',
        title: 'Kết hợp chạy Rift Dimension miễn phí mỗi 4 giờ',
        details: [
          'Gặp Wizard trên đỉnh Wizard Tower ở Hub để vào Rift Dimension miễn phí mỗi 4 tiếng.',
          'Farm Motes / Reflection Books / Half-Eaten Carrot đổi thành vật phẩm bán được trên Bazaar để kiếm tiền đều.',
        ],
      },
      {
        id: 'em-1-4',
        title: 'Mua Booster Cookie bằng coins & duy trì Fame Rank',
        details: [
          'Dùng tiền bán Summoning Eye và đồ Rift để mua Booster Cookie trên Bazaar (Buy Order).',
          'Mỗi khi tiêu Bits mua God Potion (bán hoặc dùng), Fame Rank tăng dần giúp Cookie sau này tự hòa vốn.',
        ],
      },
    ],
    f2pPriority: true,
    f2pTip: 'Khi Fame Rank tăng dần nhờ tiêu Bits (mua God Potion bán lại hoặc tự dùng), Cookie sẽ tự hòa vốn gần như 100%!',
    targetIslandId: 'rift',
    wikiTitle: 'Rift Dimension',
  },
  {
    id: 'em-2',
    stage: 'Early-Mid (Lv 45–90)',
    title: 'Mua Personal Compactor 4000 & Super Compactor 3000',
    description: 'Personal Compactor 4000 tự nén đồ khi farm/đào (tiết kiệm cực nhiều thời gian). Lắp Super Compactor 3000 cho toàn bộ Minion.',
    subSteps: [
      {
        id: 'em-2-1',
        title: 'Sắm Personal Compactor 4000',
        details: [
          'Mua Personal Compactor 4000 trên Auction House hoặc tự craft trong mục Chế Tạo (cần Redstone Collection IX).',
          'Bỏ vào Accessory Bag vẫn hoạt động bình thường VÀ cộng thêm Magical Power!',
        ],
      },
      {
        id: 'em-2-2',
        title: 'Cài đặt vật phẩm tự nén khi đi farm/đào',
        details: [
          'Chuột phải vào Personal Compactor 4000 → đặt mẫu các vật phẩm Enchanted hay thu thập (như Enchanted Wheat, Mithril, Ender Pearl...).',
          'Mỗi khi túi đầy đủ 160 vật phẩm thường, máy sẽ tự nén thành 1 bản Enchanted.',
        ],
      },
      {
        id: 'em-2-3',
        title: 'Trang bị Super Compactor 3000 cho Minion',
        details: [
          'Mua Super Compactor 3000 trên Bazaar lắp vào từng Minion để tránh bị đầy rương khi offline.',
          'Kết hợp Enchanted Lava Bucket (+25% tốc độ vĩnh viễn) giúp tăng đáng kể sản lượng mỗi ngày.',
        ],
      },
      {
        id: 'em-2-4',
        title: 'Hoàn thiện đội hình 12–16 Minion sinh lời',
        details: [
          'Ưu tiên Slime Minion (kèm Corrupt Soil + Hopper nếu có vốn) hoặc Redstone / Lapis / Cobblestone Minion.',
          'Canh Mayor Derpy (+50% toàn bộ Skill XP) để thu hoạch Minion nhận lượng XP khổng lồ.',
        ],
      },
    ],
    f2pPriority: true,
    f2pTip: 'Ưu tiên 12–16 Minion Slots với Slime Minion / Redstone Minion / Cobblestone Minion có Enchanted Lava Bucket.',
    targetIslandId: 'private-island',
    wikiTitle: 'Personal Compactor 4000',
  },
  {
    id: 'em-3',
    stage: 'Early-Mid (Lv 45–90)',
    title: 'Nâng Giáp Dragon (Young / Strong) & Bắt Đầu Catacombs F1–F3',
    description: 'Mua Young Dragon Armor (chạy nhanh farm Zealot) hoặc Strong Dragon Armor + Aspect of the Dragons (AOTD) để đi Dungeon F1–F3.',
    subSteps: [
      {
        id: 'em-3-1',
        title: 'Chọn bộ Dragon Armor phù hợp lối chơi',
        details: [
          'Mua Young Dragon Armor nếu bạn thích chạy siêu nhanh để farm Zealot và nhặt tài nguyên ngoài trời.',
          'Chọn Strong Dragon Armor (hoặc Unstable Dragon Armor giá rẻ) nếu muốn sát thương cao đi Dungeon và Slayer.',
        ],
      },
      {
        id: 'em-3-2',
        title: 'Nâng cấp vũ khí lên Aspect of the Dragons (AOTD)',
        details: [
          'Mua Aspect of the Dragons (AOTD) yêu cầu Combat 18 — sát thương gốc cực tốt và kỹ năng thổi lùi quái.',
          'Enchant Sharpness VI, Critical VI, First Strike IV và gắn reforge Sharp hoặc Spicy.',
        ],
      },
      {
        id: 'em-3-3',
        title: 'Vào Dungeon Hub & đi Catacombs qua Mort',
        details: [
          'Đi tới Dungeon Hub nói chuyện Mort (-28, 121, 0) dùng /pf (Party Finder) hoàn thành Entrance → Floor 1 → Floor 3.',
          'Học cách phá Crypt, mở Secrets và không chết oan để giữ điểm S/S+ nhận rương cuối.',
        ],
      },
      {
        id: 'em-3-4',
        title: 'Nâng cấp sao (Stars) tại Malik',
        details: [
          'Gặp Malik (-32, 121, -8) trong Dungeon Hub để biến vũ khí/giáp Dragon thành Dungeonized (khi đủ Catacombs) và nâng sao.',
          'Mỗi ngôi sao cộng thêm +10% toàn bộ chỉ số bên trong Catacombs.',
        ],
      },
    ],
    f2pPriority: false,
    f2pTip: 'Non-Rank chỉ có 2 slot Wardrobe! Hãy dùng 1 slot cho bộ Combat/Dungeon và 1 slot cho bộ Mining/Farming.',
    targetIslandId: 'dungeon-hub',
    wikiTitle: 'Dragon Armor',
  },
  {
    id: 'em-4',
    stage: 'Early-Mid (Lv 45–90)',
    title: 'Đạt 300+ Magical Power & Mở Các Slayer Cấp 4–5',
    description: 'Cày Revenant Horror, Tarantula Broodfather, Sven Packmaster lên cấp 4–6 để mở Wand of Mending và Mana Flux Power Orb.',
    subSteps: [
      {
        id: 'em-4-1',
        title: 'Cày Revenant Slayer mở Wand of Mending',
        details: [
          'Gặp Maddox (-80, 56, -68) dưới hầm quán rượu Hub để nhận nhiệm vụ Revenant Horror.',
          'Cày đến Zombie Slayer Level 3 để dùng Wand of Mending (và Level 6 để dùng Wand of Restoration hồi máu liên tục).',
        ],
      },
      {
        id: 'em-4-2',
        title: 'Cày Sven Packmaster mở Mana Flux Power Orb',
        details: [
          'Lên Howling Cave (-360, 62, -15) ở The Park đánh sói để gọi boss Sven Packmaster (đánh dưới nước cho an toàn).',
          'Đạt Wolf Slayer Level 6 để craft hoặc mua Mana Flux Power Orb — hồi máu & tăng +50% hồi Mana.',
        ],
      },
      {
        id: 'em-4-3',
        title: 'Lên Tarantula Broodfather cấp 4–5',
        details: [
          'Vào Spider’s Den đánh nhện trong hang sâu để cày nhanh Tarantula Slayer.',
          'Mở khóa thêm công thức Talisman/Ring giá rẻ giúp tăng Magical Power dễ dàng.',
        ],
      },
      {
        id: 'em-4-4',
        title: 'Gom Accessory tầm trung vượt mốc 300 MP',
        details: [
          'Ưu tiên mua các Accessory giá từ 200k–1M coins (hoặc tự craft từ Collection đã mở).',
          'Quay lại Maxwell chọn Power Stone phù hợp class (Itchy/Bloody cho Melee, Sighted cho Mage).',
        ],
      },
    ],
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
    subSteps: [
      {
        id: 'mg-1-1',
        title: 'Cày Catacombs lên Level 14+ tại F3–F4',
        details: [
          'Dùng Party Finder (/pf) chọn các nhóm có Tank hoặc Healer ổn định đi F3–F4.',
          'Nhớ mua Defuse Kit, Spirit Leap và Superboom TNT để không bị kẹt trong phòng puzzle/secret.',
        ],
      },
      {
        id: 'mg-1-2',
        title: 'Hoàn thành Floor 5 (Livid) ít nhất 1 lần',
        details: [
          'Trong phòng boss F5, đánh đúng Livid thật (nhìn màu len trên trần phòng trùng với màu áo Livid).',
          'Hoàn tất F5 để mở khóa quyền sử dụng Shadow Assassin Armor và Livid Dagger.',
        ],
      },
      {
        id: 'mg-1-3',
        title: 'Sắm bộ 3/4 Shadow Assassin + Zombie Knight Chestplate',
        details: [
          'Nếu chưa đủ tiền mua áo SA đắt đỏ, hãy mua 3/4 Shadow Assassin Armor kết hợp Zombie Knight Chestplate (Legendary F5+).',
          'Gắn reforge Ancient (hoặc Fierce lúc tiết kiệm) và nâng đủ 5 Stars tại Malik.',
        ],
      },
      {
        id: 'mg-1-4',
        title: 'Nâng vũ khí lên Livid Dagger hoặc Bouquet of Lies',
        details: [
          'Livid Dagger có sẵn 100% Crit Chance & Attack Speed rất dễ dùng để đánh Boss/Slayer.',
          'Bouquet of Lies rẻ hơn/dọn quái rộng hơn trong Catacombs F5–F6.',
        ],
      },
    ],
    f2pPriority: false,
    f2pTip: 'Dùng Party Finder (/pf) miễn phí, luyện thuộc đường secret cơ bản để được nhận vào party nhanh.',
    targetIslandId: 'dungeon-hub',
    wikiTitle: 'Shadow Assassin Armor',
  },
  {
    id: 'mg-2',
    stage: 'Mid Game (Lv 90–160)',
    title: 'Mở Khóa Crystal Hollows & Lên HOTM 6–7',
    description: 'Chế tạo Ruby Drill hoặc Gemstone Gauntlet, bắt đầu Powder Mining ở Jungle / Precursor Remnants để kiếm Mithril & Gemstone Powder.',
    subSteps: [
      {
        id: 'mg-2-1',
        title: 'Mua vé vào Crystal Hollows tại Gwendolyn',
        details: [
          'Đạt HOTM 4 rồi gặp Gwendolyn (88, 198, -98) ở Dwarven Mines mua Crystal Hollows Pass (10k coins / 5 giờ).',
          'Mang theo Wishing Compass để định vị nhanh các khu vực Crystal Nucleus và 5 thành phố.',
        ],
      },
      {
        id: 'mg-2-2',
        title: 'Chạy Crystal Nucleus Runs để lên HOTM 6–7',
        details: [
          'Thu thập 5 loại Crystal (Jade, Amber, Amethyst, Sapphire, Topaz) nộp tại Crystal Nucleus.',
          'Mỗi vòng Run vừa cộng lượng lớn HOTM XP vừa có cơ hội rơi Divan’s Alloy hoặc Jaderald.',
        ],
      },
      {
        id: 'mg-2-3',
        title: 'Nâng cấp cây HOTM cho Powder Mining',
        details: [
          'Chế tạo hoặc mua Ruby Drill (rồi nâng lên Gemstone Gauntlet khi đạt HOTM 6).',
          'Đổ toàn bộ Powder ban đầu vào Great Explorer (tới Lv.20) và Mole để đào rương siêu nhanh.',
        ],
      },
      {
        id: 'mg-2-4',
        title: 'Farm 4M+ Powder kèm bán tài nguyên',
        details: [
          'Đào Hard Stone trong khu Jungle (cầm Jungle Pickaxe) để nhặt kèm Sludge Juice bán cực chạy trên Bazaar.',
          'Hoặc đào ở Precursor Remnants để nhặt Robot Parts làm Nucleus Runs.',
        ],
      },
    ],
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
    subSteps: [
      {
        id: 'mg-3-1',
        title: 'Cày Enderman Slayer 1–4 để mở khóa đồ chuyên dụng',
        details: [
          'Nhận nhiệm vụ Voidgloom Seraph tại Maddox. Giai đoạn đầu đánh T1 bằng Shadow Assassin Armor + Livid Dagger.',
          'Nếu muốn tiến nhanh, kết hợp Mana Flux Power Orb và Wand of Mending để không gục khi boss nổ beacon.',
        ],
      },
      {
        id: 'mg-3-2',
        title: 'Sắm Final Destination Armor & Voidedge Katana',
        details: [
          'Đạt Enderman Slayer 4 → mặc Final Destination Armor (tích kill Enderman để cộng Defense khổng lồ).',
          'Dùng Voidedge Katana để phá pha Hits Phase của boss T2 nhanh hơn gấp đôi.',
        ],
      },
      {
        id: 'mg-3-3',
        title: 'Chạm mốc Enderman Slayer 5',
        details: [
          'Tiếp tục đánh T2 (hoặc nhờ party hỗ trợ) cho tới khi đạt Enderman Slayer Level 5.',
          'Nhớ kích hoạt Slayer buff khi có Mayor Aatrox để tiết kiệm tới 25% thời gian & tiền gọi boss.',
        ],
      },
      {
        id: 'mg-3-4',
        title: 'Chế tạo hoặc mua Juju Shortbow chuẩn DPS',
        details: [
          'Mua/craft Juju Shortbow, gắn reforge Spiritual (hoặc Rapid/Precise) và nâng 5 Stars.',
          'Enchant bắt buộc: Soul Eater V + Overload V (tăng vượt trội sát thương khi đi Dungeon F6–F7).',
        ],
      },
    ],
    f2pPriority: false,
    f2pTip: 'Nếu chưa solo được T2 Voidgloom, hãy cày T1 hoặc ghép Final Destination Armor + Voidedge Katana.',
    targetIslandId: 'end',
    wikiTitle: 'Juju Shortbow',
  },
  {
    id: 'mg-4',
    stage: 'Mid Game (Lv 90–160)',
    title: 'Đạt 500+ Magical Power & Tối Ưu Garden Farming 40',
    description: 'Nâng bộ Fermento Armor (Melon Armor → Cropie Armor → Squash Armor → Fermento Armor) và hoàn thành Jacob Gold Medals để mở Farming 50–60.',
    subSteps: [
      {
        id: 'mg-4-1',
        title: 'Nâng cấp chuỗi giáp Farming theo đúng mốc cấp',
        details: [
          'Farming 25: mặc Melon Armor (farm Melon/Pumpkin để tích nguyên liệu Cropie).',
          'Farming 30: nâng lên Cropie Armor → Farming 35: Squash Armor → Farming 40: Fermento Armor.',
        ],
      },
      {
        id: 'mg-4-2',
        title: 'Mở Farming Level Cap 60 tại Anita',
        details: [
          'Thu thập Gold Medal trong Jacob’s Farming Contest rồi gặp Anita tại Hub (trong nhà Barn).',
          'Mỗi lần đổi Gold Medal + Jacob Ticket sẽ tăng giới hạn Farming Level thêm +1 (tối đa Lv.60).',
        ],
      },
      {
        id: 'mg-4-3',
        title: 'Tối ưu bộ Equipment & Pet cho The Garden',
        details: [
          'Reforge toàn bộ Lotus Equipment sang Rooted (hoặc Blooming) để đẩy Farming Fortune.',
          'Dùng Elephant / Mooshroom Cow Pet kết hợp dụng cụ chuyên dụng (Melon Dicer / Sugar Cane Hoe).',
        ],
      },
      {
        id: 'mg-4-4',
        title: 'Recombobulate Talisman chạm mốc 500+ MP',
        details: [
          'Dùng lợi nhuận ổn định từ The Garden để mua Recombobulator 3000 nâng bậc cho các Accessory Legendary/Epic.',
          'Cán mốc 500+ Magical Power giúp bạn đủ sát thương vào thẳng Floor 7 và Kuudra.',
        ],
      },
    ],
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
    description: 'Chinh phục Floor 7, mở khóa bộ giáp Wither (Necron’s Armor cho Bers/Arch, Storm’s Armor cho Mage, Goldor Armor cho Tank) và Maxor Boots.',
    subSteps: [
      {
        id: 'lg-1-1',
        title: 'Đạt Catacombs 24+ & học mechanic boss F7',
        details: [
          'Cày F6 (hoặc Rose Run) để đạt Catacombs 24+, làm quen 4 phase boss Floor 7 (Maxor, Storm, Goldor, Necron).',
          'Luyện thao tác giải Terminal nhanh ở Phase 3 để không kéo tụt tiến độ của party.',
        ],
      },
      {
        id: 'lg-1-2',
        title: 'Hoàn thành Floor 7 để mở khóa Wither Armor',
        details: [
          'Qua màn Floor 7 ít nhất 1 lần để sử dụng Necron’s Armor, Storm’s Armor, Goldor Armor và Maxor Boots.',
          'Trong F7, mỗi rương Bedrock có cơ hội rơi Necron’s Handle hoặc 3 cuộn Wither Scrolls giá trị hàng trăm triệu.',
        ],
      },
      {
        id: 'lg-1-3',
        title: 'Lắp cấu hình chuẩn cho class chính',
        details: [
          'Berserker/Archer: 3/4 Necron’s Armor + Maxor Boots (chạy nhanh) hoặc Golden/Diamond Necron Head.',
          'Mage: 3/4 Storm’s Armor + Wither Goggles (hoặc Maxor Boots khi dọn phòng).',
        ],
      },
      {
        id: 'lg-1-4',
        title: 'Hoàn thiện 5 Stars, Reforge & Ultimate Enchant',
        details: [
          'Gắn Ancient (cho Bers/Arch) hoặc Necrotic + Loving (cho Mage), nâng đủ 5 Stars & Recombobulator 3000.',
          'Gắn Legion III–V (cộng chỉ số theo đồng đội) hoặc Wisdom V (tăng Mana) cho 4 mảnh giáp.',
        ],
      },
    ],
    f2pPriority: false,
    f2pTip: 'Tập trung 1 class chính để tiết kiệm tiền thay vì mua cả 3 bộ giáp.',
    targetIslandId: 'dungeon-hub',
    wikiTitle: "Necron's Armor",
  },
  {
    id: 'lg-2',
    stage: 'Late Game (Lv 160–260)',
    title: 'Đầu Tư Mining Endgame (Armor of Divan + Drill 655)',
    description: 'Với 4M/4M+ Powder (hoặc Glacite Tunnels HOTM 10), mặc Armor of Divan full Jaded + Perfect Topaz/Perfect Jade để kiếm 25M–40M+ coins/giờ.',
    subSteps: [
      {
        id: 'lg-2-1',
        title: 'Hoàn thành mốc Powder 4M Mithril / 4M Gemstone',
        details: [
          'Tối thiểu cần 4M/4M Powder để mở các perk Mining Speed II, Mining Fortune II và Professional hiệu quả.',
          'Nếu nhắm tới Glacite Tunnels (HOTM 10), hãy tích thêm Glacite Powder khi làm Shaft/Commissions.',
        ],
      },
      {
        id: 'lg-2-2',
        title: 'Sắm Armor of Divan mở full Gemstone Slots',
        details: [
          'Mua 4 mảnh Armor of Divan (hoặc tự rèn tại The Forge nếu có Jaderald/Divan Fragment).',
          'Mở đủ 5 ô ngọc trên từng mảnh, gắn Jaded reforge + Perfect Topaz (Pristine) và Perfect Jade (Fortune).',
        ],
      },
      {
        id: 'lg-2-3',
        title: 'Nâng cấp công cụ lên Titanium Drill DR-X655',
        details: [
          'Nâng dần từ Gemstone Gauntlet lên Titanium Drill DR-X655 (cộng tới 1,600 Mining Speed & 120 Fortune).',
          'Lắp Amber-Polished Drill Engine, Sunny Side Goblin Omelette và Perfect Topaz.',
        ],
      },
      {
        id: 'lg-2-4',
        title: 'Lên kế hoạch farm Route kiếm 25M–40M/giờ',
        details: [
          'Tối ưu tuyến đào Ruby/Sapphire/Jasper hoặc đào Tungsten/Umber tại Glacite Tunnels.',
          'Về sau dùng chính lợi nhuận này nâng lên Divan’s Drill để chạm đỉnh thu nhập Mining.',
        ],
      },
    ],
    f2pPriority: true,
    f2pTip: 'Đây là cỗ máy in tiền giúp bạn mua được Hyperion / Terminator mà không cần nạp Gem.',
    targetIslandId: 'crystal-hollows',
    wikiTitle: 'Armor of Divan',
  },
  {
    id: 'lg-3',
    stage: 'Late Game (Lv 160–260)',
    title: 'Khám Phá Crimson Isle & Đánh Kuudra Tier 1–3',
    description: 'Đạt Combat 22+, chọn phe Mage hoặc Barbarian, làm Daily Faction Quests lấy Heavy Pearls nâng cấp Crimson Armor / Aurora Armor.',
    subSteps: [
      {
        id: 'lg-3-1',
        title: 'Làm cốt truyện mở phe tại Elle',
        details: [
          'Đạt Combat 22+ vào Crimson Isle gặp Elle (-360, 80, -430) để bắt đầu chuỗi quest cốt truyện.',
          'Chọn phe Mage (Scarleton) hoặc Barbarian (Dragontail) — cả hai đều có thể chuyển đổi về sau.',
        ],
      },
      {
        id: 'lg-3-2',
        title: 'Làm Daily Faction Quests & lấy Heavy Pearls',
        details: [
          'Mỗi ngày hoàn thành 5 nhiệm vụ phe trên bảng để tăng Reputation mở khóa các bậc Kuudra cao hơn.',
          'Cho Matriarch ăn mỗi ngày để nhận tối đa 3 Heavy Pearls (nguyên liệu bị giới hạn theo ngày).',
        ],
      },
      {
        id: 'lg-3-3',
        title: 'Tham gia Kuudra Tier 1–3 kiếm Attribute Shards',
        details: [
          'Làm quen cơ chế lắp ballista, thu thập Supply Crate và dọn quái cùng đội 4 người trong Kuudra.',
          'Dùng tiền bán rương & Attribute Shards để nâng cấp trang bị.',
        ],
      },
      {
        id: 'lg-3-4',
        title: 'Đầu tư bộ Crimson Armor & Aurora Armor',
        details: [
          'Crimson Armor tối ưu Melee/Slayer nhờ hiệu ứng đánh đôi (Dominus).',
          'Aurora Armor là bộ giáp Mage mạnh nhất ngoài Dungeon khi nâng sao dần bằng Heavy Pearls.',
        ],
      },
    ],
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
    subSteps: [
      {
        id: 'lg-4-1',
        title: 'Gửi toàn bộ giáp & vũ khí cũ vào Museum',
        details: [
          'Đến Museum ở Hub nộp các bộ đồ đã dùng qua (Lapis Armor, Ender Armor, Glacite Armor, Dragon Armor, Void Sword...).',
          'Lưu ý đồ nộp vào sẽ trở thành Soulbound (không bán được), nên chỉ nộp đồ giữ lâu dài hoặc đồ rẻ.',
        ],
      },
      {
        id: 'lg-4-2',
        title: 'Chạm mốc Museum Milestone mở rộng Bank',
        details: [
          'Đạt các mốc giá trị Museum để mở khóa giới hạn Bank cao hơn (Palatial / Luxurious Bank).',
          'Đủ chỗ giữ 1B coins trong Bank là điều kiện bắt buộc cho Golden Dragon Pet về sau.',
        ],
      },
      {
        id: 'lg-4-3',
        title: 'Tăng Bits Multiplier từ Museum',
        details: [
          'Nhiều mốc Museum còn tặng thêm hệ số Bits nhận được từ Booster Cookie.',
          'Kết hợp Fame Rank cao để mỗi Booster Cookie sinh ra lợi nhuận dương.',
        ],
      },
      {
        id: 'lg-4-4',
        title: 'Chạm ngưỡng 800+ Magical Power',
        details: [
          'Rà lại các Talisman còn thiếu rẻ nhất theo tỷ lệ coins/MP và gắn Recombobulator 3000.',
          'Mốc 800+ MP giúp Crit Chance/Attack Speed của Juju Shortbow và Terminator mượt mà ở Master Mode.',
        ],
      },
    ],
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
    description: 'Hai vũ khí định hình Endgame: Hyperion (đủ 3 Scrolls) cho Mage/Kuudra/Clear và Terminator cho Master Mode Dungeons.',
    subSteps: [
      {
        id: 'end-1-1',
        title: 'Tích lũy vốn 1.6B–2B coins hoặc săn drop F7',
        details: [
          'Kiếm tiền đều từ Mining (Armor of Divan + Titanium Drill DR-X655), Kuudra hoặc Rift.',
          'Song song đi Floor 7 kiếm cơ hội drop Necron’s Handle trực tiếp từ rương Bedrock.',
        ],
      },
      {
        id: 'end-1-2',
        title: 'Lắp đủ 3 Scrolls kích hoạt Wither Impact',
        details: [
          'Mua hoặc drop đủ Implosion, Shadow Warp và Wither Shield rồi gắn lên Hyperion.',
          'Khi có đủ 3 cuộn, chuột phải sẽ dịch chuyển + tạo khiên hồi máu + nổ sát thương diện rộng (Wither Impact).',
        ],
      },
      {
        id: 'end-1-3',
        title: 'Đạt Enderman Slayer 7 để mở khóa Terminator',
        details: [
          'Cày Voidgloom Seraph T4 (dùng Final Destination Armor + Hyperion hoặc Katana cấp cao) tới Slayer Level 7.',
          'Mở khóa quyền chế tạo và trang bị Terminator.',
        ],
      },
      {
        id: 'end-1-4',
        title: 'Tối ưu Crit Chance 100% khi cầm Terminator',
        details: [
          'Terminator chia lượng Crit Chance thành 1/4, vì vậy hãy kết hợp 800–1,000+ MP, Power Stone Fortuitous và reforge Spiritual/Precise.',
          'Dùng kèm Overload V và Soul Eater V (hoặc Duplex cho Kuudra).',
        ],
      },
    ],
    f2pPriority: false,
    f2pTip: 'Dùng tiền từ Mining/Kuudra/Rift mua từng Scroll hoặc craft từ Necron’s Handle drop ở F7.',
    targetIslandId: 'dungeon-hub',
    wikiTitle: 'Hyperion',
  },
  {
    id: 'end-2',
    stage: 'End Game (Lv 260+)',
    title: 'Master Mode Dungeons (M5–M7) & Infernal Kuudra (T5)',
    description: 'Cày Catacombs 45–50+, nâng Crimson Armor / Aurora Armor lên cấp Infernal và sở hữu Golden Dragon Pet (Lv.200, 1B Bank).',
    subSteps: [
      {
        id: 'end-2-1',
        title: 'Mua Golden Dragon Egg & cày lên Lv.200',
        details: [
          'Mua Golden Dragon Egg với giá 500M coins trong Crystal Nucleus (yêu cầu HOTM/phụ kiện mở đường).',
          'Đưa pet lên Lv.200 (tốn rất nhiều Combat XP) và giữ đủ 1B coins trong Bank để tối đa +250% sát thương cộng thêm.',
        ],
      },
      {
        id: 'end-2-2',
        title: 'Nâng cấp Crimson Armor / Aurora Armor lên Infernal',
        details: [
          'Dùng Heavy Pearls, Kuudra Teeth và Crimson Essence nâng cấp theo bậc: Base → Hot → Burning → Fiery → Infernal.',
          'Ở bậc Fiery/Infernal, bộ giáp vượt xa đồ Dungeon khi đánh ngoài trời & Kuudra.',
        ],
      },
      {
        id: 'end-2-3',
        title: 'Chinh phục Master Mode M5–M7',
        details: [
          'Dùng Terminator + Golden Dragon Pet + 1,000+ MP để giữ DPS ổn định ở M5–M7.',
          'Mục tiêu drop Master Star, Claymore và tăng cấp Catacombs lên 45–50+.',
        ],
      },
      {
        id: 'end-2-4',
        title: 'Hoàn thiện đội hình Infernal Kuudra (T5)',
        details: [
          'Phối hợp vai trò rõ ràng (Crowd Control / Specialist / Cannoneer / Stun) và chuẩn bị sẵn Hyperion hồi máu.',
          'Đây là hoạt động sinh lời top đầu game để mua đồ hiếm nhất server.',
        ],
      },
    ],
    f2pPriority: false,
    f2pTip: '1B coins trong Bank cho Golden Dragon đòi hỏi kỷ luật tiết kiệm lâu dài.',
    targetIslandId: 'crimson-isle',
    wikiTitle: 'Kuudra',
  },
  {
    id: 'end-3',
    stage: 'End Game (Lv 260+)',
    title: '1,200+ Magical Power, Skill Average 55+ & Galatea Hunting',
    description: 'Hoàn thiện toàn bộ Accessories, Recombobulator 3000, cày Foraging/Hunting ở Galatea và tối đa hóa SkyBlock Level.',
    subSteps: [
      {
        id: 'end-3-1',
        title: 'Sưu tầm các Accessory hiếm nhất',
        details: [
          'Tham gia Shen’s Auction và Dark Auction định kỳ để săn Hegemony Artifact, Seal of the Family và các Relic cấp cao.',
          'Đảm bảo toàn bộ phụ kiện trong túi đã gắn Recombobulator 3000.',
        ],
      },
      {
        id: 'end-3-2',
        title: 'Kéo Skill Average chạm mốc 55+',
        details: [
          'Tối đa hóa các kỹ năng dễ trước: Enchanting 60 (Experimentation Table), Alchemy 50 (Derpy), Farming 60 (The Garden).',
          'Sau đó hoàn tất Mining 60, Combat 60 và Fishing 50 với đầy đủ Wisdom Pet.',
        ],
      },
      {
        id: 'end-3-3',
        title: 'Hoàn thiện Hunting Shards tại Galatea',
        details: [
          'Khám phá Moonglade Marsh & Torrhus Canyon trên đảo Galatea.',
          'Săn đủ các Hunting Shards và nâng tối đa Attributes bổ trợ chỉ số chiến đấu / tài nguyên.',
        ],
      },
      {
        id: 'end-3-4',
        title: 'Tối đa hóa SkyBlock Levels & Bestiary',
        details: [
          'Mở menu SkyBlock Levels rà lại các hạng mục còn điểm rẻ nhất (Bestiary, Museum, Slayer, Collections).',
          'Hoàn thiện toàn bộ mốc thưởng HP/Strength vĩnh viễn.',
        ],
      },
    ],
    f2pPriority: true,
    f2pTip: 'Ở mức này bạn hoàn toàn ngang hàng với mọi người chơi trả phí!',
    targetIslandId: 'galatea',
    wikiTitle: 'SkyBlock Levels',
  },
];
