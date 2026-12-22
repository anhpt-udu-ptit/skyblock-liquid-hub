export interface SlayerTierSpec {
  tier: 'T1' | 'T2' | 'T3' | 'T4' | 'T5';
  hp: string;
  dps: string;
  slayerXp: string;
  costNormal: string;
  costAatrox: string;
  mechanics: string;
}

export interface SlayerGearTier {
  stage: 'Budget / Early' | 'Mid Game' | 'Meta / Fast Boss';
  weapon: string;
  armor: string;
  pet: string;
  utility: string;
  estSpeed: string;
}

export interface SlayerLevelUnlock {
  level: number;
  xpReq: string;
  reward: string;
  importance: 'Bắt buộc' | 'Rất tốt' | 'Late';
}

export interface SlayerRngDrop {
  item: string;
  minTier: string;
  dropRate: string;
  note: string;
  wikiTitle: string;
}

export interface SlayerBossGuide {
  key: 'zombie' | 'spider' | 'wolf' | 'enderman' | 'blaze' | 'vampire';
  name: string;
  shortName: string;
  subtitle: string;
  iconName: string;
  wikiTitle: string;
  difficulty: 'Dễ' | 'Trung bình' | 'Khó' | 'Rất khó (Endgame)';
  maxLevel: number;
  recommendedTarget: string;
  island: string;
  spawnLocation: string;
  coords: string;
  bestSpawnMob: string;
  mayorSynergy: string;
  tiers: SlayerTierSpec[];
  gearTiers: SlayerGearTier[];
  autopetRules: string[];
  levelUnlocks: SlayerLevelUnlock[];
  rngDrops: SlayerRngDrop[];
  combatSteps: string[];
  commonMistakes: string[];
}

export const SLAYER_GLOBAL_TIPS: Array<{ title: string; detail: string }> = [
  {
    title: 'Canh Mayor Aatrox (-50% phí & +25% Slayer XP)',
    detail: 'Giảm nửa chi phí gọi boss và tăng +25% XP mỗi kill. Nếu không vội, luôn đợi Aatrox để cày lên Rev 8 / Tara 8 / Eman 7 tiết kiệm hàng chục triệu coins.',
  },
  {
    title: 'Mở Auto-Slayer sớm (6 / 6 / 6)',
    detail: 'Đạt Lv.6 ở cả 3 boss đầu (Revenant, Tarantula, Sven) sẽ mở khóa Auto-Slayer — tự động nhận lại nhiệm vụ ngay sau khi hạ boss, không tốn thời gian gọi Maddox.',
  },
  {
    title: 'Maddox Batphone & Abiphone',
    detail: 'Lấy Maddox Batphone (Wolf Slayer 3) hoặc lưu số Maddox vào Abiphone để nhận/đổi quest từ bất cứ đâu.',
  },
  {
    title: 'Dùng RNG Meter đúng món đắt nhất',
    detail: 'Mỗi boss đều có thanh RNG Meter (/rng). Hãy khóa vào món đắt nhất (Warden Heart, Judgement Core, Overflux Capacitor...) để tăng dần tỷ lệ rơi tới 100%.',
  },
  {
    title: 'Combo Wolf Pet + Autopet Rules',
    detail: 'Mặc Wolf Pet (+30 Combat Wisdom) khi farm mob gọi boss, sau đó cài Autopet "On Spawn Slayer Boss" tự đổi sang Pet đánh boss (Tiger, Lion, Enderman, GDrag...).',
  },
];

