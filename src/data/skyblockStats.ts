import type { SyncedPlayerProfile } from '../lib/playerApi.ts';

export type StatCategoryId = 'combat' | 'gathering' | 'wisdom' | 'misc';

export interface SkyBlockStatDef {
  id: string;
  name: string;
  viName: string;
  symbol: string;
  category: StatCategoryId;
  colorClass: string;
  unit: '' | '%' | ' blocks';
  baseValue: number;
  capLabel: string;
  perPointShort: string;
  perPointDetail: string;
  formula: string;
  concreteExample: string;
  breakpoints: string[];
  howToIncrease: string[];
}

export interface StatBreakdownItem {
  source: string;
  amount: number;
}

export interface ComputedProfileStat {
  def: SkyBlockStatDef;
  value: number;
  baseOnly: boolean;
  breakdown: StatBreakdownItem[];
}

export interface DerivedCombatMetrics {
  ehp: number;
  physicalReductionPct: number;
  trueReductionPct: number;
  maxMana: number;
  manaRegenPerSec: number;
  strCdMultiplier: number;
  strToCdRatio: number | null;
  avgWisdom: number;
}

export const STAT_CATEGORIES: Array<{
  id: StatCategoryId;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: 'combat',
    label: 'Chiến đấu',
    shortLabel: 'Chiến đấu',
    description: 'Máu, Giáp, Sát thương, Chí mạng, Tốc đánh, Phép & Hồi phục (14 chỉ số).',
  },
  {
    id: 'gathering',
    label: 'Thu thập & Nghề',
    shortLabel: 'Thu thập',
    description: 'Đào mỏ, Nông trại, Chặt cây & Câu cá (15 chỉ số).',
  },
  {
    id: 'wisdom',
    label: 'Wisdom XP',
    shortLabel: 'Wisdom',
    description: 'Mỗi +1 Wisdom cộng +1% Skill XP tương ứng cho 12 kỹ năng.',
  },
  {
    id: 'misc',
    label: 'Hỗ trợ & Kháng',
    shortLabel: 'Khác',
    description: 'Tốc chạy, May mắn rơi đồ, Săn bắt & Kháng môi trường (9 chỉ số).',
  },
];

