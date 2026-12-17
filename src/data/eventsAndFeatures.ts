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

export interface EventDetailGuide {
  schedule: string;
  location: string;
  coords: string;
  requirement: string;
  prepGear: string[];
  steps: string[];
  rewards: string[];
  mistakeToAvoid: string;
}

export const EVENT_DETAIL_GUIDES: Record<string, EventDetailGuide> = {
  'jacob-contest': {
    schedule: 'Mỗi 1 giờ thật vào phút :15 (kéo dài 20 phút)',
    location: 'The Garden (Plot preset) & Jacob/Anita tại Hub',
    coords: '20, 72, -52',
    requirement: 'Farming X (10) để nhận thưởng Huy chương & Ticket',
    prepGear: [
      'Farming Armor (Melon / Cropie / Squash / Fermento)',
      'Mathematical Hoe hoặc Melon/Pumpkin Dicer',
      'Elephant Pet (Farming Fortune) hoặc Rabbit Pet',
      'Personal Compactor 4000+',
    ],
    steps: [
      'Kiểm tra lịch 3 loại cây thi đấu bằng cách nói chuyện với Jacob tại Hub (20, 72, -52) hoặc dùng SkyBlock Menu → Calendar.',
      'Vào The Garden (/warp garden), chọn Plot có preset đúng loại cây đang thi đấu (ưu tiên Wheat/Carrot/Potato/Melon nếu mới chơi).',
      'Khi đồng hồ chạm phút :15, farm liên tục trong 20 phút. Chỉ cần đạt tối thiểu 100 nông sản là chắc chắn có Jacob’s Ticket.',
      'Sau khi kết thúc 20 phút, gặp Jacob hoặc mở Calendar nhận Huy chương (Bronze/Silver/Gold) và Jacob’s Ticket.',
    ],
    rewards: [
      'Jacob’s Ticket (bán Bazaar hoặc đổi Mathematical Hoe Blueprint ở Anita)',
      'Huy chương Bronze / Silver / Gold (đổi Turbo-Crop Books & nâng Farming Level Cap)',
    ],
    mistakeToAvoid: 'Đừng quên nhận thưởng từ Jacob trước khi hết mùa, và luôn gắn Personal Compactor để không bị đầy rương giữa chừng.',
  },
  'dark-auction': {
    schedule: 'Mỗi 1 giờ thật vào phút :55 (đấu giá ~5 phút)',
    location: 'Wilderness (Hub) — Căn nhà bí mật gặp Sirius',
    coords: '91, 74, 177',
    requirement: 'Khuyến nghị mang 5M–50M+ Coins trong Purse (không tính tiền trong Bank)',
    prepGear: [
      'Rút tiền mặt (Coins) vào Purse trước phút :54',
      'Aspect of the End / Void để bay tới Wilderness nhanh',
    ],
    steps: [
      'Trước phút :55 khoảng 1–2 phút, rút đủ số Coins dự định chi vào Purse rồi chạy tới Wilderness (91, 74, 177).',
      'Đúng phút :55, bấm vào Sirius để vào phòng đấu giá (mỗi phòng giới hạn người theo độ giàu Purse).',
      'Quan sát 3 vòng đấu giá vật phẩm (Flower Minion, Spirit Mask, Midas’ Sword/Staff, Ender Artifact, Sharpness VI/VII...).',
      'Chỉ đặt giá khi món đồ rẻ hơn giá bán lại trên Auction House, hoặc khi cần mua Flower Minion làm Quest Romero & Juliette.',
    ],
    rewards: [
      'Flower Minion (cần cho Quest Romero & Minion Slot)',
      'Seal of the Family / Shady Ring / Crooked Artifact (tăng MP)',
      'Midas’ Sword / Midas Staff & Enchanted Books T6/T7 hiếm',
    ],
    mistakeToAvoid: 'Tiền trong Bank không dùng được ở Dark Auction! Nếu không có ít nhất vài trăm nghìn–vài triệu Coins trong Purse, Sirius sẽ không cho vào.',
  },
  'spooky-festival': {
    schedule: 'Mỗi năm SkyBlock (Autumn 29–31, kéo dài 1 giờ thật)',
    location: 'The End / Spider’s Den / Hub Graveyard & Fear Mongerer',
    coords: '-32, 69, 7',
    requirement: 'Không yêu cầu (Combat XII vào The End để tối ưu điểm)',
    prepGear: [
      'Bat Person Armor (hoặc Spooky Armor) tăng tỷ lệ rơi Candy',
      'Bat Pet (tăng thêm tỷ lệ Candy & tốc độ)',
      'Vũ khí diện rộng hoặc AOTD / Dragon Shortbow',
      'Candy Bag trong Accessory Bag',
    ],
    steps: [
      'Chuẩn bị sẵn giáp Bat Person + Candy Bag trước khi sự kiện bắt đầu 5 phút để chọn sảnh ít người.',
      'Trong suốt 60 phút sự kiện, farm liên tục Enderman tại The End (hoặc Spider tại Spider’s Den) để gom Green Candy và Purple Candy.',
      'Ưu tiên tiêu diệt các con Trick or Treat Chest / Spooky Mobs xuất hiện ngẫu nhiên để nhận thêm hàng chục Candy.',
      'Sau khi hết giờ, về Hub gặp Fear Mongerer (-32, 69, 7) đổi Candy lấy vật phẩm hoặc bán trực tiếp Candy lên Bazaar.',
    ],
    rewards: [
      'Green & Purple Candy (bán Bazaar kiếm 1M–4M+ coins/giờ cho F2P)',
      'Candy Ring / Candy Artifact, Bat Person Armor & Spooky Pie',
    ],
    mistakeToAvoid: 'Không nên mở Candy Bag bằng tay khi đang farm; nếu muốn giữ lại làm kỷ niệm hoặc bán, hãy khóa slot tránh bấm nhầm.',
  },
  'season-of-jerry': {
    schedule: 'Mỗi năm SkyBlock (Late Winter 24–26, mở đảo 11 giờ thật, đợt tấn công 30 phút)',
    location: 'Jerry’s Workshop (NPC Frosty & Mount Jerry)',
    coords: '-1, 76, 93',
    requirement: 'Không yêu cầu — tài khoản mới Lv.1 vẫn tham gia 100%',
    prepGear: [
      'Không cần đồ đắt tiền (dùng Snow Cannon miễn phí từ Frosty)',
      'Snow Suit Armor (tùy chọn, tăng thêm quà rơi)',
    ],
    steps: [
      'Khi đảo Jerry’s Workshop mở, vào gặp Frosty (-1, 76, 93) nhận miễn phí Frosty the Snow Cannon và Snowballs.',
      'Chạy lên các khu vực Gift Piles trên sườn núi Mount Jerry để bảo vệ quà khỏi Liquid Hot Magma Cubes.',
      'Bắn liên tục bằng Snow Cannon qua các Wave (1→5). Mỗi cú bắn trúng đều tính điểm đóng góp nhận Gift.',
      'Nhặt White / Green / Red Gifts rơi xung quanh và mở hoặc bán thẳng lên Bazaar. Tranh thủ ghé Gulliver làm Chicken Race lấy Frozen Chicken (Accessory).',
    ],
    rewards: [
      'White, Green & Red Gifts (bán Bazaar hoặc mở kiếm Snow Minion)',
      'Frozen Chicken (RARE Accessory miễn phí) & Jingle Bells',
    ],
    mistakeToAvoid: 'Đừng quên nhận Snow Cannon miễn phí ở Frosty trước khi Wave 1 bắt đầu, và đứng gần Gift Piles để không bỏ sót quà.',
  },
  'traveling-zoo': {
    schedule: '2 lần mỗi năm SkyBlock (Early Summer 1–3 & Early Winter 1–3, kéo dài 1 giờ thật)',
    location: 'Hub Island — Trước Community Center (NPC Oringo)',
    coords: '-34, 69, 6',
    requirement: 'Có Coins & nguyên liệu thô tương ứng trong hành trang',
    prepGear: [
      'Coins trong Purse/Bank (từ 250k đến 15M+ tùy Pet Legendary)',
      'Kiểm tra trước nguyên liệu cần đổi (Raw Fish, Enchanted Beef, Acacia Wood...)',
    ],
    steps: [
      'Khi sự kiện bắt đầu, chạy ra quảng trường Hub (-34, 69, 6) nói chuyện với Oringo.',
      'Xem 3 loại Pet ngẫu nhiên mà Oringo bán trong đợt này (Elephant, Lion, Tiger, Giraffe, Monkey, Blue Whale).',
      'So sánh giá mua trực tiếp ở Oringo với giá trên Auction House (AH) trước khi bấm mua.',
      'Ưu tiên mua các Pet Legendary giá rẻ (như Blue Whale cho Tank hoặc Elephant cho Farming) để dùng hoặc tăng Pet Score.',
    ],
    rewards: [
      'Elephant Pet (Farming), Blue Whale Pet (HP/Tank), Tiger/Lion Pet (Combat)',
      'Tăng Pet Score giúp cộng thêm Magic Find vĩnh viễn',
    ],
    mistakeToAvoid: 'Một số Pet cấp thấp ở Oringo đắt hơn mua trên Auction House; luôn kiểm tra giá AH trước khi chốt mua.',
  },
  'new-year-celebration': {
    schedule: 'Mỗi năm SkyBlock (Late Winter 29–31, kéo dài 1 giờ thật)',
    location: 'Hub Island — Cạnh Auction House (NPC Baker)',
    coords: '24, 70, -72',
    requirement: 'Không yêu cầu — nhận miễn phí 100%',
    prepGear: [
      'New Year Cake Bag (mua từ Baker với giá 250,000 coins)',
    ],
    steps: [
      'Trong khoảng 1 giờ diễn ra sự kiện, về Hub chạy tới tọa độ (24, 70, -72) gặp NPC Baker.',
      'Bấm nói chuyện với Baker để nhận miễn phí 1 chiếc New Year Cake mang số năm hiện tại.',
      'Nếu chưa có New Year Cake Bag, mua ngay 1 túi từ Baker (250k coins) rồi bỏ bánh vào túi.',
      'Mỗi chiếc bánh khác năm trong túi sẽ cộng thêm +1 Health vĩnh viễn cho nhân vật.',
    ],
    rewards: [
      'New Year Cake (miễn phí mỗi năm SkyBlock, bán lại cho người sưu tầm)',
      'Tăng +1 HP vĩnh viễn cho mỗi chiếc bánh khác năm trong New Year Cake Bag',
    ],
    mistakeToAvoid: 'Nếu bỏ lỡ đúng 1 giờ diễn ra sự kiện, bạn sẽ không thể nhận bánh của năm đó miễn phí nữa mà phải mua lại trên AH.',
  },
  'hoppity-hunt': {
    schedule: 'Diễn ra suốt cả mùa Spring (Early Spring 1 → Late Spring 31, ~31 giờ thật)',
    location: 'Tất cả các đảo công cộng & Lệnh /cf (Chocolate Factory)',
    coords: 'Gõ lệnh /cf ở bất kỳ đâu',
    requirement: 'Không yêu cầu — gõ /cf để mở khóa Chocolate Factory',
    prepGear: [
      'Giáp tốc độ / Aspect of the End để chạy tìm trứng trên đảo',
      'Thường xuyên mở /cf nâng cấp Rabbit Employees',
    ],
    steps: [
      'Gõ /cf ở bất kỳ đâu để nhận Chocolate tích lũy và nâng cấp các Rabbit Employees (ưu tiên con tăng nhiều Chocolate/s với giá rẻ nhất).',
      'Mỗi ngày trong game (20 phút thật), Chocolate Eggs (Breakfast, Lunch, Dinner) sẽ xuất hiện ngẫu nhiên tại các đảo công cộng (Hub, Farming Islands, Deep Caverns, The Park...).',
      'Chạy đi tìm trứng phát sáng để mở khóa Rabbit mới (tăng hệ số nhân Chocolate & SkyBlock XP).',
      'Dùng Chocolate dư để nâng cấp Hoppity’s Collection & Rabbit Barn trước khi Prestige.',
    ],
    rewards: [
      'Hàng trăm điểm SkyBlock XP miễn phí từ bộ sưu tập Rabbits',
      'Supreme Chocolate Bar & vật phẩm hiếm từ Mythic/Divine Rabbits',
    ],
    mistakeToAvoid: 'Đừng để đầy Rabbit Barn mà quên nâng cấp hoặc để tràn Chocolate chưa tiêu khi sắp Prestige trong /cf.',
  },
};