export const SLAYER_GUIDES: SlayerBossGuide[] = [
  {
    key: 'zombie',
    name: 'Revenant Horror',
    shortName: 'Revenant',
    subtitle: 'Zombie Slayer • Nguồn Wand of Atonement & Warden Heart',
    iconName: 'Crypt Ghoul',
    wikiTitle: 'Revenant Horror',
    difficulty: 'Dễ',
    maxLevel: 9,
    recommendedTarget: 'Rev 7 (Wand of Atonement) → Rev 8 (+50 Health Regen)',
    island: 'Hub Island',
    spawnLocation: 'Crypt (dưới lòng đất cạnh nghĩa trang Hub)',
    coords: '-152, 65, -90',
    bestSpawnMob: 'Crypt Ghoul (2,000 HP) & Golden Ghoul',
    mayorSynergy: 'Mayor Aatrox giảm 50% phí T4/T5 & +25% XP — rất lời khi cày Rev 7 → 9.',
    tiers: [
      { tier: 'T1', hp: '500', dps: '15', slayerXp: '5 XP', costNormal: '2,000c', costAatrox: '1,000c', mechanics: 'Cơ bản, phù hợp người mới.' },
      { tier: 'T2', hp: '20,000', dps: '50', slayerXp: '25 XP', costNormal: '7,500c', costAatrox: '3,750c', mechanics: 'Hút máu nhẹ (Life Drain).' },
      { tier: 'T3', hp: '400,000', dps: '300', slayerXp: '100 XP', costNormal: '20,000c', costAatrox: '10,000c', mechanics: 'Enrage tăng tốc đánh định kỳ.' },
      { tier: 'T4', hp: '1,500,000', dps: '1,000', slayerXp: '500 XP', costNormal: '50,000c', costAatrox: '25,000c', mechanics: 'Pestilence + Enrage mạnh.' },
      { tier: 'T5', hp: '10,000,000', dps: '2,400', slayerXp: '1,500 XP', costNormal: '100,000c', costAatrox: '50,000c', mechanics: 'Atoned Horror: ném TNT liên tục + giai đoạn Lightning.' },
    ],
    gearTiers: [
      {
        stage: 'Budget / Early',
        weapon: 'Revenant Falchion (Smite VI)',
        armor: 'Strong Dragon / Shadow Assassin + Zombie’s Heart',
        pet: 'Epic/Legendary Wolf Pet',
        utility: 'Wand of Mending + Radiant Power Orb',
        estSpeed: 'T3–T4 trong 15–30s',
      },
      {
        stage: 'Mid Game',
        weapon: 'Reaper Falchion (Smite VI, Syphon IV)',
        armor: '3/4 Necron / Reaper Armor + Reaper Mask',
        pet: 'Tiger / Lion Pet (Dwarf Turtle Shelmet)',
        utility: 'Wand of Restoration + Mana Flux Orb',
        estSpeed: 'T5 trong 15–25s',
      },
      {
        stage: 'Meta / Fast Boss',
        weapon: 'Axe of the Shredded (AOTS) hoặc Dark Claymore / Hyperion',
        armor: 'Crimson Armor + Warden Helmet',
        pet: 'Golden Dragon / Ender Dragon Pet',
        utility: 'Wand of Atonement + Overflux / Plasmaflux',
        estSpeed: 'T5 trong 3–6s',
      },
    ],
    autopetRules: [
      'On Start Slayer Quest → Wolf Pet (+30 Combat Wisdom gọi boss nhanh)',
      'On Spawn Slayer Boss → Tiger / Lion / Golden Dragon Pet',
    ],
    levelUnlocks: [
      { level: 3, xpReq: '250 XP', reward: 'Wand of Mending + Revenant Falchion', importance: 'Bắt buộc' },
      { level: 6, xpReq: '20,000 XP', reward: 'Reaper Falchion + Wand of Restoration (cần cho Auto-Slayer)', importance: 'Bắt buộc' },
      { level: 7, xpReq: '100,000 XP', reward: 'Wand of Atonement + Reaper Mask (2× Healing!)', importance: 'Bắt buộc' },
      { level: 8, xpReq: '400,000 XP', reward: '+50 Health Regen vĩnh viễn + Axe of the Shredded', importance: 'Rất tốt' },
      { level: 9, xpReq: '1,000,000 XP', reward: 'Hoàn thành Max & SB XP', importance: 'Late' },
    ],
    rngDrops: [
      { item: 'Beheaded Horror', minTier: 'T3+', dropRate: '~0.14%', note: 'Dùng craft Reaper Mask.', wikiTitle: 'Beheaded Horror' },
      { item: 'Scythe Blade', minTier: 'T4+', dropRate: '~0.07%', note: 'Bán Bazaar hoặc craft Reaper Scythe.', wikiTitle: 'Scythe Blade' },
      { item: 'Shard of the Shredded', minTier: 'T5', dropRate: '~0.06%', note: 'Nguyên liệu craft Axe of the Shredded.', wikiTitle: 'Shard of the Shredded' },
      { item: 'Warden Heart', minTier: 'T5', dropRate: '~0.014%', note: 'Drop giá trị nhất (craft Warden Helmet).', wikiTitle: 'Warden Heart' },
    ],
    combatSteps: [
      'Xuống khu Crypt, chạy vòng lặp giết Crypt Ghoul để gọi boss nhanh nhất.',
      'Ở T5 (Atoned Horror), luôn di chuyển quanh boss (strafe) để né TNT đỏ rơi xuống đất.',
      'Đứng sát tường hoặc dưới mái thấp nếu muốn hạn chế bị knockback khi chưa có Shelmet.',
      'Bật Wand of Atonement/Restoration ngay khi máu dưới 70%, đừng đợi hấp hối mới bấm.',
    ],
    commonMistakes: [
      'Dùng Sharpness thay vì Smite VI trên kiếm đánh Zombie (Smite mạnh hơn nhiều cho Revenant).',
      'Đứng yên 1 chỗ khi đánh T5 → dính combo TNT + sét giật one-shot.',
    ],
  },
  {
    key: 'spider',
    name: 'Tarantula Broodfather',
    shortName: 'Tarantula',
    subtitle: 'Spider Slayer • Mở khóa +10% Alchemy Wisdom (Lv.8)',
    iconName: 'Spider’s Den',
    wikiTitle: 'Tarantula Broodfather',
    difficulty: 'Dễ',
    maxLevel: 9,
    recommendedTarget: 'Tara 7 (mở Auto-Slayer & Talisman) → Tara 8 (+10 Alchemy Wisdom)',
    island: 'Spider’s Den',
    spawnLocation: 'Hang Arachne’s Sanctuary (dưới lòng đất)',
    coords: '-283, 49, -180',
    bestSpawnMob: 'Voracious Spider / Arachne’s Brood (khu dưới hang)',
    mayorSynergy: 'Aatrox giúp đẩy nhanh Tara 8 trước kỳ Mayor Derpy để giảm giá Alchemy 50!',
    tiers: [
      { tier: 'T1', hp: '750', dps: '35', slayerXp: '5 XP', costNormal: '2,000c', costAatrox: '1,000c', mechanics: 'Nhảy áp sát (Combat Jump).' },
      { tier: 'T2', hp: '30,000', dps: '110', slayerXp: '25 XP', costNormal: '7,500c', costAatrox: '3,750c', mechanics: 'Độc (Noxious) giảm hồi máu.' },
      { tier: 'T3', hp: '900,000', dps: '525', slayerXp: '100 XP', costNormal: '20,000c', costAatrox: '10,000c', mechanics: 'Phóng nhảy liên tục + trừ hồi máu.' },
      { tier: 'T4', hp: '2,400,000', dps: '1,320', slayerXp: '500 XP', costNormal: '50,000c', costAatrox: '25,000c', mechanics: 'Nhảy siêu nhanh + Noxious mạnh.' },
    ],
    gearTiers: [
      {
        stage: 'Budget / Early',
        weapon: 'Scorpion Foil / Aspect of the Dragons (Bane of Arthropods VI)',
        armor: 'Strong Dragon / Shadow Assassin',
        pet: 'Wolf / Tarantula Pet',
        utility: 'Wand of Mending + Radiant Orb',
        estSpeed: 'T3–T4 trong 15–25s',
      },
      {
        stage: 'Mid Game',
        weapon: 'Livid Dagger / Bouquet of Lies (hoặc Fire Veil Wand)',
        armor: 'Shadow Assassin / Necron’s Armor',
        pet: 'Tarantula Pet / Lion Pet',
        utility: 'Wand of Restoration + Mana Flux',
        estSpeed: 'T4 trong 5–10s',
      },
      {
        stage: 'Meta / Fast Boss',
        weapon: 'Hyperion (one-shot boss)',
        armor: 'Storm / Crimson / Necron',
        pet: 'Golden Dragon / Sheep Pet',
        utility: 'Abiphone + Auto-Slayer',
        estSpeed: 'T4 trong < 2s',
      },
    ],
    autopetRules: [
      'On Start Slayer Quest → Wolf Pet (+30 Combat Wisdom)',
      'On Spawn Slayer Boss → Tarantula / Golden Dragon Pet',
    ],
    levelUnlocks: [
      { level: 4, xpReq: '1,500 XP', reward: 'Tarantula Armor & Tarantula Talisman recipe', importance: 'Rất tốt' },
      { level: 6, xpReq: '20,000 XP', reward: 'Scorpion Foil (cần cho Auto-Slayer)', importance: 'Bắt buộc' },
      { level: 7, xpReq: '100,000 XP', reward: 'Survivor Cube & Flycatcher recipe', importance: 'Rất tốt' },
      { level: 8, xpReq: '400,000 XP', reward: '+10 Alchemy Wisdom vĩnh viễn!', importance: 'Bắt buộc' },
      { level: 9, xpReq: '1,000,000 XP', reward: 'Max Spider Slayer & SB XP', importance: 'Late' },
    ],
    rngDrops: [
      { item: 'Tarantula Talisman', minTier: 'T3+', dropRate: '~0.14%', note: 'Accessory mạnh & rẻ cho melee.', wikiTitle: 'Tarantula Talisman' },
      { item: 'Fly Swatter', minTier: 'T4', dropRate: '~0.14%', note: 'Craft Flycatcher cho Minion.', wikiTitle: 'Fly Swatter' },
      { item: 'Digested Mosquito', minTier: 'T4', dropRate: '~0.05%', note: 'Drop hiếm nhất của Tara.', wikiTitle: 'Digested Mosquito' },
    ],
    combatSteps: [
      'Farm nhện ngay trong hang dưới cùng Arachne’s Sanctuary (rất đông, respawn nhanh).',
      'Khi boss spawn, lùi vào góc hẹp hoặc trần thấp để nó không nhảy lung tung khỏi tầm đánh.',
      'Nếu dùng Mage/Hyperion, có thể dọn cả boss lẫn mob xung quanh trong 1–2 lần bấm.',
    ],
    commonMistakes: [
      'Đánh boss ở ngoài trời mặt đất → boss nhảy lên vách núi mất thời gian rượt theo.',
      'Bỏ qua Tara 8 rồi mới đi pha Alchemy 50 (mất không +10% Alchemy XP).',
    ],
  },
  {
    key: 'wolf',
    name: 'Sven Packmaster',
    shortName: 'Sven',
    subtitle: 'Wolf Slayer • Mở khóa Mana Flux & Overflux Power Orb',
    iconName: 'The Park',
    wikiTitle: 'Sven Packmaster',
    difficulty: 'Trung bình',
    maxLevel: 9,
    recommendedTarget: 'Sven 6 (Mana Flux) → Sven 7 (Overflux Capacitor drop)',
    island: 'The Park (Howling Cave)',
    spawnLocation: 'Howling Cave (hồ nước bên trong hang)',
    coords: '-356, 70, -108',
    bestSpawnMob: 'Pack Spirit & Old Wolf (Howling Cave)',
    mayorSynergy: 'Aatrox (-50% phí & +25% XP) — Sven tốn rất nhiều thời gian chạy mob nên cực kỳ đáng đợi Aatrox.',
    tiers: [
      { tier: 'T1', hp: '2,000', dps: '60', slayerXp: '5 XP', costNormal: '2,000c', costAatrox: '1,000c', mechanics: 'Gây sát thương chuẩn nhẹ.' },
      { tier: 'T2', hp: '40,000', dps: '200 (True)', slayerXp: '25 XP', costNormal: '7,500c', costAatrox: '3,750c', mechanics: 'Xuyên giáp Defense (True Damage).' },
      { tier: 'T3', hp: '750,000', dps: '450 (True)', slayerXp: '100 XP', costNormal: '20,000c', costAatrox: '10,000c', mechanics: 'Gọi đàn sói con (Sven Pups) ở 50% HP.' },
      { tier: 'T4', hp: '2,000,000', dps: '1,100 (True)', slayerXp: '500 XP', costNormal: '50,000c', costAatrox: '25,000c', mechanics: 'True Damage cực đau + Sven Pups.' },
    ],
    gearTiers: [
      {
        stage: 'Budget / Early',
        weapon: 'Pooch Sword / Livid Dagger',
        armor: 'Mastiff Armor (cực nhiều HP chống True Damage!)',
        pet: 'Wolf Pet (hoặc Lion)',
        utility: 'Wand of Mending + Radiant Orb',
        estSpeed: 'T4 trong 20–35s',
      },
      {
        stage: 'Mid Game',
        weapon: 'Giant’s Sword / Shadow Fury / Bouquet of Lies',
        armor: 'Shadow Assassin / Necron’s Armor (đánh dưới nước)',
        pet: 'Hound / Tiger / Lion Pet',
        utility: 'Wand of Restoration + Mana Flux',
        estSpeed: 'T4 trong 6–12s',
      },
      {
        stage: 'Meta / Fast Boss',
        weapon: 'Daedalus Axe / Dark Claymore (lưu ý Sven miễn sát thương phép Hyperion!)',
        armor: 'Crimson Armor / Sorrow (MF swap)',
        pet: 'Golden Dragon / Black Cat (Magic Find)',
        utility: 'Overflux / Plasmaflux + Auto-Slayer',
        estSpeed: 'T4 trong 2–5s',
      },
    ],
    autopetRules: [
      'On Start Slayer Quest → Wolf Pet (+30 Combat Wisdom)',
      'On Spawn Slayer Boss → Hound / Golden Dragon Pet',
    ],
    levelUnlocks: [
      { level: 3, xpReq: '250 XP', reward: 'Maddox Batphone (gọi Maddox từ xa!)', importance: 'Bắt buộc' },
      { level: 4, xpReq: '1,500 XP', reward: 'Mastiff Armor (trâu nhất chống True Dmg)', importance: 'Rất tốt' },
      { level: 6, xpReq: '20,000 XP', reward: 'Mana Flux Power Orb (bắt buộc cho Slayer/Auto-Slayer)', importance: 'Bắt buộc' },
      { level: 7, xpReq: '100,000 XP', reward: 'Overflux Power Orb recipe', importance: 'Rất tốt' },
      { level: 9, xpReq: '1,000,000 XP', reward: 'Max Wolf Slayer & SB XP', importance: 'Late' },
    ],
    rngDrops: [
      { item: 'Red Claw Egg', minTier: 'T3+', dropRate: '~0.14%', note: 'Craft Red Claw Artifact.', wikiTitle: 'Red Claw Egg' },
      { item: 'Grizzly Bait', minTier: 'T4', dropRate: '~0.05%', note: 'Craft Hunter Ring.', wikiTitle: 'Grizzly Bait' },
      { item: 'Overflux Capacitor', minTier: 'T4', dropRate: '~0.04%', note: 'Drop giá trị nhất (craft Overflux Orb).', wikiTitle: 'Overflux Capacitor' },
    ],
    combatSteps: [
      'Dùng Superboom TNT mở cổng ẩn vào Howling Cave (nếu chưa mở) và farm sói quanh hồ nước.',
      'QUAN TRỌNG: Dẫn boss Sven xuống HỒ NƯỚC để đánh — ở dưới nước tốc độ của nó chậm hẳn lại.',
      'Để nó cắn nhẹ bạn 1 lần mỗi ~10 giây (nếu không dính đòn lâu nó sẽ tự hồi đầy máu!).',
      'Lưu ý: Sven MIỄN sát thương phép (Ability Damage), hãy dùng vũ khí cận chiến (melee) để hạ.',
    ],
    commonMistakes: [
      'Đứng trên bờ hoặc dùng Hyperion spam — Sven miễn phép và trên bờ chạy cực nhanh.',
      'Mặc giáp nhiều Defense nhưng ít HP → vẫn chết nhanh vì True Damage bỏ qua hoàn toàn Defense.',
    ],
  },
  {
    key: 'enderman',
    name: 'Voidgloom Seraph',
    shortName: 'Voidgloom',
    subtitle: 'Enderman Slayer • Mở khóa Juju Shortbow (Lv.5) & Terminator (Lv.7)',
    iconName: 'Voidedge Katana',
    wikiTitle: 'Voidgloom Seraph',
    difficulty: 'Khó',
    maxLevel: 9,
    recommendedTarget: 'Eman 5 (Juju Shortbow) → Eman 7 (Terminator)',
    island: 'The End',
    spawnLocation: 'Void Sepulture (dưới lòng đất) hoặc Bruiser Hideout',
    coords: '-566, 20, -296',
    bestSpawnMob: 'Zealot Bruiser / Voidling Fanatic & Extremist',
    mayorSynergy: 'Aatrox (+25% XP & -50% phí) — cực kỳ đáng chờ nếu bạn đang cày từ Eman 5 → 7.',
    tiers: [
      { tier: 'T1', hp: '300,000', dps: '1,200', slayerXp: '5 XP', costNormal: '2,000c', costAatrox: '1,000c', mechanics: 'Hitshield (15 hits) — phá khiên trước khi gây sát thương.' },
      { tier: 'T2', hp: '12,000,000', dps: '5,000', slayerXp: '25 XP', costNormal: '7,500c', costAatrox: '3,750c', mechanics: 'Hitshield (30 hits) + Yang Glyph (cần đi chạm glyph đỏ).' },
      { tier: 'T3', hp: '50,000,000', dps: '12,000', slayerXp: '100 XP', costNormal: '20,000c', costAatrox: '10,000c', mechanics: 'Hitshield (60 hits) + Yang Glyph + Nukekubi Fixations (nhìn đầu lâu).' },
      { tier: 'T4', hp: '210,000,000', dps: '21,000', slayerXp: '500 XP', costNormal: '50,000c', costAatrox: '25,000c', mechanics: 'Hitshield (100 hits) + Yang Glyph + Laser xoay + Nukekubi.' },
    ],
    gearTiers: [
      {
        stage: 'Budget / Early',
        weapon: 'Voidedge Katana (chạy T2) → Vorpal Katana (T3)',
        armor: 'Final Destination Armor (5k–25k kills!) + Ender Artifact',
        pet: 'Epic/Legendary Enderman Pet (giảm sát thương nhận vào từ Enderman)',
        utility: 'Wand of Atonement + Mana Flux + Summoning Ring (phá Hitshield)',
        estSpeed: 'T2 trong 25–45s • T3 trong 45–70s',
      },
      {
        stage: 'Mid Game',
        weapon: 'Atomsplit Katana (Swarm V, Syphon IV)',
        armor: 'Final Destination Armor (25k–50k kills) + Reaper Mask (nếu yếu)',
        pet: 'Mythic Enderman Pet hoặc Ender Dragon Pet',
        utility: 'Overflux Orb + Wand of Atonement + Florid Zombie Sword + Hurricane/Shortbow phá khiên',
        estSpeed: 'T4 trong 50–90s',
      },
      {
        stage: 'Meta / Fast Boss',
        weapon: 'Atomsplit Katana + Hyperion (RCM phase) hoặc Crimson Melee',
        armor: 'Crimson Armor (High tier) + Warden Helmet / Reaper Mask',
        pet: 'Ender Dragon / Golden Dragon Pet',
        utility: 'Plasmaflux + Reaper Scythe (Tank Zombies) + Explosive Arrows',
        estSpeed: 'T4 trong 15–35s',
      },
    ],
    autopetRules: [
      'On Start Slayer Quest → Wolf Pet (+30 Combat Wisdom)',
      'On Spawn Slayer Boss → Enderman / Ender Dragon Pet',
    ],
    levelUnlocks: [
      { level: 3, xpReq: '250 XP', reward: 'Voidedge Katana (giúp phá Hitshield & giết T2)', importance: 'Bắt buộc' },
      { level: 4, xpReq: '1,500 XP', reward: 'Final Destination Armor (giáp chuyên trị Voidgloom!)', importance: 'Bắt buộc' },
      { level: 5, xpReq: '5,000 XP', reward: 'Juju Shortbow (vũ khí Archer meta mid-game!)', importance: 'Bắt buộc' },
      { level: 6, xpReq: '20,000 XP', reward: 'Atomsplit Katana (vũ khí đánh T4 mạnh nhất)', importance: 'Rất tốt' },
      { level: 7, xpReq: '100,000 XP', reward: 'Terminator (cung mạnh nhất Dungeon Endgame)', importance: 'Bắt buộc' },
    ],
    rngDrops: [
      { item: 'Pocket Espresso Machine', minTier: 'T3+', dropRate: '~0.14%', note: 'Drop giá trị tầm trung.', wikiTitle: 'Pocket Espresso Machine' },
      { item: 'Etherwarp Merger', minTier: 'T4', dropRate: '~0.10%', note: 'Kết hợp AOTV dịch chuyển tức thời.', wikiTitle: 'Etherwarp Merger' },
      { item: 'Judgement Core', minTier: 'T4', dropRate: '~0.06%', note: 'Drop siêu đắt (craft Terminator!).', wikiTitle: 'Judgement Core' },
      { item: 'Ender Slayer VII', minTier: 'T4', dropRate: '~0.02%', note: 'Sách T7 rất giá trị.', wikiTitle: 'Ender Slayer VII' },
    ],
    combatSteps: [
      'Bật kỹ năng chuột phải của Katana (Soulcry) ngay khi bắt đầu để tăng Ferocity phá Hitshield.',
      'Dùng Summoning Ring/Reaper Scythe (hoặc Shortbow + Ferocity) để phá Hitshield nhanh trước khi lao vào chém.',
      'Khi boss ném Beacon (Yang Glyph) ra xa → chạy tới chạm vào nó ngay trong 5 giây kẻo bị instant-kill!',
      'Ở T3/T4, xoay chuột nhìn vào các đầu lâu Nukekubi bay xung quanh để phá hủy chúng (giảm sát thương nhận).',
      'Khi boss xoay tia Laser ở giữa → giữ khoảng cách trên cao hoặc lùi sau vật cản, KHÔNG bước xuyên qua tia đỏ.',
    ],
    commonMistakes: [
      'Mua Final Destination Armor 0 kills rồi đi đánh T3/T4 → bị đánh bốc hơi ngay (cần tích tối thiểu 10k–25k kills trên giáp).',
      'Quên kích hoạt Ability chuột phải của Katana (Soulcry) hoặc quên mang Wand of Atonement.',
    ],
  },
  {
    key: 'blaze',
    name: 'Inferno Demonlord',
    shortName: 'Blaze',
    subtitle: 'Blaze Slayer • Endgame kiếm tiền & High Class Archfiend Dice',
    iconName: 'Crimson Isle',
    wikiTitle: 'Inferno Demonlord',
    difficulty: 'Rất khó (Endgame)',
    maxLevel: 9,
    recommendedTarget: 'Late/Endgame: Blaze 5 → 7 (dùng kiếm tiền & đồ Endgame)',
    island: 'Crimson Isle',
    spawnLocation: 'Smoldering Tomb (yêu cầu Combat 24+)',
    coords: '-325, 100, -900',
    bestSpawnMob: 'Smoldering Blaze / Flare',
    mayorSynergy: 'Aatrox (-50% phí & +25% XP) — tiết kiệm rất nhiều coins khi spam T4.',
    tiers: [
      { tier: 'T1', hp: '2,500,000', dps: '1,200', slayerXp: '5 XP', costNormal: '2,000c', costAatrox: '1,000c', mechanics: 'Attunement Shield (Ashen/Auric/Crystal/Spirit).' },
      { tier: 'T2', hp: '10,000,000', dps: '4,000', slayerXp: '25 XP', costNormal: '7,500c', costAatrox: '3,750c', mechanics: 'Gọi Fire Pillars + 4 loại Attunement.' },
      { tier: 'T3', hp: '45,000,000', dps: '10,000', slayerXp: '100 XP', costNormal: '20,000c', costAatrox: '10,000c', mechanics: 'Tách phân thân Quazii & Typhoeus ở 66%/33% HP.' },
      { tier: 'T4', hp: '150,000,000', dps: '20,000', slayerXp: '500 XP', costNormal: '50,000c', costAatrox: '25,000c', mechanics: 'Cực kỳ khắt khe về DPS, đổi 2 cặp Dao đúng màu.' },
    ],
    gearTiers: [
      {
        stage: 'Budget / Early',
        weapon: 'Kindlebane + Mawdredge Dagger (T2)',
        armor: 'Sorrow Armor (True Defense!) hoặc Crimson + Warden Helmet',
        pet: 'Blaze Pet (tăng sát thương trong Crimson Isle)',
        utility: 'Wand of Atonement + Overflux + Wisp Potion',
        estSpeed: 'T2 trong 30–50s',
      },
      {
        stage: 'Mid Game',
        weapon: 'Pyrochaos Dagger + Deathripper Dagger',
        armor: 'Crimson Armor + Warden Helmet + True Defense cao',
        pet: 'Legendary Blaze Pet hoặc Subzero Wisp',
        utility: 'Wisp’s Ice-Flavored Water + Plasmaflux + Gummy Bear',
        estSpeed: 'T3–T4 trong 45–80s',
      },
      {
        stage: 'Meta / Fast Boss',
        weapon: 'Maxed Pyrochaos & Deathripper + Chimera/T7 Enchants',
        armor: 'Infernal Crimson Armor + High Magic Find setup',
        pet: 'Golden Dragon / Black Cat (MF swap)',
        utility: 'Dagger swap chuẩn + 1,000+ MP',
        estSpeed: 'T4 trong 15–30s',
      },
    ],
    autopetRules: [
      'On Start Slayer Quest → Wolf / Blaze Pet',
      'On Spawn Slayer Boss → Blaze / Golden Dragon Pet',
    ],
    levelUnlocks: [
      { level: 3, xpReq: '250 XP', reward: 'Mở cặp dao T2 (Kindlebane / Mawdredge)', importance: 'Bắt buộc' },
      { level: 5, xpReq: '5,000 XP', reward: 'Wisp Pet upgrade & High Class Dice access', importance: 'Rất tốt' },
      { level: 6, xpReq: '20,000 XP', reward: 'Pyrochaos & Deathripper Dagger (đánh T4)', importance: 'Bắt buộc' },
      { level: 7, xpReq: '100,000 XP', reward: 'SOS Flare & đồ Endgame', importance: 'Late' },
    ],
    rngDrops: [
      { item: 'High Class Archfiend Dice', minTier: 'T3+', dropRate: 'Hiếm', note: 'Vật phẩm giá trị cao cho Endgame.', wikiTitle: 'High Class Archfiend Dice' },
      { item: 'Duplex / Fire Aspect III', minTier: 'T3+', dropRate: 'Hiếm', note: 'Sách enchant siêu giá trị.', wikiTitle: 'Duplex' },
      { item: 'Engineering Plans / Subzero Inverter', minTier: 'T4', dropRate: 'Siêu hiếm', note: 'Drop cốt lõi của Blaze T4.', wikiTitle: 'Subzero Inverter' },
    ],
    combatSteps: [
      'Luôn nhìn màu Attunement Shield của boss và bấm chuột phải đổi đúng màu Dao (Ashen/Auric/Crystal/Spirit).',
      'Uống Wisp’s Ice-Flavored Water + mang True Defense cao trước khi mở T3/T4.',
      'Chạy lại gần Fire Pillar (cột lửa) để phá kịp trước khi phát nổ gây sát thương diện rộng.',
      'Ở T3/T4 tách 2 phân thân (Quazii & Typhoeus) — ưu tiên hạ từng con bằng đúng cặp Dao.',
    ],
    commonMistakes: [
      'Đánh bằng kiếm thường (Hyperion/Claymore) khi boss đang bật Attunement Shield → gần như 0 sát thương.',
      'Nhảy vào T3/T4 khi chưa có đủ cặp dao Slayer và chưa có True Defense.',
    ],
  },
  {
    key: 'vampire',
    name: 'Riftstalker Bloodfiend',
    shortName: 'Vampire',
    subtitle: 'Rift Slayer • Không cần gear ngoài Rift, cày tiền siêu ổn định',
    iconName: 'Riftstalker Bloodfiend',
    wikiTitle: 'Riftstalker Bloodfiend',
    difficulty: 'Trung bình',
    maxLevel: 5,
    recommendedTarget: 'Vamp 5 (Max toàn bộ perk & cày tiền T5)',
    island: 'The Rift (Stillgore Château)',
    spawnLocation: 'Stillgore Château (chỉ dùng đồ Rift)',
    coords: '130, 72, 120',
    bestSpawnMob: 'Fledgling Vampire & Thrall',
    mayorSynergy: 'Không tốn coins thường (tốn Motes/Rift Time) — người F2P cày rất lời!',
    tiers: [
      { tier: 'T1', hp: '625', dps: 'Nhẹ', slayerXp: '10 XP', costNormal: 'Motes', costAatrox: 'Motes', mechanics: 'Học cơ chế Melon (healing) & Twinclaws.' },
      { tier: 'T2', hp: '1,100', dps: 'Trung bình', slayerXp: '25 XP', costNormal: 'Motes', costAatrox: 'Motes', mechanics: 'Dùng Holy Ice chặn Twinclaws.' },
      { tier: 'T3', hp: '1,800', dps: 'Khá cao', slayerXp: '60 XP', costNormal: 'Motes', costAatrox: 'Motes', mechanics: 'Thêm Blood Ichor (cột máu cần phá).' },
      { tier: 'T4', hp: '2,400', dps: 'Cao', slayerXp: '120 XP', costNormal: 'Motes', costAatrox: 'Motes', mechanics: 'Twinclaws + Blood Ichor + Mania.' },
      { tier: 'T5', hp: '3,000', dps: 'Rất cao', slayerXp: '150 XP', costNormal: 'Motes', costAatrox: 'Motes', mechanics: 'Gọi Impel (lệnh nhảy/cúi) + Mania + Spring.' },
    ],
    gearTiers: [
      {
        stage: 'Budget / Early',
        weapon: 'Silver-Twist Karambit',
        armor: 'Vampire Witch Mask / Snake-in-a-Boot',
        pet: 'Không dùng Pet ngoài Rift',
        utility: 'Healing Melon + Holy Ice + Wooden Stake',
        estSpeed: 'T1–T3 trong 40–70s',
      },
      {
        stage: 'Mid Game',
        weapon: 'Silver-Laced Karambit',
        armor: 'Legen-dary Rift gear + Rift Necklace',
        pet: 'Không dùng Pet',
        utility: 'Juicy Healing Melon + Holy Ice + Steak Stake',
        estSpeed: 'T4 trong 45–65s',
      },
      {
        stage: 'Meta / Fast Boss',
        weapon: 'Silver-Laced Karambit (chuẩn nhịp Impel)',
        armor: 'Maxed Rift Gear (Enigma Cloak, Vampiric Timecharm)',
        pet: 'Không dùng Pet',
        utility: 'Duy trì Rift Time dư & dùng Steak kết liễu',
        estSpeed: 'T5 trong 35–55s',
      },
    ],
    autopetRules: [
      'Trong The Rift không sử dụng được Pet & Autopet Rules từ thế giới thường.',
    ],
    levelUnlocks: [
      { level: 2, xpReq: '50 XP', reward: 'Mở đồ Healing Melon & nâng cấp Karambit', importance: 'Bắt buộc' },
      { level: 3, xpReq: '250 XP', reward: 'Vampiric Timecharm (cộng SB XP!)', importance: 'Bắt buộc' },
      { level: 5, xpReq: '1,500 XP', reward: 'Max Vampire Slayer & full drop T5', importance: 'Bắt buộc' },
    ],
    rngDrops: [
      { item: 'The One (Book)', minTier: 'T4+', dropRate: 'Hiếm', note: 'Sách bán cực lời khi xuất khẩu ra ngoài.', wikiTitle: 'The One' },
      { item: 'McGrubber’s Burger', minTier: 'T4+', dropRate: 'Khá hiếm', note: 'Vật phẩm cộng chỉ số vĩnh viễn trong Rift.', wikiTitle: 'McGrubber’s Burger' },
      { item: 'Vampire Dentist Relic', minTier: 'T5', dropRate: 'Siêu hiếm', note: 'Drop siêu đắt của T5.', wikiTitle: 'Vampire Dentist Relic' },
    ],
    combatSteps: [
      'Bấm chuột phải Holy Ice ngay trước khi boss tung đòn Twinclaws (tiếng cảnh báo rõ ràng).',
      'Khi thấy boss đứng dưới Blood Ichor (cột máu), đánh vỡ ngay kẻo boss hồi máu.',
      'Ở T5, đọc chữ trên màn hình cho lệnh Impel (nhảy hoặc cúi người) để không bị mất Rift Time.',
      'Khi boss hạ máu xuống ngưỡng kết liễu (nhấp nháy), chém bằng Steak Stake để hạ ngay!',
    ],
    commonMistakes: [
      'Chơi khi còn ít Rift Time (< 10 phút) → đang đánh dở bị đá khỏi Rift.',
      'Quên cầm Steak Stake để kết liễu boss ở ngưỡng máu thấp.',
    ],
  },
];
