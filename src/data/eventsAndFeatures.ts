export interface FeatureGuide {
  id: string;
  title: string;
  category: 'Core' | 'F2P Survival' | 'Money' | 'Combat' | 'Gathering';
  summary: string;
  steps: string[];
  wikiTitle: string;
}

export const FEATURE_GUIDES: FeatureGuide[] = [
  {
    id: 'f2p-survival',
    title: 'Sinh Tồn Tài Khoản Free (Non-Rank)',
    category: 'F2P Survival',
    summary: 'Tối ưu toàn bộ hạn chế của tài khoản miễn phí để tiến nhanh không kém người nạp.',
    steps: [
      'Nhận 2 Booster Cookie miễn phí (1 từ Elizabeth, 1 từ Security Quest tại Brigette).',
      'Không có Quick Craft: dùng Personal Compactor 4000+ để tự nén tài nguyên khi farm.',
      'Chỉ có 2 slot Wardrobe: Slot 1 để giáp Combat/Dungeon, Slot 2 để giáp Mining/Farming.',
      'Không dùng được Epic Travel Scrolls: dùng Portal trên Private Island + Rare Travel Scrolls + AOTE.',
      'Ưu tiên nâng Accessory Bag Slots & Minion Slots miễn phí tại Elizabeth trước tiên.',
    ],
    wikiTitle: 'Account & Profile Upgrades',
  },
  {
    id: 'magical-power',
    title: 'Magical Power (Accessories & Maxwell)',
    category: 'Combat',
    summary: 'Nguồn sát thương và chỉ số cốt lõi quan trọng hơn cả vũ khí đắt tiền.',
    steps: [
      'Mở rộng Accessory Bag bằng Redstone Collection & Elizabeth Upgrades.',
      'Gom Talisman/Ring/Artifact theo thứ tự rẻ nhất (Common → Uncommon → Rare).',
      'Nói chuyện Maxwell tại Hub (-25, 70, -100) để chọn Power Stone (Silky / Bloody / Itchy / Hurtful).',
      'Không giữ 2 phụ kiện cùng dòng (chỉ tính phụ kiện bậc cao nhất).',
    ],
    wikiTitle: 'Magical Power',
  },
  {
    id: 'minions',
    title: 'Hệ Thống Minion & Thu Nhập Thụ Động',
    category: 'Money',
    summary: 'Minion farm tài nguyên 24/7 ngay cả khi bạn tắt máy.',
    steps: [
      'Craft nhiều loại Minion khác nhau lên Tier 4–5 để mở rộng Minion Slots giá rẻ.',
      'Đặt Redstone Minion đầu game để mở khóa Accessory Bag.',
      'Gắn Super Compactor 3000 + Enchanted Lava Bucket + Diamond Spreading cho Slime/Snow/Clay Minion.',
      'Thu hoạch vào ngày Derpy làm Mayor (nếu có) để nhân đôi Skill XP.',
    ],
    wikiTitle: 'Minions',
  },
  {
    id: 'heart-of-the-mountain',
    title: 'Mining & Heart of the Mountain (HOTM)',
    category: 'Gathering',
    summary: 'Nghề kiếm tiền mạnh nhất cho F2P từ Mid đến Late Game.',
    steps: [
      'Làm Quest của Rhys ở Deep Caverns để vào Dwarven Mines.',
      'Làm 4 Daily Commissions mỗi ngày để lấy bonus HOTM XP.',
      'Lên HOTM 4 mở Crystal Hollows, lên HOTM 6–7 bắt đầu Powder Mining.',
      'Chạy The Forge liên tục (Refined Mithril/Titanium) để tạo thu nhập thụ động.',
    ],
    wikiTitle: 'Heart of the Mountain',
  },
  {
    id: 'garden-farming',
    title: 'The Garden & Jacob’s Farming Contest',
    category: 'Gathering',
    summary: 'Cày Farming dễ nhất với preset có sẵn và kiếm tiền ổn định từ Visitors/Contests.',
    steps: [
      'Vào The Garden ở SB Level 5, dọn sạch 1–2 Plot đầu tiên.',
      'Dùng Melon/Pumpkin/Nether Wart preset kết hợp Rabbit/Elephant/Mooshroom Cow Pet.',
      'Tham gia Jacob Contest mỗi giờ (phút :15) để đổi Ticket & nâng cấp Turbo-Crop Books.',
    ],
    wikiTitle: 'The Garden',
  },
  {
    id: 'slayers',
    title: 'Slayers (Revenant, Tarantula, Sven, Enderman)',
    category: 'Combat',
    summary: 'Mở khóa các vật phẩm hồi máu & vũ khí mạnh nhất game.',
    steps: [
      'Gọi Maddox ở Hub để nhận nhiệm vụ Slayer.',
      'Revenant Slayer 6–7 mở Wand of Mending/Restoration; Sven 6 mở Mana Flux Power Orb.',
      'Enderman Slayer 5 mở Juju Shortbow (bắt buộc cho Archer mid-game).',
    ],
    wikiTitle: 'Slayer',
  },
  {
    id: 'dungeons',
    title: 'Catacombs Dungeons (F1–F7)',
    category: 'Combat',
    summary: 'Chế độ tổ đội 5 người với phần thưởng trang bị mạnh nhất.',
    steps: [
      'Dùng /pf (Party Finder) tại Mort ở Dungeon Hub — hoàn toàn miễn phí.',
      'Dungeonize trang bị ở Malik để tăng chỉ số gấp nhiều lần bên trong Dungeon.',
      'Học cách tìm Secrets & giải Puzzles để không bị kick khỏi party.',
    ],
    wikiTitle: 'Catacombs',
  },
  {
    id: 'rift-dimension',
    title: 'Rift Dimension (Công Bằng 100% Cho F2P)',
    category: 'Money',
    summary: 'Chế độ không phụ thuộc vào tài sản bên ngoài, F2P kiếm hàng chục triệu coins/giờ.',
    steps: [
      'Vào Wizard Tower ở Hub (44, 122, 72) mỗi 4 tiếng miễn phí.',
      'Thu thập Enigma Souls & Timecharms để tăng thời gian tồn tại trong Rift.',
      'Đánh Vampire Slayer ở Stillgore Château để bán vật phẩm hiếm lấy coin.',
    ],
    wikiTitle: 'Rift Dimension',
  },
  {
    id: 'chocolate-factory',
    title: 'Chocolate Factory (/cf)',
    category: 'Core',
    summary: 'Minigame thụ động tăng SkyBlock XP và săn Hoppity Rabbits.',
    steps: [
      'Gõ /cf mỗi khi online để nâng cấp Rabbit Employees.',
      'Tham gia Hoppity’s Hunt suốt mùa Spring để mở khóa Mythic/Divine Rabbits.',
    ],
    wikiTitle: 'Chocolate Factory',
  },
  {
    id: 'galatea-hunting',
    title: 'Foraging (Galatea) & Hunting Attributes',
    category: 'Gathering',
    summary: 'Cập nhật Foraging mới nhất với hệ thống Hunting Shards & Attributes.',
    steps: [
      'Đạt Foraging XII ở The Park để sang đảo Galatea.',
      'Thu thập Attributes & Shards tại Moonglade Marsh và Torrhus Canyon.',
    ],
    wikiTitle: 'Galatea',
  },
];