export const SKYBLOCK_STATS: SkyBlockStatDef[] = [
  // ===================== 1. COMBAT (14) =====================
  {
    id: 'health',
    name: 'Health',
    viName: 'Máu tối đa (HP)',
    symbol: '❤',
    category: 'combat',
    colorClass: 'text-rose-600 dark:text-rose-400',
    unit: '',
    baseValue: 100,
    capLabel: 'Không giới hạn',
    perPointShort: '+1 HP tối đa • +1×(1+Def/100) EHP',
    perPointDetail:
      'Mỗi +1 ❤ Health tăng đúng +1 điểm máu tối đa. Khi kết hợp với Defense, mỗi +1 Health thực tế mang lại (1 + Defense/100) Effective HP (EHP). Ngoài ra, mọi nguồn hồi máu theo phần trăm (Vitality, Wand of Atonement, Zombie Heart) cũng được khuếch đại theo tổng HP.',
    formula: 'EHP = Health × (1 + Defense / 100)',
    concreteExample:
      'Nếu bạn có 1,000 Defense (hệ số 11×): mỗi +1 Health = +11 EHP; +100 Health = +1,100 EHP chống đòn vật lý.',
    breakpoints: [
      'Early Game: mục tiêu 1,000–1,500 HP để sống sót The End & Catacombs F1–F3.',
      'Mid Game: 2,500–4,000 HP (chưa tính Dungeon blessing).',
      'End Game / Master Mode: càng cao càng tốt để không bị mob one-shot.',
    ],
    howToIncrease: [
      'Tăng SkyBlock Level (+5 Health mỗi cấp vĩnh viễn).',
      'Nâng Farming (+2 đến +5 HP/lv), Fishing (+2 đến +5 HP/lv) và Carpentry (+1 HP/lv).',
      'Thu thập Fairy Souls & tăng Bestiary Milestone (+2 HP mỗi mốc).',
      'Enchant Growth V–VII lên giáp, Reforge Giant (Tank) và gắn Tuning Points (+5 HP mỗi điểm).',
    ],
  },
  {
    id: 'defense',
    name: 'Defense',
    viName: 'Phòng thủ vật lý',
    symbol: '❈',
    category: 'combat',
    colorClass: 'text-emerald-600 dark:text-emerald-400',
    unit: '',
    baseValue: 0,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% EHP vật lý (không giảm True Dmg)',
    perPointDetail:
      'Mỗi +1 ❈ Defense tăng tuyến tính +1% lượng Effective HP chống sát thương vật lý (dù tỷ lệ % giảm sát thương hiển thị có xu hướng tiệm cận 100%, EHP thực tế vẫn tăng đều mãi mãi!). Lưu ý: Defense KHÔNG giảm True Damage (như Sven Packmaster hay Voidgloom laser).',
    formula: 'Giảm sát thương = Defense / (Defense + 100)  |  EHP = HP × (1 + Def/100)',
    concreteExample:
      'Từ 0 → 100 Def: giảm 50% sát thương (2× EHP). Từ 100 → 200 Def: giảm 66.7% (3× EHP). Từ 400 → 500 Def: giảm 80% → 83.3% (từ 5× lên 6× EHP).',
    breakpoints: [
      '100 Defense = giảm 50% sát thương (gấp đôi độ trâu).',
      '300 Defense = giảm 75% sát thương (4× EHP).',
      '900 Defense = giảm 90% sát thương (10× EHP).',
    ],
    howToIncrease: [
      'Nâng Mining Skill (+1 Defense Lv 1–14, +2 Defense Lv 15–60).',
      'Enchant Protection V–VII và dùng Blue Whale / Baby Yeti Pet.',
      'Dùng Reforge Reinforced / Perfect trên giáp Tank hoặc Tuning Points (+1 Defense/điểm).',
    ],
  },
  {
    id: 'strength',
    name: 'Strength',
    viName: 'Sức mạnh sát thương',
    symbol: '❁',
    category: 'combat',
    colorClass: 'text-red-600 dark:text-red-400',
    unit: '',
    baseValue: 0,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% (+0.01×) hệ số sát thương gốc',
    perPointDetail:
      'Mỗi +1 ❁ Strength cộng đúng +1% (tức +0.01×) vào hệ số nhân (1 + Strength / 100) trong công thức sát thương. Strength nhân CHÉO với Weapon Damage, Crit Damage, Additive Bonus (Sharpness/Enchant/Combat) và Multiplicative Bonus — nên giá trị thực của mỗi +1 Strength càng lớn khi bạn đã có nhiều Crit Damage và Weapon Damage!',
    formula:
      'Damage = (5 + WeaponDamage) × (1 + Strength/100) × (1 + CritDamage/100) × (1 + Additive%) × Multiplicative',
    concreteExample:
      'Ví dụ kiếm 200 Damage, 500% Crit Damage (hệ số 6×), 200% Additive (hệ số 3×): Base = 205 × 6 × 3 = 3,690. Khi đó mỗi +1 Strength cộng đúng +36.9 sát thương mỗi đòn! +100 Strength = +3,690 sát thương/đòn.',
    breakpoints: [
      'Quy tắc vàng DPS: luôn giữ Strength ≈ Crit Damage (tỷ lệ 1:1) để tích (1+Str/100)×(1+CD/100) đạt cực đại!',
      'Ví dụ tổng 1,000 điểm: chia 500 Str / 500 CD cho 6×6 = 36× sát thương; nếu lệch 900 Str / 100 CD chỉ còn 10×2 = 20×!',
      'Trên SkyBlock Level: mỗi 5 cấp nhận +1 Strength vĩnh viễn.',
    ],
    howToIncrease: [
      'Tăng Magical Power rồi chọn Power Stone Bloody / Forceful / Strong / Hurtful tại Maxwell.',
      'Nâng Foraging Skill (+1 Strength Lv 1–14, +2 Strength Lv 15–54).',
      'Reforge Withered (tốt nhất cho Str ở Catacombs cao) hoặc Fabled trên kiếm, Ancient trên giáp.',
      'Gắn Tuning Points (+1 Strength mỗi điểm) và hoàn thành Wolf/Blaze Slayer.',
    ],
  },
  {
    id: 'intelligence',
    name: 'Intelligence',
    viName: 'Trí tuệ (Mana)',
    symbol: '✎',
    category: 'combat',
    colorClass: 'text-sky-600 dark:text-sky-400',
    unit: '',
    baseValue: 0,
    capLabel: 'Không giới hạn',
    perPointShort: '+1 Max Mana • +0.02 Mana/s • +phép',
    perPointDetail:
      'Mỗi +1 ✎ Intelligence mang lại 3 tác dụng cùng lúc: (1) +1 Max Mana (dùng skill Hyperion, Aspect of the End, Healing Wand); (2) +0.02 Mana hồi tự nhiên mỗi giây (tức +50 Int = +1 Mana/s); (3) tăng sát thương kỹ năng phép theo hệ số Ability Scaling của vũ khí.',
    formula:
      'Max Mana = 100 + Intelligence  |  Hồi = 2% Max Mana/s  |  Magic Dmg = Base × (1 + Int/100 × AbilityScaling) × (1 + AbilityDmg/100)',
    concreteExample:
      'Với vũ khí có Ability Scaling 0.3 (như Hyperion / Spirit Sceptre): mỗi +100 Intelligence cộng +30% sát thương phép gốc trước khi nhân Ability Damage.',
    breakpoints: [
      'Hồi mana cơ bản là 2% mỗi giây — mỗi +50 Int thêm +1 Mana/giây.',
      'Mage RCM luôn ưu tiên dồn full Intelligence (Sighted Power Stone + Necrotic/Loving armor).',
    ],
    howToIncrease: [
      'Nâng Enchanting 60 và Alchemy 50 (+1 Int Lv 1–14, +2 Int Lv 15–60 mỗi nghề).',
      'Dùng Power Stone Sighted (rẻ nhất) hoặc Bizarre tại Maxwell.',
      'Reforge Necrotic / Loving (giáp), Heroic (vũ khí) và dùng Sheep Pet.',
      'Gắn Tuning Points (+2 Intelligence mỗi điểm — tỷ lệ điểm rất lời!).',
    ],
  },
  {
    id: 'crit_chance',
    name: 'Crit Chance',
    viName: 'Tỷ lệ chí mạng',
    symbol: '☣',
    category: 'combat',
    colorClass: 'text-blue-600 dark:text-blue-400',
    unit: '%',
    baseValue: 30,
    capLabel: '100% (phần dư dùng cho Overload / Terminator)',
    perPointShort: '+1% xác suất đòn đánh chí mạng',
    perPointDetail:
      'Mỗi +1% ☣ Crit Chance tăng đúng +1% xác suất đòn đánh cận chiến hoặc cung tên gây Crit (kích hoạt toàn bộ Crit Damage). Trên 100%, phần dư vẫn rất quý với Enchant Overload (mỗi 1% dư tăng cơ hội Mega-Crit +50% sát thương) và cung Terminator (bị chia 4 Crit Chance).',
    formula: 'Crit thực tế (Terminator) = Tổng Crit Chance ÷ 4',
    concreteExample:
      'Với Crit Damage = 500%, tăng từ 80% → 100% Crit Chance giúp tăng sát thương trung bình mỗi đòn từ 5.0× lên 6.0× (+20% DPS ổn định!).',
    breakpoints: [
      '100% CC: bắt buộc cho mọi build melee & cung thường.',
      '400% CC (chưa chia 4): mục tiêu cuối game để dùng Terminator (400% ÷ 4 = 100% thực tế).',
      '101–200% CC: tối ưu Enchant Overload V (tăng xác suất Mega-Crit).',
    ],
    howToIncrease: [
      'Nâng Combat Skill (+0.5% Crit Chance mỗi cấp, lên Combat 60 được +30%).',
      'Uống God Potion (+25% Crit Chance) và dùng Reforge Pure / Ancient trên giáp.',
      'Dùng Power Stone Fortuitous (rẻ cho Shortbow) hoặc Tuning Points (+0.2% CC/điểm).',
    ],
  },
  {
    id: 'crit_damage',
    name: 'Crit Damage',
    viName: 'Sát thương chí mạng',
    symbol: '☠',
    category: 'combat',
    colorClass: 'text-blue-700 dark:text-sky-300',
    unit: '%',
    baseValue: 50,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% (+0.01×) sát thương khi chí mạng',
    perPointDetail:
      'Mỗi +1% ☠ Crit Damage cộng thêm +1% (+0.01×) vào hệ số (1 + CritDamage / 100) mỗi khi đòn đánh chí mạng. Cũng như Strength, Crit Damage nhân trực tiếp với (1 + Strength / 100) nên cần cân bằng 1:1 với Strength để đạt DPS tối đa.',
    formula: 'Hệ số Crit = 1 + CritDamage / 100  (khi đạt 100% Crit Chance)',
    concreteExample:
      'Với 500 Strength và kiếm 200 Dmg: mỗi +100% Crit Damage nâng tổng hệ số từ 6× lên 7× (+16.7% sát thương thực nếu CD trước đó là 500%).',
    breakpoints: [
      'Cân bằng Strength ≈ Crit Damage (1:1) cho sát thương tay & cung cao nhất.',
      'Nếu đang dư Strength (như dùng Withered), hãy chọn Power Stone Silky / Hurtful để bù Crit Damage.',
    ],
    howToIncrease: [
      'Chọn Power Stone Silky (Luxurious Spool) hoặc Hurtful (Magma Urchin) tại Maxwell.',
      'Nâng Spider Slayer (cộng Crit Damage vĩnh viễn theo cấp).',
      'Gắn Tuning Points (+1 Crit Damage mỗi điểm) và enchant Critical V–VII.',
    ],
  },
  {
    id: 'attack_speed',
    name: 'Bonus Attack Speed',
    viName: 'Tốc độ đánh cộng thêm',
    symbol: '⚔',
    category: 'combat',
    colorClass: 'text-amber-600 dark:text-amber-400',
    unit: '%',
    baseValue: 0,
    capLabel: '100% (trên 100% không tăng thêm tốc đánh)',
    perPointShort: 'Giảm ticks miễn nhiễm giữa 2 đòn đánh',
    perPointDetail:
      'Mỗi điểm ⚔ Bonus Attack Speed rút ngắn thời gian miễn nhiễm (hit cooldown) của mob giữa 2 lần nhận sát thương — giúp đánh kiếm và bắn Shortbow nhanh hơn gấp đôi! Vì Minecraft chạy ở 20 ticks/giây nên Attack Speed nhảy theo MỐC (breakpoints) chứ không mượt từng 1%.',
    formula: 'Melee Delay = round(10 / (1 + AS/100)) ticks  |  Shortbow Delay = round(0.5s / (1 + AS/100))',
    concreteExample:
      '0% AS = 2 đòn/giây (10 ticks). 54% AS = 3.3 đòn/giây (6 ticks). 82% AS = 4 đòn/giây (5 ticks — MAX MELEE!). 100% AS = 4 bắn/giây (MAX SHORTBOW!).',
    breakpoints: [
      '35% AS: nhảy từ 10 ticks → 7 ticks (Melee).',
      '54% AS: 6 ticks (Melee).',
      '82% AS: 5 ticks — CHẠM CAP MAX TỐC ĐÁNH MELEE (không cần lên 100% nếu chỉ dùng kiếm).',
      '100% AS: CHẠM CAP MAX SHORTBOW (Juju Shortbow / Terminator).',
    ],
    howToIncrease: [
      'Chọn Power Stone Itchy (Furball) tại Maxwell — cách rẻ nhất để chạm 82–100%.',
      'Dùng Tuning Points (+0.3% Attack Speed mỗi điểm) và Crochet Tiger Plushie (+35% AS trên Pet).',
      'Reforge Strange (Talisman cũ) / Bloody / Scorching và Golden Dragon / Hound Pet.',
    ],
  },
  {
    id: 'ability_damage',
    name: 'Ability Damage',
    viName: 'Sát thương kỹ năng phép',
    symbol: '๑',
    category: 'combat',
    colorClass: 'text-rose-700 dark:text-pink-400',
    unit: '%',
    baseValue: 0,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% tổng sát thương phép/kỹ năng',
    perPointDetail:
      'Mỗi +1% ๑ Ability Damage nhân trực tiếp (1 + AbilityDamage / 100) lên toàn bộ sát thương phép (Hyperion Wither Impact, Spirit Sceptre, Glacial Scythe, Midas Staff). Đây là chỉ số hiếm nhưng tăng rất mạnh vì nó nhân riêng sau Intelligence.',
    formula: 'Final Magic Dmg = Base × (1 + Int/100 × Scaling) × (1 + AbilityDamage / 100)',
    concreteExample:
      'Nếu kỹ năng của bạn đang gây 100,000 sát thương phép ở 0% Ability Damage, lên Enchanting 60 (+30% Ability Damage) sẽ gây ngay 130,000 sát thương (+30% nguyên gốc!).',
    breakpoints: [
      'Enchanting 60 tự cho +30% Ability Damage vĩnh viễn (+0.5% mỗi cấp).',
      'Mũ Wither Goggles (+45% Ability Damage) là nâng cấp bắt buộc cho Mage.',
    ],
    howToIncrease: [
      'Chơi Experimentation Table mỗi ngày để đạt Enchanting 60 (+30% vĩnh viễn).',
      'Mặc Shadow Goggles / Wither Goggles và dùng Sheep Pet (+20% Ability Dmg ở Lv.100).',
      'Chọn Power Stone Bizarre hoặc Mythical khi chơi full Mage RCM.',
    ],
  },
  {
    id: 'true_defense',
    name: 'True Defense',
    viName: 'Kháng sát thương chuẩn',
    symbol: '❂',
    category: 'combat',
    colorClass: 'text-slate-700 dark:text-zinc-200',
    unit: '',
    baseValue: 0,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% EHP chống True Damage',
    perPointDetail:
      'Mỗi +1 ❂ True Defense tăng +1% EHP chống lại sát thương chuẩn (True Damage — loại sát thương xuyên hoàn toàn giáp thường). Cực kỳ quan trọng khi đánh Sven Packmaster, Blaze Slayer, Campfire Trial (Ryan) hoặc các boss Crimson Isle.',
    formula: 'Giảm True Damage = TrueDefense / (TrueDefense + 100)',
    concreteExample:
      '100 True Defense giảm 50% True Damage (sống sót gấp đôi trước lửa Campfire & cú cắn của Sven T4!).',
    breakpoints: [
      '20–30 True Defense: đủ thoải mái cho Sven T4.',
      '75–100+ True Defense: tối ưu Blaze Slayer T3–T4 & thử thách lửa Campfire cuối.',
    ],
    howToIncrease: [
      'Nâng Blaze Slayer (cộng True Defense vĩnh viễn theo cấp).',
      'Enchant True Protection I lên áo giáp & dùng Mastiff / Sorrow Armor.',
      'Dùng True Resistance Potion hoặc God Potion (+20 True Defense).',
    ],
  },
  {
    id: 'ferocity',
    name: 'Ferocity',
    viName: 'Đánh liên kích',
    symbol: '⫽',
    category: 'combat',
    colorClass: 'text-red-500 dark:text-rose-400',
    unit: '',
    baseValue: 0,
    capLabel: '500 Ferocity (tối đa +5 đòn phụ)',
    perPointShort: '+1% cơ hội đánh thêm 1 đòn (100 = +100% hit)',
    perPointDetail:
      'Mỗi +1 ⫽ Ferocity cho +1% xác suất một đòn đánh kích hoạt thêm 1 lần sát thương nữa ngay lập tức. Mỗi 100 Ferocity đảm bảo +1 đòn phụ chắc chắn, phần lẻ tính theo %. Lưu ý: ở chế độ Dungeon Berserk/Archer hoặc trên Boss Enderman có quy tắc riêng.',
    formula: 'Số đòn phụ = floor(Ferocity / 100) + Xác suất (Ferocity mod 100)%',
    concreteExample:
      '65 Ferocity = 65% cơ hội đánh 2 phát (+65% DPS trung bình). 230 Ferocity = chắc chắn đánh 3 phát + 30% cơ hội phát thứ 4!',
    breakpoints: [
      '100 Ferocity = gấp đôi số hit (2× DPS lý thuyết).',
      '500 Ferocity = trần tối đa trong SkyBlock.',
    ],
    howToIncrease: [
      'Dùng Tiger Pet (tăng % tổng Ferocity), Werewolf Armor hoặc Valkyrie / Atomsplit Katana.',
      'Enchant Fatal Tempo (Ultimate Enchant cực đắt nhưng tăng Ferocity bùng nổ).',
      'Dùng Dirty Reforge (kiếm) và Enrichment Ferocity trên phụ kiện Legendary/Mythic.',
    ],
  },
  {
    id: 'health_regen',
    name: 'Health Regen',
    viName: 'Tốc độ hồi máu tự nhiên',
    symbol: '❣',
    category: 'combat',
    colorClass: 'text-rose-500 dark:text-rose-300',
    unit: '',
    baseValue: 100,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% tốc độ tự hồi HP mỗi 2 giây',
    perPointDetail:
      'Mỗi +1 ❣ Health Regen tăng +1% tốc độ tự động hồi máu nền của nhân vật (cứ mỗi 2 giây bạn hồi một phần máu dựa trên Max HP và chỉ số này). Kết hợp nhân chéo với Vitality để hồi cực nhanh.',
    formula: 'Hồi tự nhiên / 2s = (1.5 + MaxHP / 100) × (HealthRegen / 100) × (Vitality / 100)',
    concreteExample:
      'Ở 100 Health Regen & 100 Vitality với 2,000 HP: tự hồi 21.5 HP mỗi 2s. Lên Zombie Slayer 8 (+50 Health Regen): tăng +50% tốc độ hồi tự nhiên ngay!',
    breakpoints: [
      'Zombie Slayer Lv.8 tặng +50 Health Regen vĩnh viễn.',
      'Rất hữu ích cho Tank Dungeon & cày Slayer kéo dài.',
    ],
    howToIncrease: [
      'Cày Revenant Horror (Zombie Slayer) lên Lv.8 (+50 Health Regen vĩnh viễn).',
      'Mặc giáp Reaper Mask / Mender Fedora & dùng Power Orb (Radiant / Mana Flux / Overflux).',
      'Dùng God Potion và Booster Cookie.',
    ],
  },
  {
    id: 'vitality',
    name: 'Vitality',
    viName: 'Hệ số nhận hồi máu',
    symbol: '♨',
    category: 'combat',
    colorClass: 'text-rose-600 dark:text-pink-400',
    unit: '',
    baseValue: 100,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% mọi lượng máu bạn nhận vào',
    perPointDetail:
      'Mỗi +1 ♨ Vitality tăng +1% TẤT CẢ lượng máu bạn tự nhận lại — bao gồm hồi tự nhiên, Syphon/Life Steal, Wand of Atonement, Florid Zombie Sword, Orb và cả hồi máu từ Healer!',
    formula: 'Máu nhận thực tế = Lượng hồi gốc × (Vitality / 100)',
    concreteExample:
      'Mặc Reaper Mask (nhân đôi Vitality) biến mức hồi 170 HP/s của Wand of Atonement thành 340 HP/s mà không tốn thêm Mana.',
    breakpoints: [
      '100 Vitality = mức chuẩn 1.0×.',
      '200 Vitality = hồi gấp đôi từ mọi nguồn (rất dễ đạt với Reaper Mask / Mender).',
    ],
    howToIncrease: [
      'Mặc Mender Crown / Mender Fedora / Reaper Mask.',
      'Dùng Enchant Rejuvenate V (trên 4 mảnh giáp) & Attribute Vitality (Crimson Isle).',
      'Uống God Potion và nâng cấp dòng Equipment Rift/Crimson.',
    ],
  },
  {
    id: 'mending',
    name: 'Mending',
    viName: 'Hệ số hồi máu cho đồng đội',
    symbol: '☄',
    category: 'combat',
    colorClass: 'text-emerald-500 dark:text-emerald-300',
    unit: '',
    baseValue: 100,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% máu bạn hồi cho người chơi khác',
    perPointDetail:
      'Ngược lại với Vitality (nhận vào), mỗi +1 ☄ Mending tăng +1% lượng máu mà BẠN hồi cho đồng đội (qua Ornate/Florid Zombie Sword, Wish của Healer, Healing Circle hoặc Lesser Orb of Healing).',
    formula: 'Máu hồi đồng đội = Lượng hồi gốc × (Mending / 100)',
    concreteExample:
      'Ở 200 Mending, chiêu Wish hoặc Healing Circle của Healer hồi gấp đôi lượng máu cho cả party trong phòng Boss Dungeon.',
    breakpoints: ['Chủ yếu tối ưu cho vai trò Healer trong Dungeon F6/F7/Master Mode.'],
    howToIncrease: [
      'Mặc Mender Helmet / Fedora / Crown và dùng Fel Sword / Jellyfish Pet.',
      'Chọn Class Healer trong Dungeon & gắn Attribute Mending.',
    ],
  },
  {
    id: 'swing_range',
    name: 'Swing Range',
    viName: 'Tầm đánh cận chiến',
    symbol: 'Ⓢ',
    category: 'combat',
    colorClass: 'text-yellow-600 dark:text-yellow-300',
    unit: ' blocks',
    baseValue: 3,
    capLabel: '15 blocks',
    perPointShort: '+1 block khoảng cách đánh melee',
    perPointDetail:
      'Mỗi +1 Ⓢ Swing Range tăng chính xác +1 block tầm chém cận chiến. Rất lợi khi farm Ghost, đánh boss Slayer hay chém mob ở khoảng cách an toàn không bị phản đòn.',
    formula: 'Tầm đánh = min(15, 3 + Swing Range bonus)',
    concreteExample:
      'Mặc định bạn chỉ chém được ở 3 blocks. Cộng thêm +3 Swing Range (tổng 6 blocks) giúp tầm đánh ngang gấp đôi — dễ giữ khoảng cách an toàn khi đánh Rev T5 / Enderman.',
    breakpoints: [
      '3 blocks: mặc định.',
      '6–8 blocks: rất thoải mái với Giant’s Sword / Dark Claymore / Bouquet of Lies.',
      '15 blocks: trần tối đa.',
    ],
    howToIncrease: [
      'Dùng vũ khí có Swing Range sẵn (Giant’s Sword, Dark Claymore, Soul Whip).',
      'Dùng Berserk Class trong Dungeon hoặc các Pet/Power cộng tầm đánh.',
    ],
  },

  // ===================== 2. GATHERING (15) =====================
  {
    id: 'mining_speed',
    name: 'Mining Speed',
    viName: 'Tốc độ đào mỏ',
    symbol: '⸕',
    category: 'gathering',
    colorClass: 'text-amber-600 dark:text-amber-400',
    unit: '',
    baseValue: 0,
    capLabel: 'Không giới hạn (tối đa insta-break 1 tick)',
    perPointShort: 'Rút ngắn số tick đào theo 30×BS/MS',
    perPointDetail:
      'Quyết định số tick (1/20 giây) để phá 1 block quặng/đá trong Dwarven Mines, Crystal Hollows và Glacite Tunnels. Mỗi block có chỉ số Block Strength riêng; đào càng nhanh khi Mining Speed càng cao, đạt tới các ngưỡng tick cố định (càng nhỏ càng nhanh).',
    formula: 'Ticks để phá = round((30 × BlockStrength) / MiningSpeed)  (tối thiểu 4 tick khi chưa insta)',
    concreteExample:
      'Đá Ruby (Block Strength = 2,300): cần 1,452 MS để đào ở 48 ticks (~2.4s), nhưng lên 5,000 MS chỉ còn 14 ticks (~0.7s) — nhanh gấp 3.4 lần!',
    breakpoints: [
      'Đạt ngưỡng tick tiếp theo mới tăng tốc thực tế (hãy canh breakpoint từng loại quặng/gem).',
      'Mithril Powder + node Mining Speed / Professional trong HOTM là nguồn tăng lớn nhất.',
    ],
    howToIncrease: [
      'Nâng node Mining Speed I/II & Professional trong Heart of the Mountain (/hotm).',
      'Dùng Divan’s Armor + Titanium Drill / Divan’s Drill + gắn Amber Gemstone.',
      'Reforge Auspicious / Heated (công cụ), Jaded (giáp) & kích hoạt Ability Mining Speed Boost.',
    ],
  },
  {
    id: 'mining_fortune',
    name: 'Mining Fortune',
    viName: 'May mắn đào mỏ',
    symbol: '☘',
    category: 'gathering',
    colorClass: 'text-amber-500 dark:text-yellow-300',
    unit: '',
    baseValue: 0,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% sản lượng quặng/đá (100 = +1× drop)',
    perPointDetail:
      'Mỗi +1 ☘ Mining Fortune tăng đúng +1% lượng quặng rơi ra khi đào. Mỗi 100 Mining Fortune đảm bảo +100% sản lượng thưởng thêm, phần dư tính theo % xác suất.',
    formula: 'Sản lượng = Drop gốc × (1 + MiningFortune / 100)',
    concreteExample:
      'Ở 1,000 Mining Fortune, đào 1 block quặng rơi gấp 11× lượng gốc! Lên 2,000 Mining Fortune rơi gấp 21× lượng gốc (gần gấp đôi coins/giờ).',
    breakpoints: [
      'Mỗi +100 Fortune = chắc chắn +1 drop gốc.',
      'Ưu tiên nâng Mining Fortune II + Gemstone Fortune (Jade Gemstone trên Divan Armor).',
    ],
    howToIncrease: [
      'Nâng Mining Skill (+4 Mining Fortune mỗi cấp!).',
      'Nâng node Mining Fortune I/II trong HOTM bằng Mithril & Gemstone Powder.',
      'Gắn Jade Gemstone vào giáp Divan/Sorrow và dùng Scatha / Bal / Goblin Pet.',
    ],
  },
  {
    id: 'breaking_power',
    name: 'Breaking Power',
    viName: 'Cấp phá đá',
    symbol: 'Ⓟ',
    category: 'gathering',
    colorClass: 'text-emerald-700 dark:text-emerald-400',
    unit: '',
    baseValue: 0,
    capLabel: '10',
    perPointShort: 'Mở khóa tầng quặng cao hơn (ngưỡng cứng)',
    perPointDetail:
      'Mỗi +1 Ⓟ Breaking Power tăng cấp công cụ lên 1 bậc. Đây là ngưỡng cứng (không cộng dồn %) — thiếu dù chỉ 1 bậc thì không thể đào được loại quặng/Gemstone đó!',
    formula: 'Đào được khi: BreakingPower công cụ ≥ BreakingPower của block',
    concreteExample:
      'BP 4: Mithril • BP 5: Titanium • BP 6: Ruby • BP 7: Amber/Sapphire/Jade/Amethyst • BP 8: Topaz • BP 9: Jasper/Opal/Tungsten/Umber/Glacite.',
    breakpoints: [
      'BP 4: Mithril (Bandaged Mithril Pickaxe ở Bubu).',
      'BP 6–8: Crystal Hollows Gemstones (Pickonimbus 2000 hoặc Ruby/Gemstone Drill).',
      'BP 9: Jasper & Glacite Tunnels (Titanium Drill DR-X655 / Divan’s Drill).',
    ],
    howToIncrease: [
      'Nâng cấp Drill tại The Forge (-2, 148, -68) hoặc mua Pickonimbus 2000 (BP 7, rẻ ở early game).',
      'Mở khóa Titanium Drill DR-X655 (BP 9) hoặc Divan’s Drill (BP 10).',
    ],
  },
  {
    id: 'pristine',
    name: 'Pristine',
    viName: 'Xác suất đá Flawed',
    symbol: '✧',
    category: 'gathering',
    colorClass: 'text-purple-600 dark:text-purple-400',
    unit: '',
    baseValue: 0,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% cơ hội Rough → Flawed (nhân 80×)',
    perPointDetail:
      'Chỉ số kiếm tiền QUAN TRỌNG NHẤT khi đào Gemstone! Mỗi +1 ✧ Pristine cho +1% xác suất mỗi viên Rough Gemstone ban đầu nâng thẳng lên Flawed Gemstone (có giá trị gấp 80× Rough) — SAU ĐÓ vẫn được nhân tiếp bởi Mining Fortune!',
    formula: 'Hệ số lợi nhuận xấp xỉ ≈ 1 + (Pristine / 100) × 79',
    concreteExample:
      'Chỉ cần tăng từ 0 → 10 Pristine, số tiền đào Gemstone của bạn nhảy vọt từ 1× lên gần 9× lần!',
    breakpoints: [
      'Luôn ưu tiên Pristine trước Mining Speed/Fortune khi bắt đầu farm Gemstone.',
      'Mục tiêu chuẩn: 14–18+ Pristine (Pristine V trên Drill + Topaz trên 4 mảnh Divan).',
    ],
    howToIncrease: [
      'Enchant Pristine V lên Drill / Gemstone Gauntlet.',
      'Gắn Fine/Flawless/Perfect Topaz Gemstone vào toàn bộ slot Universal của Divan Armor & Drill.',
      'Dùng Bal Pet khi đào trong Magma Fields.',
    ],
  },
  {
    id: 'mining_spread',
    name: 'Mining Spread',
    viName: 'Lan tỏa đào quặng',
    symbol: '▚',
    category: 'gathering',
    colorClass: 'text-teal-600 dark:text-teal-400',
    unit: '',
    baseValue: 0,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% xác suất phá thêm 1 block kề bên',
    perPointDetail:
      'Mỗi +1 ▚ Mining Spread cho +1% xác suất tự động phá thêm 1 block quặng/đá liền kề mỗi khi bạn đào xong 1 block. Cứ mỗi 100 điểm chắc chắn phá thêm 1 block phụ cùng lúc!',
    formula: 'Block phá thêm = floor(Spread / 100) + (Spread mod 100)%',
    concreteExample:
      '150 Mining Spread = mỗi lần đào luôn phá thêm 1 block kề bên + 50% cơ hội phá block thứ 2 (hiệu suất đào Hard Stone/Mithril tăng 2.5×!).',
    breakpoints: [
      'Rất mạnh khi cày Mithril/Hard Stone Powder (Mole perk).',
      'Không áp dụng cho Gemstone (Gemstone dùng chỉ số Gemstone Spread riêng).',
    ],
    howToIncrease: [
      'Nâng perk Efficient Miner & Mole trong HOTM.',
      'Dùng Mineral Armor / Glossy Mineral Armor khi farm quặng thường & sự kiện Cole.',
    ],
  },
  {
    id: 'gemstone_spread',
    name: 'Gemstone Spread',
    viName: 'Lan tỏa đào Gemstone',
    symbol: '▚',
    category: 'gathering',
    colorClass: 'text-fuchsia-600 dark:text-fuchsia-400',
    unit: '',
    baseValue: 0,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% phá thêm 1 khối Gemstone kề bên',
    perPointDetail:
      'Tương tự Mining Spread nhưng hoạt động riêng trên Gemstone trong Crystal Hollows & Glacite Tunnels. Mỗi +1 điểm tăng +1% cơ hội đập vỡ thêm 1 khối Gemstone liền kề và nhận đủ Fortune/Pristine!',
    formula: 'Khối Gem phụ = floor(GemSpread / 100) + (GemSpread mod 100)%',
    concreteExample:
      'Ở 40 Gemstone Spread, cứ trung bình 2.5 nhát đào bạn lại phá thêm miễn phí 1 khối Gem liền kề (+40% sản lượng thực tế!).',
    breakpoints: ['Kết hợp với Pristine cao để nhân bội lợi nhuận Gemstone/giờ.'],
    howToIncrease: [
      'Mở khóa & nâng node liên quan trong HOTM / Glacite Tunnels.',
      'Trang bị bộ đồ & sự kiện hỗ trợ đào Gemstone chuyên biệt.',
    ],
  },
  {
    id: 'farming_fortune',
    name: 'Farming Fortune',
    viName: 'May mắn nông trại',
    symbol: '☘',
    category: 'gathering',
    colorClass: 'text-lime-600 dark:text-lime-400',
    unit: '',
    baseValue: 0,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% sản lượng nông sản (100 = +1× crop)',
    perPointDetail:
      'Mỗi +1 ☘ Farming Fortune cộng +1% lượng nông sản thu hoạch trên The Garden. Đây là chỉ số chính quyết định tiền kiếm được/giờ từ Melon, Nether Wart, Pumpkin và Sugar Cane.',
    formula: 'Crops nhận = Base Drop × (1 + FarmingFortune / 100)',
    concreteExample:
      '1,000 Farming Fortune = gấp 11× sản lượng cơ bản! Mỗi +100 FF tăng thêm +1× drop gốc cố định.',
    breakpoints: [
      'Giữ Pest trên Garden ≤ 3 con để không bị trừ Farming Fortune.',
      'Đổi từ Rabbit Pet (cày XP) sang Elephant / Mooshroom Cow Pet (tối đa FF & tiền).',
    ],
    howToIncrease: [
      'Nâng Farming Skill (+4 FF mỗi cấp, tối đa +240 ở Farming 60).',
      'Mở rộng Plots trên Garden (+3 FF mỗi Plot, tối đa +72) & Crop Upgrades ở SkyMart.',
      'Nâng cấp Melon → Cropie → Squash → Fermento Armor + Lotus Equipment + Dedication IV.',
    ],
  },
  {
    id: 'bonus_pest_chance',
    name: 'Bonus Pest Chance',
    viName: 'Xác suất xuất hiện thêm Pest',
    symbol: 'ൠ',
    category: 'gathering',
    colorClass: 'text-green-700 dark:text-emerald-400',
    unit: '',
    baseValue: 0,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% cơ hội spawn thêm Pest cùng lúc',
    perPointDetail:
      'Mỗi +1 ൠ Bonus Pest Chance tăng +1% xác suất spawn thêm 1 con Pest mỗi lần kích hoạt trên The Garden. Mỗi 100 điểm đảm bảo chắc chắn +1 Pest phụ (tối ưu cày tiền Pest & Biohazard/Pest Hunter).',
    formula: 'Số Pest spawn = 1 + floor(BPC / 100) + (BPC mod 100)%',
    concreteExample:
      'Ở 140 Bonus Pest Chance, mỗi lần có Pest xuất hiện bạn chắc chắn gặp 2 con + 40% cơ hội ra con thứ 3!',
    breakpoints: ['100 / 200 / 300 BPC giúp nhân đôi, nhân ba tốc độ farm Pest & Bestiary Garden.'],
    howToIncrease: [
      'Mặc Biohazard / Pesthunter Equipment và nâng cấp Vacuum ở SkyMart.',
      'Dùng Pest Vest, Hedgehog Pet & Reforge Pesthunter.',
    ],
  },
  {
    id: 'foraging_fortune',
    name: 'Foraging Fortune',
    viName: 'May mắn chặt gỗ',
    symbol: '☘',
    category: 'gathering',
    colorClass: 'text-amber-700 dark:text-orange-300',
    unit: '',
    baseValue: 0,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% sản lượng gỗ (100 = +1× log)',
    perPointDetail:
      'Mỗi +1 ☘ Foraging Fortune cộng +1% lượng gỗ rơi ra khi chặt cây ở The Park và đảo Galatea (Fig / Mangrove Log).',
    formula: 'Gỗ nhận = Drop gốc × (1 + ForagingFortune / 100)',
    concreteExample:
      'Ở 500 Foraging Fortune, mỗi khúc gỗ Fig/Mangrove rơi gấp 6× số lượng gốc.',
    breakpoints: ['Nâng song song với Sweep trên Galatea để tối đa gỗ & XP/giờ.'],
    howToIncrease: [
      'Nâng Foraging Skill (+4 Foraging Fortune mỗi cấp).',
      'Nâng Heart of the Forest (HOTF) trên đảo Galatea & dùng Monkey/Ocelot Pet.',
    ],
  },
  {
    id: 'sweep',
    name: 'Sweep',
    viName: 'Độ quét chặt cây',
    symbol: '∯',
    category: 'gathering',
    colorClass: 'text-emerald-600 dark:text-teal-300',
    unit: '',
    baseValue: 0,
    capLabel: 'Scale theo logarit & độ cứng cây',
    perPointShort: 'Tăng số khúc gỗ phá cùng 1 nhát chặt',
    perPointDetail:
      'Chỉ số cốt lõi trên đảo Galatea quyết định 1 nhát chặt của bạn hạ thêm bao nhiêu khúc gỗ liền kề. Vì mỗi loại cây có độ cứng (Toughness) khác nhau, Sweep scale theo đường cong logarit (càng cao càng cần nhiều điểm để nhảy thêm 1 khúc).',
    formula: 'Số gỗ phá = f(Sweep, Tree Toughness) — đường cong giảm dần theo mốc',
    concreteExample:
      'Tăng Sweep giúp chặt cả cây Fig hoặc Mangrove chỉ trong vài nhát thay vì phá từng khúc một, kéo mạnh XP/giờ.',
    breakpoints: ['Cân đối điểm Sweep và Foraging Fortune trong cây Heart of the Forest (HOTF).'],
    howToIncrease: [
      'Nâng node Sweep trong Heart of the Forest trên đảo Galatea.',
      'Dùng Fig Axe / Treecapitator và gắn các Booster/Attribute phù hợp.',
    ],
  },
  {
    id: 'sea_creature_chance',
    name: 'Sea Creature Chance',
    viName: 'Tỷ lệ câu Sea Creature',
    symbol: 'α',
    category: 'gathering',
    colorClass: 'text-cyan-600 dark:text-cyan-400',
    unit: '%',
    baseValue: 20,
    capLabel: '100%',
    perPointShort: '+1% xác suất câu lên quái biển',
    perPointDetail:
      'Mỗi +1% α Sea Creature Chance tăng đúng +1% xác suất câu được quái biển (Sea Creature) thay vì cá thường/rác. Luôn là ưu tiên SỐ 1 khi câu cá vì quái biển mới cho nhiều Fishing XP và đồ hiếm giá trị!',
    formula: 'Xác suất ra quái biển = min(100%, SCC)',
    concreteExample:
      'Đẩy từ 20% (mặc định) lên 100% giúp MỌI lần giật cần đều ra quái biển (nhanh gấp 5 lần so với người mới).',
    breakpoints: [
      '100% SCC: mục tiêu tối quan trọng trước khi dồn phần dư sang Fishing Speed/Double Hook.',
      'Khi Mayor Marina tại vị (+15% SCC miễn phí), hãy bớt đồ SCC sang Double Hook / Speed để không bị thừa trên 100%.',
    ],
    howToIncrease: [
      'Dùng Rod of the Sea / Hellfire Rod + giáp Shark Scale / Magma Lord (Submerged).',
      'Dùng Ammonite / Dolphin / Flying Fish Pet + Spiked Bait + Enchant Angler VI.',
    ],
  },
  {
    id: 'fishing_speed',
    name: 'Fishing Speed',
    viName: 'Tốc độ câu cá',
    symbol: '☂',
    category: 'gathering',
    colorClass: 'text-sky-600 dark:text-sky-300',
    unit: '',
    baseValue: 0,
    capLabel: '300 (Nước) / 350 (Lava)',
    perPointShort: 'Giảm thời gian chờ cá cắn câu (cap 300/350)',
    perPointDetail:
      'Mỗi điểm ☂ Fishing Speed rút ngắn thời gian chờ phao chìm theo công thức chia tỷ lệ. Trần tối đa cứng là 300 khi câu Nước thường và 350 khi câu Lava ở Crimson Isle.',
    formula: 'Thời gian chờ = Thời gian gốc / (1 + min(Cap, FishingSpeed) / 100)',
    concreteExample:
      'Ở 100 FS: chờ nhanh gấp 2×. Ở 300 FS (cap Nước): chờ nhanh gấp 4×! Mọi điểm vượt 300 (nước) hoặc 350 (lava) sẽ bị lãng phí.',
    breakpoints: [
      '300 FS: chạm trần câu Nước.',
      '350 FS: chạm trần câu Lava (Crimson Isle).',
      'Ném phao trúng vòng Hotspot ở Backwater Bayou / Crimson Isle để giảm thêm thời gian.',
    ],
    howToIncrease: [
      'Dùng Fish Bait / Hotspot Bait & gắn Hotspot Hook/Sinker ở NPC Roddy.',
      'Enchant Flash V, Bobbin’ Time trên giáp & Flying Fish / Ammonite Pet.',
    ],
  },
  {
    id: 'double_hook_chance',
    name: 'Double Hook Chance',
    symbol: '⚓',
    viName: 'Tỷ lệ câu đôi',
    category: 'gathering',
    colorClass: 'text-blue-600 dark:text-blue-300',
    unit: '%',
    baseValue: 0,
    capLabel: '100%',
    perPointShort: '+1% cơ hội kéo lên 2 con/món cùng lúc',
    perPointDetail:
      'Mỗi +1% ⚓ Double Hook Chance cho +1% xác suất kéo lên gấp ĐÔI quái biển hoặc vật phẩm trong 1 lần giật cần — trực tiếp nhân đôi cả XP lẫn loot hiếm (như Jawbus / Thunder)!',
    formula: 'Sản lượng trung bình = 1 + (DoubleHookChance / 100)',
    concreteExample:
      'Ở 25% Double Hook, cứ 4 lần giật cần sẽ có 1 lần ra 2 con quái biển cùng lúc (+25% XP & Coins/giờ).',
    breakpoints: ['Ưu tiên tối đa chỉ số này ngay sau khi đã chạm 100% SCC và cap Fishing Speed.'],
    howToIncrease: [
      'Enchant Blessing VI, dùng Hook/Line phù hợp & Finwave/Ichthyic Equipment (Snowy).',
      'Kích hoạt perk & sự kiện Marina / Hotspot.',
    ],
  },
  {
    id: 'trophy_fish_chance',
    name: 'Trophy Fish Chance',
    viName: 'Tỷ lệ cá Trophy',
    symbol: '♔',
    category: 'gathering',
    colorClass: 'text-amber-600 dark:text-amber-300',
    unit: '%',
    baseValue: 0,
    capLabel: '150%',
    perPointShort: '+1% cơ hội câu trúng Trophy Fish (Crimson)',
    perPointDetail:
      'Mỗi +1% ♔ Trophy Fish Chance tăng xác suất câu trúng cá danh hiệu (Bronze/Silver/Gold/Diamond Trophy Fish) tại Crimson Isle thay vì cá thường. Cần thiết để đổi giáp Hunter/Bronze/Silver/Gold/Diamond Hunter.',
    formula: 'Càng cao càng dễ câu Trophy Fish khi dùng set Trophy Hunter',
    concreteExample:
      'Mặc full bộ Silver/Gold Hunter Armor + Charm V giúp tốc độ săn đủ 18 loại Trophy Fish nhanh gấp nhiều lần.',
    breakpoints: ['Lưu ý: câu Trophy Fish nên để Sea Creature Chance thấp (tránh quái biển chặn loot).'],
    howToIncrease: [
      'Mặc bộ Bronze/Silver/Gold/Diamond Hunter Armor + Enchant Charm V.',
      'Dùng Kuudra Follower / Hellfire Rod & kích hoạt thời điểm đúng loài cá.',
    ],
  },
  {
    id: 'treasure_chance',
    name: 'Treasure Chance',
    viName: 'Tỷ lệ câu kho báu',
    symbol: '⛃',
    category: 'gathering',
    colorClass: 'text-yellow-600 dark:text-yellow-300',
    unit: '%',
    baseValue: 5,
    capLabel: '100%',
    perPointShort: '+1% cơ hội câu trúng vật phẩm kho báu',
    perPointDetail:
      'Mỗi +1% ⛃ Treasure Chance tăng +1% xác suất nhận đồ kho báu (Coins, Grand EXP Bottle, Enchanted Book, Artifact) khi lần giật cần không ra Sea Creature.',
    formula: 'Roll kho báu áp dụng khi không kích hoạt Sea Creature',
    concreteExample:
      'Dùng để câu các món kho báu độc quyền tại Backwater Bayou / Crystal Hollows.',
    breakpoints: ['5% là giá trị gốc mặc định của mọi người chơi.'],
    howToIncrease: [
      'Enchant Blessing, dùng Treasure Bait & trang bị chuyên săn kho báu.',
    ],
  },

  // ===================== 3. WISDOM (12) =====================
  ...[
    { id: 'combat_wisdom', name: 'Combat Wisdom', vi: 'Wisdom Chiến đấu', tip: 'Wolf Pet (+30), Champion X (+10), Veteran Equipment.' },
    { id: 'mining_wisdom', name: 'Mining Wisdom', vi: 'Wisdom Đào mỏ', tip: 'Legendary Silverfish Pet (+30), Compact X (+10), Mayor Cole.' },
    { id: 'farming_wisdom', name: 'Farming Wisdom', vi: 'Wisdom Nông trại', tip: 'Legendary Rabbit Pet (+30), Cultivating X (+10), Visitors.' },
    { id: 'foraging_wisdom', name: 'Foraging Wisdom', vi: 'Wisdom Chặt gỗ', tip: 'Legendary Ocelot Pet (+30), Foraging Wisdom Boosters (Bazaar).' },
    { id: 'fishing_wisdom', name: 'Fishing Wisdom', vi: 'Wisdom Câu cá', tip: 'Squid Pet (+30), Expertise X (+20), Mayor Marina (+50).' },
    { id: 'enchanting_wisdom', name: 'Enchanting Wisdom', vi: 'Wisdom Phù phép', tip: 'Epic/Legendary Guardian Pet (+30), Experimentation Table.' },
    { id: 'alchemy_wisdom', name: 'Alchemy Wisdom', vi: 'Wisdom Giả kim', tip: 'Spider Slayer Lv.8 (+10), Mayor Derpy (+50% tổng).' },
    { id: 'carpentry_wisdom', name: 'Carpentry Wisdom', vi: 'Wisdom Thợ mộc', tip: 'Craft-Flip trên Bazaar trong kỳ Mayor Derpy.' },
    { id: 'runecrafting_wisdom', name: 'Runecrafting Wisdom', vi: 'Wisdom Cổ ngữ', tip: 'Non-Rank giới hạn Lv.3; VIP+ ghép Rune tại Dusk.' },
    { id: 'taming_wisdom', name: 'Taming Wisdom', vi: 'Wisdom Thuần hóa', tip: 'Exp Share + Pet Item +50% [Skill] Exp Boost từ Zog.' },
    { id: 'social_wisdom', name: 'Social Wisdom', vi: 'Wisdom Xã hội', tip: 'Mở đảo đón khách / đứng đảo đông (/visit).' },
    { id: 'hunting_wisdom', name: 'Hunting Wisdom', vi: 'Wisdom Săn bắt', tip: 'Hina’s Chapters trên đảo Galatea & Shards.' },
  ].map((w): SkyBlockStatDef => ({
    id: w.id,
    name: w.name,
    viName: w.vi,
    symbol: '☯',
    category: 'wisdom',
    colorClass: 'text-teal-600 dark:text-teal-300',
    unit: '',
    baseValue: 0,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% lượng Skill XP nhận thêm',
    perPointDetail: `Mỗi +1 ☯ ${w.name} cộng dồn tuyến tính +1% lượng Skill XP nhận được cho kỹ năng tương ứng. Booster Cookie tự động tặng +25 Wisdom cho toàn bộ 12 kỹ năng!`,
    formula: 'XP thực nhận = XP gốc × (1 + Wisdom / 100)',
    concreteExample:
      'Nếu bạn nhận 1,000 XP gốc: ở 25 Wisdom (Booster Cookie) nhận 1,250 XP (+25%). Ở 100 Wisdom nhận gấp đôi 2,000 XP (+100%)!',
    breakpoints: [
      '+25 Wisdom miễn phí cho mọi kỹ năng khi có Booster Cookie.',
      'Mayor Derpy nhân thêm +50% tổng Skill XP (áp dụng sau Wisdom).',
    ],
    howToIncrease: [
      'Ăn Booster Cookie (+25 toàn bộ 12 Wisdom) & uống God Potion.',
      w.tip,
    ],
  })),

  // ===================== 4. MISC (9) =====================
  {
    id: 'speed',
    name: 'Speed',
    viName: 'Tốc độ di chuyển',
    symbol: '✦',
    category: 'misc',
    colorClass: 'text-slate-700 dark:text-zinc-100',
    unit: '',
    baseValue: 100,
    capLabel: '400 (nâng lên 500 với Young Dragon / Black Cat)',
    perPointShort: '+1% tốc chạy (+0.056 block/s khi sprint)',
    perPointDetail:
      'Mỗi +1 ✦ Speed tăng +1% tốc độ di chuyển so với mặc định Minecraft (100%). Tương đương khoảng +0.043 block/s khi đi bộ hoặc +0.056 block/s khi chạy nước rút (sprint).',
    formula: 'Tốc độ sprint = 5.612 × (Speed / 100) blocks/giây',
    concreteExample:
      '100 Speed = 5.6 blocks/s • 200 Speed = 11.2 blocks/s • 400 Speed = 22.4 blocks/s (chạy nhanh gấp 4 lần!).',
    breakpoints: [
      '400 Speed: trần mặc định cho hầu hết mọi người.',
      '500 Speed: trần mở rộng khi mặc Young Dragon Armor, dùng Black Cat Pet hoặc Racing Helmet.',
      'Trên Garden: dùng Rancher’s Boots để khóa chính xác tốc độ tối ưu từng loại cây (vd 400 cho Melon/Pumpkin, 155 cho Cane/Wart).',
    ],
    howToIncrease: [
      'Uống God Potion (nhận +Speed lớn), dùng Rogue Sword / Aspect of the End.',
      'Nâng Wolf Slayer (cộng Speed vĩnh viễn) & Tuning Points (+1.5 Speed mỗi điểm).',
    ],
  },
  {
    id: 'magic_find',
    name: 'Magic Find',
    viName: 'May mắn rơi đồ hiếm',
    symbol: '✯',
    category: 'misc',
    colorClass: 'text-cyan-600 dark:text-cyan-300',
    unit: '',
    baseValue: 0,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% tỷ lệ rơi đồ hiếm (drop gốc < 5%)',
    perPointDetail:
      'Mỗi +1 ✯ Magic Find nhân trực tiếp tỷ lệ rơi của mọi vật phẩm hiếm có xác suất gốc dưới 5% (như Summoning Eye, Warden Heart, Judgement Core, Overflux Capacitor, Dye). Lưu ý: không áp dụng cho rương thưởng Dungeon.',
    formula: 'Tỷ lệ rơi mới = Tỷ lệ gốc × (1 + MagicFind / 100)  (áp dụng drop < 5%)',
    concreteExample:
      'Một món đồ hiếm có tỷ lệ rơi 0.1%: ở 100 Magic Find tăng lên 0.2% (gấp đôi!). Ở 200 Magic Find tăng lên 0.3% (gấp ba!).',
    breakpoints: [
      'Booster Cookie tặng +15 Magic Find miễn phí.',
      'Pet Score thưởng tới +12 Magic Find vĩnh viễn (mốc 10 → 450 Pet Score).',
    ],
    howToIncrease: [
      'Ăn Booster Cookie (+15 MF) & uống God Potion (+MF).',
      'Nâng Pet Score (mua pet rẻ nhiều loại hiếm) để nhận +1 đến +12 MF vĩnh viễn.',
      'Lấy Grandma Wolf Pet miễn phí ở Spider’s Den, Enrichment MF & giáp Sorrow / Daedalus Axe.',
    ],
  },
  {
    id: 'pet_luck',
    name: 'Pet Luck',
    viName: 'May mắn rơi & craft Pet',
    symbol: '♣',
    category: 'misc',
    colorClass: 'text-pink-600 dark:text-pink-400',
    unit: '',
    baseValue: 0,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% tỷ lệ rơi Pet & ra bậc Legendary khi craft',
    perPointDetail:
      'Mỗi +1 ♣ Pet Luck tăng +1% xác suất rơi Pet hiếm từ mob (Scatha, Phoenix, Ender Dragon, Baby Yeti) và tăng mạnh tỷ lệ ra Legendary khi craft Pet bằng Super Enchanted Egg!',
    formula: 'Tỷ lệ rơi Pet = Tỷ lệ gốc × (1 + (MagicFind + PetLuck) / 100)',
    concreteExample:
      'Khi craft Pet bằng Super Enchanted Egg (gốc 20% Legendary): ở 100 Pet Luck tỷ lệ ra Legendary tăng từ 20% lên 40%!',
    breakpoints: ['Taming 60 tự cộng sẵn +60 Pet Luck vĩnh viễn (+1 mỗi cấp!).'],
    howToIncrease: [
      'Nâng Taming Skill (+1 Pet Luck mỗi cấp vĩnh viễn).',
      'Uống God Potion, dùng Black Cat Pet & Superior Dragon Armor khi cần craft Pet.',
    ],
  },
  {
    id: 'tracking',
    name: 'Tracking',
    viName: 'Dò tìm mob hiếm',
    symbol: '❃',
    category: 'misc',
    colorClass: 'text-amber-600 dark:text-amber-300',
    unit: '',
    baseValue: 0,
    capLabel: 'Không giới hạn',
    perPointShort: '+1% xác suất xuất hiện Elusive Mobs',
    perPointDetail:
      'Mỗi +1 ❃ Tracking tăng +1% theo cấp số nhân xác suất xuất hiện các mob hiếm / Elusive (như Scatha, Golden Goblin, các loài Elusive Sea Creature & mục tiêu săn bắt trên Galatea).',
    formula: 'Tỷ lệ spawn mới = Tỷ lệ gốc × (1 + Tracking / 100)',
    concreteExample:
      'Ở 50 Tracking, xác suất xuất hiện các mob Elusive hiếm tăng gấp 1.5 lần.',
    breakpoints: ['Gắn liền với tiến độ Hunting trên đảo Galatea & sự kiện Mythological.'],
    howToIncrease: [
      'Nâng Hunting Skill & hoàn thành Hina’s Chapters trên đảo Galatea.',
      'Dùng Attributes/Shards tăng Tracking trong Fusion Machine.',
    ],
  },
  {
    id: 'cold_resistance',
    name: 'Cold Resistance',
    viName: 'Kháng lạnh (Glacite)',
    symbol: '❄',
    category: 'misc',
    colorClass: 'text-sky-500 dark:text-sky-300',
    unit: '',
    baseValue: 0,
    capLabel: '100+ (triệt tiêu phạt tốc đào)',
    perPointShort: 'Làm chậm đóng băng & giảm phạt Mining Speed',
    perPointDetail:
      'Trong Glacite Tunnels và Mineshafts, nhiệt độ âm (Cold) tích tụ dần và làm giảm mạnh tốc độ đào. Cold Resistance làm chậm tốc độ tăng Cold và triệt tiêu hoàn toàn phạt Mining Speed khi Cold Resistance ≥ Cold hiện tại.',
    formula: 'Phạt Mining Speed = max(0, (Cold - ColdResistance) / 2)%',
    concreteExample:
      'Khi ở mức 60 Cold: nếu 0 Cold Res bạn bị trừ 30% Mining Speed; nếu có 40 Cold Res bạn chỉ bị trừ 10%!',
    breakpoints: ['Mỗi cấp node Warm Heart trong HOTM cộng +0.4 Cold Resistance.'],
    howToIncrease: [
      'Nâng node Warm Heart trong HOTM (lên Lv.50 nhận +20 Cold Resistance).',
      'Uống Campfire / ăn đồ ấm và dùng Reforge/Trang bị chuyên Glacite Tunnels.',
    ],
  },
  {
    id: 'heat_resistance',
    name: 'Heat Resistance',
    viName: 'Kháng nhiệt (Magma Fields)',
    symbol: '♨',
    category: 'misc',
    colorClass: 'text-orange-600 dark:text-orange-400',
    unit: '',
    baseValue: 0,
    capLabel: 'Không giới hạn',
    perPointShort: 'Kéo dài khoảng thời gian mỗi lần tăng Heat',
    perPointDetail:
      'Trong Magma Fields (Crystal Hollows), Heat tăng lên mỗi 1 giây nếu không có kháng nhiệt. Khi đạt 100 Heat bạn sẽ bị trừ máu liên tục. Mỗi điểm Heat Resistance kéo dài chu kỳ tăng Heat.',
    formula: 'Càng cao càng đứng lâu trong Magma Fields mà không bị bỏng',
    concreteExample:
      'Đeo Bal Pet miễn nhiễm hoàn toàn Heat trong Magma Fields mà không cần stack Heat Resistance cao.',
    breakpoints: ['Mỗi cấp node Keep It Cool trong HOTM cộng thêm kháng nhiệt.'],
    howToIncrease: [
      'Dùng Bal Pet (miễn nhiễm Heat hoàn toàn trong Magma Fields).',
      'Nâng node Keep It Cool trong HOTM hoặc mặc Yog/Flamebreaker Armor.',
    ],
  },
  {
    id: 'pressure_resistance',
    name: 'Pressure Resistance',
    viName: 'Kháng áp suất nước sâu',
    symbol: '❍',
    category: 'misc',
    colorClass: 'text-indigo-600 dark:text-indigo-300',
    unit: '',
    baseValue: 0,
    capLabel: '100 (miễn nhiễm áp suất chuẩn)',
    perPointShort: '-1% tốc độ tăng áp suất khi lặn sâu',
    perPointDetail:
      'Mỗi +1 ❍ Pressure Resistance làm giảm đúng 1% tốc độ tích tụ áp suất khi lặn sâu ở đảo Galatea và đẩy lùi độ sâu bắt đầu bị ép.',
    formula: 'Tốc độ tăng áp suất = Tốc độ gốc × (1 - PressureResistance / 100)',
    concreteExample: 'Ở 100 Pressure Resistance, thanh áp suất chuẩn ngừng tăng hoàn toàn.',
    breakpoints: ['Kết hợp với Respiration để lặn lâu khám phá toàn bộ vùng biển sâu Galatea.'],
    howToIncrease: [
      'Mặc đồ lặn Abyssal / Diver’s Armor & dùng Enchant/Attributes kháng áp suất.',
    ],
  },
  {
    id: 'respiration',
    name: 'Respiration',
    viName: 'Thời gian thở dưới nước',
    symbol: '⚶',
    category: 'misc',
    colorClass: 'text-blue-500 dark:text-sky-300',
    unit: '',
    baseValue: 30,
    capLabel: 'Không giới hạn',
    perPointShort: 'Tăng lượng dưỡng khí khi lặn dưới nước',
    perPointDetail:
      'Quyết định thời gian bạn có thể ở dưới nước trước khi bắt đầu mất máu do ngạt thở (đặc biệt hữu ích tại các khu lặn sâu trên đảo Galatea).',
    formula: 'Càng cao càng kéo dài thanh dưỡng khí trước khi bị trừ HP',
    concreteExample: '30 là mức mặc định khi mới vào SkyBlock; tăng lên 60+ giúp lặn lâu gấp đôi.',
    breakpoints: ['Kết hợp cùng Pressure Resistance khi khai thác tài nguyên đáy biển.'],
    howToIncrease: [
      'Mặc Diver’s / Abyssal Armor và dùng Enchant Respiration trên mũ.',
    ],
  },
  {
    id: 'fear',
    name: 'Fear',
    viName: 'Nỗi sợ (Great Spook)',
    symbol: '☠',
    category: 'misc',
    colorClass: 'text-purple-700 dark:text-purple-300',
    unit: '',
    baseValue: 0,
    capLabel: 'Chỉ dùng trong sự kiện',
    perPointShort: 'Tăng hiệu ứng & phần thưởng Great Spook',
    perPointDetail:
      'Chỉ số sự kiện đặc biệt trong lễ hội Halloween (Great Spook). Càng nhiều Fear càng làm mob sợ hãi (bỏ chạy / yếu đi) và tăng phần thưởng đặc biệt khi đánh Primal Fear.',
    formula: 'Càng cao càng dễ săn Primal Fear và nhận vật phẩm sự kiện',
    concreteExample: 'Ngoài mùa sự kiện Great Spook, chỉ số này không ảnh hưởng chiến đấu thường.',
    breakpoints: ['Chỉ cần quan tâm khi NPC Tyashoi Alchemist mở sự kiện Great Spook.'],
    howToIncrease: [
      'Mặc bộ Great Spook Armor, cầm Great Spook Sword & trang bị sự kiện Halloween.',
    ],
  },
];

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function calcTieredHealthSkill(level: number): number {
  const lv = Math.max(0, Math.floor(level));
  let total = 0;
  for (let i = 1; i <= lv; i++) {
    if (i <= 14) total += 2;
    else if (i <= 19) total += 3;
    else if (i <= 25) total += 4;
    else total += 5;
  }
  return total;
}

function calcTieredDualSkill(level: number): number {
  const lv = Math.max(0, Math.floor(level));
  let total = 0;
  for (let i = 1; i <= lv; i++) {
    total += i <= 14 ? 1 : 2;
  }
  return total;
}

const SLAYER_REWARDS: Record<string, Record<string, number[]>> = {
  zombie: {
    health: [2, 2, 3, 3, 4, 4, 5, 5, 6],
    health_regen: [0, 0, 0, 0, 0, 0, 0, 50, 0],
  },
  spider: {
    crit_damage: [1, 1, 1, 1, 2, 2, 3, 0, 3],
    alchemy_wisdom: [0, 0, 0, 0, 0, 0, 0, 10, 0],
  },
  wolf: {
    speed: [1, 0, 1, 0, 0, 0, 0, 1, 0],
    health: [0, 2, 0, 2, 0, 3, 0, 0, 5],
    crit_damage: [0, 0, 0, 0, 1, 0, 2, 0, 0],
  },
  enderman: {
    health: [1, 0, 2, 0, 3, 0, 4, 0, 5],
    intelligence: [0, 2, 0, 2, 0, 3, 0, 4, 0],
  },
  blaze: {
    health: [3, 0, 4, 0, 5, 0, 6, 0, 7],
    strength: [0, 1, 0, 1, 0, 2, 0, 2, 0],
    true_defense: [0, 0, 0, 1, 0, 0, 1, 0, 2],
  },
  vampire: {
    health: [0, 2, 0, 3, 0],
    strength: [0, 0, 1, 0, 1],
  },
};

function sumSlayerStat(levels: Record<string, number>, statId: string): number {
  let total = 0;
  for (const [boss, rewards] of Object.entries(SLAYER_REWARDS)) {
    const arr = rewards[statId];
    if (!arr) continue;
    const lv = Math.min(arr.length, Math.max(0, Math.floor(levels[boss] || 0)));
    for (let i = 0; i < lv; i++) total += arr[i];
  }
  return total;
}

export function computeProfileStats(
  profile: SyncedPlayerProfile | null | undefined
): ComputedProfileStat[] {
  const skillMap: Record<string, number> = {};
  const slayerMap: Record<string, number> = {};
  if (profile) {
    for (const s of profile.skills || []) skillMap[s.key.toLowerCase()] = Math.floor(s.level || 0);
    for (const sl of profile.slayers || []) slayerMap[sl.key.toLowerCase()] = Math.floor(sl.level || 0);
  }

  const hotmNodes = profile?.hotmNodes ?? {};
  const tuning = profile?.tuningSlot;

  const push = (list: StatBreakdownItem[], source: string, amount: number) => {
    const r = round1(amount);
    if (r !== 0) list.push({ source, amount: r });
  };

  return SKYBLOCK_STATS.map((def) => {
    const breakdown: StatBreakdownItem[] = [];
    if (def.baseValue > 0) push(breakdown, 'Cơ bản mặc định', def.baseValue);

    if (profile) {
      switch (def.id) {
        case 'health':
          push(breakdown, `SkyBlock Lv.${profile.skyblockLevel}`, profile.skyblockLevel * 5);
          push(breakdown, `Farming Lv.${skillMap.farming ?? 0}`, calcTieredHealthSkill(skillMap.farming ?? 0));
          push(breakdown, `Fishing Lv.${skillMap.fishing ?? 0}`, calcTieredHealthSkill(skillMap.fishing ?? 0));
          push(breakdown, `Carpentry Lv.${skillMap.carpentry ?? 0}`, skillMap.carpentry ?? 0);
          push(breakdown, `Catacombs Lv.${profile.catacombsLevel}`, profile.catacombsLevel * 2);
          push(breakdown, 'Slayer Rewards', sumSlayerStat(slayerMap, 'health'));
          if (profile.bestiaryMilestone) {
            push(breakdown, `Bestiary Milestone ${profile.bestiaryMilestone}`, profile.bestiaryMilestone * 2);
          }
          if (tuning?.health) push(breakdown, `Tuning Points (${tuning.health})`, tuning.health * 5);
          break;
        case 'defense':
          push(breakdown, `Mining Lv.${skillMap.mining ?? 0}`, calcTieredDualSkill(skillMap.mining ?? 0));
          if (tuning?.defense) push(breakdown, `Tuning Points (${tuning.defense})`, tuning.defense);
          break;
        case 'strength':
          push(breakdown, `SkyBlock Lv.${profile.skyblockLevel}`, Math.floor(profile.skyblockLevel / 5));
          push(breakdown, `Foraging Lv.${skillMap.foraging ?? 0}`, calcTieredDualSkill(skillMap.foraging ?? 0));
          push(breakdown, 'Slayer Rewards', sumSlayerStat(slayerMap, 'strength'));
          if (tuning?.strength) push(breakdown, `Tuning Points (${tuning.strength})`, tuning.strength);
          break;
        case 'intelligence':
          push(breakdown, `Enchanting Lv.${skillMap.enchanting ?? 0}`, calcTieredDualSkill(skillMap.enchanting ?? 0));
          push(breakdown, `Alchemy Lv.${skillMap.alchemy ?? 0}`, calcTieredDualSkill(skillMap.alchemy ?? 0));
          push(breakdown, 'Slayer Rewards', sumSlayerStat(slayerMap, 'intelligence'));
          if (tuning?.intelligence) push(breakdown, `Tuning Points (${tuning.intelligence})`, tuning.intelligence * 2);
          break;
        case 'crit_chance':
          push(breakdown, `Combat Lv.${skillMap.combat ?? 0}`, (skillMap.combat ?? 0) * 0.5);
          if (tuning?.criticalChance) push(breakdown, `Tuning Points (${tuning.criticalChance})`, tuning.criticalChance * 0.2);
          break;
        case 'crit_damage':
          push(breakdown, 'Slayer Rewards', sumSlayerStat(slayerMap, 'crit_damage'));
          if (tuning?.criticalDamage) push(breakdown, `Tuning Points (${tuning.criticalDamage})`, tuning.criticalDamage);
          break;
        case 'attack_speed':
          if (tuning?.attackSpeed) push(breakdown, `Tuning Points (${tuning.attackSpeed})`, tuning.attackSpeed * 0.3);
          break;
        case 'ability_damage':
          push(breakdown, `Enchanting Lv.${skillMap.enchanting ?? 0}`, (skillMap.enchanting ?? 0) * 0.5);
          break;
        case 'true_defense':
          push(breakdown, 'Slayer Rewards', sumSlayerStat(slayerMap, 'true_defense'));
          break;
        case 'health_regen':
          push(breakdown, 'Zombie Slayer Lv.8+', sumSlayerStat(slayerMap, 'health_regen'));
          break;
        case 'speed':
          push(breakdown, 'Wolf Slayer Rewards', sumSlayerStat(slayerMap, 'speed'));
          if (tuning?.speed) push(breakdown, `Tuning Points (${tuning.speed})`, tuning.speed * 1.5);
          break;
        case 'magic_find':
          if (profile.petScoreMagicFind) push(breakdown, `Pet Score (${profile.petScore ?? 0})`, profile.petScoreMagicFind);
          if (profile.cookieBuffActive) push(breakdown, 'Booster Cookie Buff', 15);
          break;
        case 'pet_luck':
          push(breakdown, `Taming Lv.${skillMap.taming ?? 0}`, skillMap.taming ?? 0);
          break;
        case 'mining_fortune':
          push(breakdown, `Mining Lv.${skillMap.mining ?? 0}`, (skillMap.mining ?? 0) * 4);
          if (hotmNodes.MINING_FORTUNE) push(breakdown, `HOTM Mining Fortune (${hotmNodes.MINING_FORTUNE})`, hotmNodes.MINING_FORTUNE * 5);
          if (hotmNodes.MINING_FORTUNE_2) push(breakdown, `HOTM Mining Fortune II (${hotmNodes.MINING_FORTUNE_2})`, hotmNodes.MINING_FORTUNE_2 * 5);
          break;
        case 'mining_speed':
          if (hotmNodes.MINING_SPEED) push(breakdown, `HOTM Mining Speed (${hotmNodes.MINING_SPEED})`, hotmNodes.MINING_SPEED * 20);
          if (hotmNodes.MINING_SPEED_2) push(breakdown, `HOTM Mining Speed II (${hotmNodes.MINING_SPEED_2})`, hotmNodes.MINING_SPEED_2 * 40);
          break;
        case 'farming_fortune':
          push(breakdown, `Farming Lv.${skillMap.farming ?? 0}`, (skillMap.farming ?? 0) * 4);
          if (profile.gardenPlotsUnlocked) push(breakdown, `Garden Plots (${profile.gardenPlotsUnlocked})`, profile.gardenPlotsUnlocked * 3);
          break;
        case 'foraging_fortune':
          push(breakdown, `Foraging Lv.${skillMap.foraging ?? 0}`, (skillMap.foraging ?? 0) * 4);
          break;
        case 'cold_resistance':
          if (hotmNodes.WARM_HEART) push(breakdown, `HOTM Warm Heart (${hotmNodes.WARM_HEART})`, hotmNodes.WARM_HEART * 0.4);
          break;
        case 'heat_resistance':
          if (hotmNodes.KEEP_IT_COOL) push(breakdown, `HOTM Keep It Cool (${hotmNodes.KEEP_IT_COOL})`, hotmNodes.KEEP_IT_COOL * 0.4);
          break;
        default:
          if (def.category === 'wisdom') {
            if (profile.cookieBuffActive) push(breakdown, 'Booster Cookie Buff', 25);
            if (def.id === 'alchemy_wisdom') {
              push(breakdown, 'Spider Slayer Lv.8+', sumSlayerStat(slayerMap, 'alchemy_wisdom'));
            }
          }
          break;
      }
    }

    const value = round1(breakdown.reduce((sum, item) => sum + item.amount, 0));
    return {
      def,
      value,
      baseOnly: breakdown.length === 0 || (breakdown.length === 1 && breakdown[0].source === 'Cơ bản mặc định'),
      breakdown,
    };
  });
}

export function computeDerivedCombatMetrics(
  stats: ComputedProfileStat[]
): DerivedCombatMetrics {
  const byId = new Map(stats.map((s) => [s.def.id, s.value]));
  const hp = byId.get('health') ?? 100;
  const def = byId.get('defense') ?? 0;
  const trueDef = byId.get('true_defense') ?? 0;
  const str = byId.get('strength') ?? 0;
  const cd = byId.get('crit_damage') ?? 50;
  const int = byId.get('intelligence') ?? 0;

  const wisdomStats = stats.filter((s) => s.def.category === 'wisdom');
  const avgWisdom =
    wisdomStats.length > 0
      ? round1(wisdomStats.reduce((sum, s) => sum + s.value, 0) / wisdomStats.length)
      : 0;

  const maxMana = Math.round(100 + int);
  return {
    ehp: Math.round(hp * (1 + def / 100)),
    physicalReductionPct: round1((def / (def + 100)) * 100),
    trueReductionPct: round1((trueDef / (trueDef + 100)) * 100),
    maxMana,
    manaRegenPerSec: round1(maxMana * 0.02),
    strCdMultiplier: Math.round((1 + str / 100) * (1 + cd / 100) * 100) / 100,
    strToCdRatio: cd > 0 ? Math.round((str / cd) * 100) / 100 : null,
    avgWisdom,
  };
}

export function formatStatValue(val: number, unit: SkyBlockStatDef['unit']): string {
  const formatted = Number.isInteger(val)
    ? val.toLocaleString('en-US')
    : val.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return `${formatted}${unit}`;
}
