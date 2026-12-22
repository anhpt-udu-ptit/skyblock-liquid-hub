import type { ElectionData, BazaarProduct } from './hypixelApi.ts';
import type { SyncedPlayerProfile } from './playerApi.ts';
import type { NavTarget } from './navigation.ts';
import { SKILL_GUIDES } from '../data/skillsAndStats.ts';
import { COLLECTION_SPEED_GUIDES, CORE_UPGRADE_GUIDES } from '../data/fastUpgradeGuides.ts';
import { SKYBLOCK_STATS } from '../data/skyblockStats.ts';
import { COOKIE_BUFF_PERKS, MAX_BITS_STRATEGIES } from '../data/cookieAndBitsGuide.ts';
import { MONEY_MAKING_METHODS } from '../data/moneyMakingMethods.ts';
import { evaluateMoneyMethods, type MoneyPlayerSnapshot } from './moneyMakingEngine.ts';
import { computePlayerVelocity, type AdvisorLearningState } from './aiSelfLearning.ts';

export type UpgradeFocusGoal = 'balanced' | 'combat_dungeon' | 'money' | 'skyblock_xp';

export interface AdvisorPlayerState {
  skyblockLevel: number;
  coins: number;
  magicalPower: number;
  catacombsLevel: number;
  hotmLevel: number;
  mithrilPowder: number;
  gemstonePowder: number;
  gardenLevel: number;
  fairySouls: number;
  uniqueMinions: number;
  cookieActive: boolean;
  skills: Record<string, number>;
  slayers: Record<string, number>;
  focusGoal: UpgradeFocusGoal;
}

export interface PillarHealth {
  id: 'skills' | 'mp' | 'collections_minions' | 'combat_slayer_cata' | 'mining_garden' | 'foundations_xp';
  label: string;
  score: number;
  status: 'Tốt' | 'Cần cải thiện' | 'Nút cổ chai';
  summary: string;
}

export interface AiUpgradeRecommendation {
  id: string;
  pillar: PillarHealth['id'];
  priority: 'S' | 'A' | 'B';
  roiScore: number;
  title: string;
  currentLabel: string;
  targetLabel: string;
  whyNow: string;
  estCost: string;
  estTime: string;
  expectedGain: string;
  fastestSteps: string[];
  mayorSynergy: string | null;
  quickJumpTab?: NavTarget;
  confidencePct: number;
  learnedBoost: number;
  completedByUser?: boolean;
  dismissedByUser?: boolean;
  personalizedEta?: string | null;
}

export interface AutoActionStep {
  stepNumber: 1 | 2 | 3;
  phaseLabel: string;
  title: string;
  detail: string;
  estTime: string;
  targetTab: NavTarget;
  actionLabel: string;
}

export interface AiUpgradeAnalysis {
  overallScore: number;
  pillars: PillarHealth[];
  recommendations: AiUpgradeRecommendation[];
  quickWins: string[];
  bottlenecks: string[];
  activeMayor: string | null;
  autoActionPlan: AutoActionStep[];
  brainSummary: {
    generation: number;
    completedCount: number;
    dominantPillarLabel: string;
    coinsPerHourVelocity: number | null;
  };
}

export interface AdvisorQaMatch {
  id: string;
  sourceType: 'Đề xuất AI' | 'Skill Guide' | 'Collection' | 'Hệ thống cốt lõi' | 'Chỉ số /stats' | 'Cookie & Bits' | 'Kiếm Tiền Theo Hồ Sơ';
  title: string;
  subtitle: string;
  steps: string[];
  quickJumpTab?: NavTarget;
  wikiTitle?: string;
}

export const STAGE_PRESETS: Array<{
  id: string;
  label: string;
  state: Omit<AdvisorPlayerState, 'focusGoal'>;
}> = [
  {
    id: 'beginner',
    label: 'Mới bắt đầu (Lv.15)',
    state: {
      skyblockLevel: 15,
      coins: 500_000,
      magicalPower: 45,
      catacombsLevel: 0,
      hotmLevel: 1,
      mithrilPowder: 0,
      gemstonePowder: 0,
      gardenLevel: 1,
      fairySouls: 25,
      uniqueMinions: 8,
      cookieActive: false,
      skills: { combat: 10, mining: 8, farming: 6, foraging: 5, fishing: 4, enchanting: 6, alchemy: 2, taming: 8, carpentry: 2 },
      slayers: { zombie: 1, spider: 0, wolf: 0, enderman: 0, blaze: 0, vampire: 0 },
    },
  },
  {
    id: 'early_mid',
    label: 'Early-Mid (Lv.65)',
    state: {
      skyblockLevel: 65,
      coins: 12_000_000,
      magicalPower: 190,
      catacombsLevel: 12,
      hotmLevel: 4,
      mithrilPowder: 120_000,
      gemstonePowder: 50_000,
      gardenLevel: 6,
      fairySouls: 110,
      uniqueMinions: 16,
      cookieActive: false,
      skills: { combat: 22, mining: 24, farming: 18, foraging: 12, fishing: 10, enchanting: 26, alchemy: 14, taming: 22, carpentry: 15 },
      slayers: { zombie: 4, spider: 3, wolf: 3, enderman: 0, blaze: 0, vampire: 0 },
    },
  },
  {
    id: 'mid',
    label: 'Mid Game (Lv.130)',
    state: {
      skyblockLevel: 130,
      coins: 85_000_000,
      magicalPower: 410,
      catacombsLevel: 24,
      hotmLevel: 6,
      mithrilPowder: 850_000,
      gemstonePowder: 650_000,
      gardenLevel: 9,
      fairySouls: 185,
      uniqueMinions: 21,
      cookieActive: true,
      skills: { combat: 36, mining: 38, farming: 31, foraging: 19, fishing: 19, enchanting: 48, alchemy: 24, taming: 38, carpentry: 28 },
      slayers: { zombie: 7, spider: 6, wolf: 6, enderman: 3, blaze: 0, vampire: 0 },
    },
  },
  {
    id: 'late',
    label: 'Late Game (Lv.210)',
    state: {
      skyblockLevel: 210,
      coins: 450_000_000,
      magicalPower: 760,
      catacombsLevel: 33,
      hotmLevel: 8,
      mithrilPowder: 4_200_000,
      gemstonePowder: 4_800_000,
      gardenLevel: 12,
      fairySouls: 240,
      uniqueMinions: 26,
      cookieActive: true,
      skills: { combat: 50, mining: 54, farming: 46, foraging: 29, fishing: 31, enchanting: 60, alchemy: 40, taming: 52, carpentry: 42 },
      slayers: { zombie: 8, spider: 7, wolf: 7, enderman: 6, blaze: 2, vampire: 3 },
    },
  },
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function fmtCompactCoins(v: number): string {
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(2)}B`;
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)}k`;
  return Math.round(v).toLocaleString('en-US');
}

export function advisorStateFromProfile(
  profile: SyncedPlayerProfile | null,
  focusGoal: UpgradeFocusGoal = 'balanced'
): AdvisorPlayerState {
  if (!profile) {
    return {
      ...STAGE_PRESETS[1].state,
      focusGoal,
    };
  }
  const skills: Record<string, number> = {};
  for (const s of profile.skills) {
    skills[s.key.toLowerCase()] = s.level;
  }
  const slayers: Record<string, number> = {};
  for (const sl of profile.slayers) {
    slayers[sl.key.toLowerCase()] = sl.level;
  }
  return {
    skyblockLevel: profile.skyblockLevel,
    coins: Math.max(0, Math.round(profile.purse + profile.bankBalance)),
    magicalPower: profile.magicalPower,
    catacombsLevel: profile.catacombsLevel,
    hotmLevel: profile.hotmLevel,
    mithrilPowder: profile.mithrilPowder,
    gemstonePowder: profile.gemstonePowder,
    gardenLevel: profile.gardenLevel,
    fairySouls: profile.fairySoulsCollected,
    uniqueMinions: profile.uniqueMinionsCount,
    cookieActive: profile.cookieBuffActive,
    skills,
    slayers,
    focusGoal,
  };
}

function goalBoost(pillar: PillarHealth['id'], goal: UpgradeFocusGoal): number {
  if (goal === 'combat_dungeon') {
    if (pillar === 'combat_slayer_cata') return 14;
    if (pillar === 'mp') return 12;
    return 0;
  }
  if (goal === 'money') {
    if (pillar === 'mining_garden') return 14;
    if (pillar === 'collections_minions') return 10;
    return 0;
  }
  if (goal === 'skyblock_xp') {
    if (pillar === 'foundations_xp') return 14;
    if (pillar === 'skills') return 10;
    return 0;
  }
  return 0;
}

export function analyzePlayerUpgrades(
  state: AdvisorPlayerState,
  election?: ElectionData | null,
  bazaar?: Record<string, BazaarProduct>,
  extra?: { learning?: AdvisorLearningState; profile?: SyncedPlayerProfile | null }
): AiUpgradeAnalysis {
  const mayor = election?.mayorName ?? null;
  const sk = (k: string) => state.skills[k] ?? 0;
  const sl = (k: string) => state.slayers[k] ?? 0;

  const cookiePrice = bazaar?.['BOOSTER_COOKIE']?.buyPrice ?? 0;
  const enchCanePrice = bazaar?.['ENCHANTED_SUGAR_CANE']?.buyPrice ?? 0;
  const hotPotatoPrice = bazaar?.['HOT_POTATO_BOOK']?.buyPrice ?? 0;
  const recombPrice = bazaar?.['RECOMBOBULATOR_3000']?.buyPrice ?? 0;
  const learning = extra?.learning;
  const syncedProf = extra?.profile ?? null;
  const velocity = computePlayerVelocity(learning, syncedProf?.uuid);

  // Target Magical Power relative to progression
  const targetMp =
    state.skyblockLevel >= 200
      ? 900
      : state.skyblockLevel >= 120
      ? 600
      : state.skyblockLevel >= 60
      ? 350
      : 180;

  // Pillar scores (0..100)
  const coreSkillAvg = (sk('combat') + sk('mining') + sk('farming') + sk('enchanting') + sk('taming')) / 5;
  const skillsScore = clamp(Math.round((coreSkillAvg / 55) * 100), 0, 100);
  const mpScore = clamp(Math.round((state.magicalPower / targetMp) * 100), 0, 100);
  const collMinionScore = clamp(Math.round((state.uniqueMinions / 25) * 100), 0, 100);
  const combatSlayerScore = clamp(
    Math.round(
      (Math.min(35, state.catacombsLevel) / 35) * 45 +
        (Math.min(45, sk('combat')) / 45) * 30 +
        (Math.min(25, sl('zombie') + sl('spider') + sl('wolf') + sl('enderman')) / 25) * 25
    ),
    0,
    100
  );
  const miningGardenScore = clamp(
    Math.round(
      (Math.min(7, state.hotmLevel) / 7) * 35 +
        (Math.min(4_000_000, state.mithrilPowder) / 4_000_000) * 20 +
        (Math.min(4_000_000, state.gemstonePowder) / 4_000_000) * 20 +
        (Math.min(10, state.gardenLevel) / 10) * 25
    ),
    0,
    100
  );
  const foundationsScore = clamp(
    Math.round((Math.min(230, state.fairySouls) / 230) * 65 + (state.cookieActive ? 25 : 0) + (Math.min(200, state.skyblockLevel) / 200) * 10),
    0,
    100
  );

  const mkStatus = (score: number): PillarHealth['status'] =>
    score >= 75 ? 'Tốt' : score >= 45 ? 'Cần cải thiện' : 'Nút cổ chai';

  const pillars: PillarHealth[] = [
    {
      id: 'mp',
      label: 'Magical Power',
      score: mpScore,
      status: mkStatus(mpScore),
      summary: `${state.magicalPower} / ${targetMp} MP khuyến nghị`,
    },
    {
      id: 'skills',
      label: 'Kỹ Năng & Wisdom',
      score: skillsScore,
      status: mkStatus(skillsScore),
      summary: `TB 5 skill chính: Lv.${coreSkillAvg.toFixed(1)}`,
    },
    {
      id: 'collections_minions',
      label: 'Collections & Minions',
      score: collMinionScore,
      status: mkStatus(collMinionScore),
      summary: `${state.uniqueMinions} Minion Slots / mốc 25`,
    },
    {
      id: 'combat_slayer_cata',
      label: 'Combat, Slayer & Dungeon',
      score: combatSlayerScore,
      status: mkStatus(combatSlayerScore),
      summary: `Combat ${sk('combat')} • Cata ${state.catacombsLevel} • Eman ${sl('enderman')}`,
    },
    {
      id: 'mining_garden',
      label: 'Mining HOTM & Garden',
      score: miningGardenScore,
      status: mkStatus(miningGardenScore),
      summary: `HOTM ${state.hotmLevel} • Garden ${state.gardenLevel}`,
    },
    {
      id: 'foundations_xp',
      label: 'SkyBlock XP & Nền Tảng',
      score: foundationsScore,
      status: mkStatus(foundationsScore),
      summary: `${state.fairySouls} Fairy Souls • Cookie: ${state.cookieActive ? 'Bật' : 'Tắt'}`,
    },
  ];

  const overallScore = Math.round(pillars.reduce((s, p) => s + p.score, 0) / pillars.length);

  const recs: Array<Omit<AiUpgradeRecommendation, 'confidencePct' | 'learnedBoost'>> = [];

  // 1. Booster Cookie & Dailies
  if (!state.cookieActive) {
    const costLabel = cookiePrice > 0 ? `~${fmtCompactCoins(cookiePrice)} coins / 4 ngày (hoặc 2 cái miễn phí từ Elizabeth)` : 'Miễn phí 2 cái đầu tại Elizabeth / mua BZ';
    recs.push({
      id: 'booster-cookie',
      pillar: 'foundations_xp',
      priority: 'S',
      roiScore: 86 + goalBoost('foundations_xp', state.focusGoal),
      title: 'Bật Booster Cookie + God Potion (+25 Wisdom mọi Skill)',
      currentLabel: 'Chưa có buff Cookie',
      targetLabel: 'Duy trì Cookie + God Pot 24/7',
      whyNow: 'Tăng +25 Skill Wisdom, giữ nguyên tiền khi chết, mở /bz & /ah mọi lúc và sinh lời lại bằng Bits!',
      estCost: costLabel,
      estTime: '2 phút',
      expectedGain: '+25 Wisdom • +15 Magic Find • Hoàn vốn ~70–100% qua Bits',
      fastestSteps: [
        'Nhận Booster Cookie miễn phí từ Elizabeth (Hub 2, 72, -104) và Brigette (-5, 72, -110) nếu chưa nhận.',
        'Đổi Bits lấy God Potion / Kismet Feather theo máy tính Cookie ROI để thu hồi vốn.',
      ],
      mayorSynergy: mayor === 'Derpy' ? 'Derpy đang làm Mayor — bật Cookie ngay để cộng dồn +50% XP!' : null,
      quickJumpTab: 'tools',
    });
  }

  // 2. Enchanting daily Experimentation Table
  if (sk('enchanting') < 60) {
    const gap = 60 - sk('enchanting');
    recs.push({
      id: 'enchanting-60',
      pillar: 'skills',
      priority: sk('enchanting') < 45 ? 'S' : 'A',
      roiScore: clamp(78 + Math.round(gap * 0.35) + goalBoost('skills', state.focusGoal), 55, 99),
      title: 'Lên Enchanting 60 qua Experimentation Table mỗi ngày',
      currentLabel: `Enchanting Lv.${sk('enchanting')}`,
      targetLabel: 'Enchanting Lv.60',
      whyNow: 'Chỉ mất 2 phút/ngày nhưng là cách dễ nhất tăng Ability Damage, Intelligence, Taming XP và rớt sách T6/T7 bán kiếm lời.',
      estCost: 'Gần như miễn phí (chỉ cần EXP Bottles + Guardian Pet)',
      estTime: '2 phút/ngày',
      expectedGain: `+${gap * 2} Intelligence • +${(gap * 0.5).toFixed(1)}% Ability Damage`,
      fastestSteps: [
        'Đeo Epic/Legendary Guardian Pet (+30% Enchanting Wisdom) trước khi mở Experimentation Table.',
        'Chơi Chronomatron & Ultrasequencer lấy lượt lật rồi lật Superpairs; dùng Bits reset thêm 2 lượt nếu muốn max siêu tốc.',
      ],
      mayorSynergy: mayor === 'Derpy' ? 'Derpy +50% XP: reset full 3 lượt mỗi ngày!' : null,
      quickJumpTab: 'events',
    });
  }

  // 3. Magical Power bottleneck
  if (state.magicalPower < targetMp) {
    const gap = targetMp - state.magicalPower;
    recs.push({
      id: 'mp-upgrade',
      pillar: 'mp',
      priority: state.magicalPower < targetMp * 0.72 ? 'S' : 'A',
      roiScore: clamp(80 + Math.round((gap / targetMp) * 28) + goalBoost('mp', state.focusGoal), 60, 100),
      title: `Đẩy Magical Power lên ${targetMp}+ (mở rộng Redstone Collection)`,
      currentLabel: `${state.magicalPower} MP`,
      targetLabel: `${targetMp} MP (+${gap} MP)`,
      whyNow: 'Sức mạnh sát thương & Attack Speed phụ thuộc trực tiếp vào Magical Power — nâng MP cho lợi ích lớn hơn đổi vũ khí đắt tiền.',
      estCost: gap > 250 ? '15M–60M (rẻ nhất trước)' : '5M–25M',
      estTime: '20–45 phút đi gom',
      expectedGain: '+20–45% DPS & mở thêm Tuning Points',
      fastestSteps: [
        'Kiểm tra Redstone Collection & đặt Redstone Minion nếu túi Accessory Bag sắp đầy.',
        'Lấy hết Talisman miễn phí (Village/Mine Affinity, Intimidation, Campfire Badge, Melody’s Hair, Pig’s Foot).',
        'Mua Talisman mới theo tỷ lệ Coins/MP thấp nhất, tránh trùng dòng. Chọn Power Stone Silky / Itchy / Sighted tại Maxwell.',
      ],
      mayorSynergy: null,
      quickJumpTab: 'tools',
    });
  }

  // 4. Minion Slots & Redstone Collection
  if (state.uniqueMinions < 22) {
    recs.push({
      id: 'minion-slots-redstone',
      pillar: 'collections_minions',
      priority: state.uniqueMinions < 18 ? 'S' : 'A',
      roiScore: clamp(74 + (22 - state.uniqueMinions) * 2 + goalBoost('collections_minions', state.focusGoal), 55, 97),
      title: 'Mở nhanh Minion Slots lên 22+ & Max Redstone Collection',
      currentLabel: `${state.uniqueMinions} Slots`,
      targetLabel: '22+ Minion Slots',
      whyNow: 'Tăng thu nhập thụ động offline mỗi ngày và mở khóa tối đa Accessory Bag từ Redstone Collection.',
      estCost: '3M–10M (nguyên liệu Bazaar T1→T4)',
      estTime: '15–30 phút craft',
      expectedGain: `+${22 - state.uniqueMinions} slot sản xuất thụ động vĩnh viễn`,
      fastestSteps: [
        'Vào Elizabeth (2, 72, -104) nâng cấp miễn phí "Minion Slots" (tối đa +5 slot).',
        'Mua nguyên liệu từ Bazaar craft lần lượt các Minion rẻ (Farming, Mining, Wood) từ Tier 1 → Tier 4.',
        'Gắn Super Compactor 3000 + Enchanted Lava Bucket + Diamond Spreading cho toàn bộ dàn.',
      ],
      mayorSynergy: mayor === 'Derpy' ? 'Derpy đang bật (+100% sản lượng Minion)! Thu hoạch thường xuyên!' : null,
      quickJumpTab: 'events',
    });
  }

  // 5. Fairy Souls
  if (state.fairySouls < 200) {
    recs.push({
      id: 'fairy-souls-xp',
      pillar: 'foundations_xp',
      priority: state.fairySouls < 120 ? 'S' : 'A',
      roiScore: clamp(72 + Math.round(((200 - state.fairySouls) / 200) * 25) + goalBoost('foundations_xp', state.focusGoal), 50, 96),
      title: 'Thu thập Fairy Souls lên 200+ (SkyBlock XP & Backpack miễn phí)',
      currentLabel: `${state.fairySouls} Fairy Souls`,
      targetLabel: '200+ / 293 Souls',
      whyNow: 'Mỗi 5 Fairy Souls đổi tại Tia (Hub Wilderness) cho SkyBlock XP (+5 Health/cấp) và mở thêm ô Backpack miễn phí.',
      estCost: '0 coins (Miễn phí 100%)',
      estTime: '30–60 phút theo bản đồ',
      expectedGain: `+${Math.round((200 - state.fairySouls) / 5) * 10} SB XP + slot Backpack`,
      fastestSteps: [
        'Mở tab Bản Đồ & Fairy Souls trong web để lọc từng đảo (Hub, Spider’s Den, The End, Dwarven Mines...).',
        'Cầm AOTE + Grappling Hook đi theo cụm tọa độ rồi quay lại NPC Tia ở Hub đổi thưởng.',
      ],
      mayorSynergy: null,
      quickJumpTab: 'map',
    });
  }

  // 6. Combat 24 / Catacombs 24
  if (sk('combat') < 24 || state.catacombsLevel < 24) {
    const needCombat = sk('combat') < 24;
    recs.push({
      id: 'combat-cata-24',
      pillar: 'combat_slayer_cata',
      priority: needCombat ? 'S' : 'A',
      roiScore: clamp(76 + (needCombat ? 12 : 4) + goalBoost('combat_slayer_cata', state.focusGoal), 55, 99),
      title: needCombat
        ? 'Lên Combat 24 (mở Crimson Isle) & đẩy Catacombs'
        : 'Đẩy Catacombs lên 24 (mở khóa F7 & Wither Armor)',
      currentLabel: `Combat ${sk('combat')} • Cata ${state.catacombsLevel}`,
      targetLabel: needCombat ? 'Combat 24 • Cata 14+' : 'Catacombs 24 (F7)',
      whyNow: needCombat
        ? 'Combat 24 mở khóa Crimson Isle, Kuudra và vô số trang bị giữa/cuối game.'
        : 'Catacombs 24 mở khóa F7 — chìa khóa để mặc Necron’s Armor, Storm’s Armor và dùng Hyperion.',
      estCost: '10M–30M (Shadow Assassin / Dragon Armor)',
      estTime: '2–5 giờ',
      expectedGain: needCombat ? 'Mở Crimson Isle + tăng 20% sát thương mob' : 'Mở F7 + Wither Armor Endgame',
      fastestSteps: needCombat
        ? [
            'Đánh Enderman / Bruiser ở The End kết hợp Bestiary Milestones để nhận hàng triệu Combat XP miễn phí.',
            'Đeo Wolf Pet (+30% Combat Wisdom) và Enchant Champion lên vũ khí chính.',
          ]
        : [
            'Chạy F5/F6 (hoặc F6 Rose Run) với Shadow Assassin Armor + Livid Dagger / Bouquet of Lies.',
            'Canh Mayor Paul (+10 điểm Dungeon) để đi S+ dễ dàng hơn.',
          ],
      mayorSynergy: mayor === 'Paul' ? 'Paul đang làm Mayor — chạy Dungeon ngay để lên Cata siêu nhanh!' : null,
      quickJumpTab: 'roadmap',
    });
  }

  // 7. HOTM & Powder Mining
  if (state.hotmLevel < 7 || state.gemstonePowder < 3_000_000 || state.mithrilPowder < 2_000_000) {
    const needHotm = state.hotmLevel < 7;
    recs.push({
      id: 'hotm-powder-path',
      pillar: 'mining_garden',
      priority: state.hotmLevel < 7 ? 'A' : 'A',
      roiScore: clamp((needHotm ? 72 : 76) + goalBoost('mining_garden', state.focusGoal), 55, 98),
      title: needHotm
        ? 'Đẩy Heart of the Mountain lên HOTM 7 bằng Daily Commissions'
        : 'Cày Powder lên 4M Mithril / 4M Gemstone (bắt buộc để Mining giàu)',
      currentLabel: `HOTM ${state.hotmLevel} • ${(state.mithrilPowder / 1e6).toFixed(1)}M / ${(state.gemstonePowder / 1e6).toFixed(1)}M`,
      targetLabel: needHotm ? 'HOTM 7' : '4M Mithril • 4M Gemstone Powder',
      whyNow: needHotm
        ? 'HOTM 7 mở perk Powder Buff & Great Explorer — nền tảng kiếm 25M–50M+/h từ Mining.'
        : 'Powder thấp khiến Mining chậm hơn 2–3× dù bạn cầm Divan Armor.',
      estCost: 'Jungle Pickaxe (~2M) + Mineral Armor (~3M)',
      estTime: needHotm ? '3–5 ngày Daily Comm / 4–6h Nucleus' : '5–10 giờ mở rương Jungle',
      expectedGain: 'Mở nguồn tiền 25M–50M+/h ổn định nhất game',
      fastestSteps: needHotm
        ? [
            'Làm đủ 4 Daily Commissions mỗi ngày ở Dwarven Mines / Crystal Hollows (Silverfish Pet).',
            'Kết hợp chạy Crystal Nucleus Runs để kéo HOTM XP nhanh gấp 3.',
          ]
        : [
            'Nâng max Great Explorer (Lv.20) + Mole + Powder Buff trong cây HOTM.',
            'Cầm Jungle Pickaxe đào hard stone trong Jungle (Crystal Hollows) để mở rương & bán kèm Sludge Juice.',
          ],
      mayorSynergy: mayor === 'Cole' ? 'Cole (Mining Fiesta) đang chạy — ưu tiên Mining ngay!' : null,
      quickJumpTab: 'events',
    });
  }

  // 8. Garden & Farming
  if (state.gardenLevel < 10 || sk('farming') < 35) {
    recs.push({
      id: 'garden-farming-fast',
      pillar: 'mining_garden',
      priority: 'A',
      roiScore: clamp(66 + goalBoost('mining_garden', state.focusGoal), 48, 92),
      title: 'Phát triển The Garden & lên Farming 40 (Fermento Armor)',
      currentLabel: `Garden Lv.${state.gardenLevel} • Farming Lv.${sk('farming')}`,
      targetLabel: 'Garden 10+ • Farming 40',
      whyNow: 'Farming là nguồn tiền ổn định, an toàn, ít tập trung và dễ nâng cấp theo từng bậc giáp Melon → Cropie → Squash → Fermento.',
      estCost: '2M–15M (dụng cụ SkyMart + Melon Armor)',
      estTime: '2–6 giờ trên Superfarm',
      expectedGain: '10M–18M+/h + nhiều HP & Farming Fortune vĩnh viễn',
      fastestSteps: [
        'Farm Mushroom bằng Fungi Cutter + Rabbit Pet để kéo nhanh Farming Lv.40.',
        'Phục vụ mọi Visitor giá rẻ để gom Copper mua nâng cấp ở SkyMart (0, 72, 0).',
      ],
      mayorSynergy: mayor === 'Finnegan' ? 'Finnegan đang tại vị — cực kỳ lợi cho Contest & Visitors!' : null,
      quickJumpTab: 'events',
    });
  }

  // 9. Slayers milestones (Eman 5 for Juju, Sven 6 for Mana Flux)
  if (sl('wolf') < 6 || sl('enderman') < 5) {
    const needSven = sl('wolf') < 6;
    recs.push({
      id: 'slayer-milestones',
      pillar: 'combat_slayer_cata',
      priority: mayor === 'Aatrox' ? 'S' : 'B',
      roiScore: clamp((mayor === 'Aatrox' ? 84 : 62) + goalBoost('combat_slayer_cata', state.focusGoal), 45, 96),
      title: needSven
        ? 'Cày Sven 6 (mở Mana Flux Power Orb & Auto-Slayer)'
        : 'Đẩy Voidgloom Eman 5 (mở khóa Juju Shortbow)',
      currentLabel: `Rev ${sl('zombie')} • Tara ${sl('spider')} • Sven ${sl('wolf')} • Eman ${sl('enderman')}`,
      targetLabel: needSven ? 'Rev 6 • Tara 6 • Sven 6' : 'Eman 5 (Juju Shortbow)',
      whyNow: needSven
        ? 'Đủ Lv 6 cả 3 boss đầu sẽ mở Auto-Slayer và Mana Flux Power Orb giúp sống sót tốt hơn hẳn.'
        : 'Juju Shortbow là cung meta dọn phòng Dungeon F5–F7 rẻ và mạnh nhất.',
      estCost: mayor === 'Aatrox' ? 'Giảm 50% phí gọi boss!' : 'Chờ kỳ Aatrox để tiết kiệm',
      estTime: '2–4 giờ',
      expectedGain: needSven ? 'Auto-Slayer + Mana Flux Power Orb' : 'Mở khóa Juju Shortbow',
      fastestSteps: [
        'Dùng Wolf Pet (+30% Combat Wisdom) khi farm mob gọi boss, Autopet đổi pet đánh boss.',
        needSven
          ? 'Farm Sven dưới hồ nước Howling Cave (The Park) để hạn chế bị boss đẩy.'
          : 'Mặc Final Destination Armor + Voidedge Katana + Wand of Atonement để solo T2–T3.',
      ],
      mayorSynergy: mayor === 'Aatrox' ? 'Aatrox đang làm Mayor — thời điểm vàng cày Slayer!' : null,
      quickJumpTab: 'quests',
    });
  }

  // 10. Alchemy 50 (Skyrockets to Priority S under Derpy!)
  if (sk('alchemy') < 50) {
    const caneNote = enchCanePrice > 0 ? `Enchanted Sugar Cane hiện tại ~${fmtCompactCoins(enchCanePrice)}/cái` : 'Canh giá Enchanted Sugar Cane rẻ trên BZ';
    recs.push({
      id: 'alchemy-50',
      pillar: 'skills',
      priority: mayor === 'Derpy' ? 'S' : 'B',
      roiScore: clamp((mayor === 'Derpy' ? 91 : 52) + goalBoost('skills', state.focusGoal), 40, 98),
      title: 'Lên Alchemy 50 nhanh trong 20 phút (cày kèm Pet bán lại)',
      currentLabel: `Alchemy Lv.${sk('alchemy')}`,
      targetLabel: 'Alchemy Lv.50',
      whyNow:
        mayor === 'Derpy'
          ? 'DERPY ĐANG BẬT +50% XP — đây là thời điểm duy nhất nên bung tiền lên Alchemy 50!'
          : 'Pha Speed Potion bằng Enchanted Sugar Cane vừa lên Alchemy 50 vừa kéo 3 Sheep Pet lên Lv.100 bán lại gỡ vốn.',
      estCost: `${caneNote} (thường đợi Derpy giảm 35–40% phí)`,
      estTime: '20–30 phút pha chế',
      expectedGain: `+${(50 - sk('alchemy')) * 2} Intelligence + Skill Average + SB XP`,
      fastestSteps: [
        'Nâng Spider Slayer Lv.8 (+10% Alchemy Wisdom) nếu có thể trước khi pha.',
        'Đặt 1 Sheep Pet chính + 2 Sheep Pet gắn Exp Share để cày cấp Pet bán lại trên AH gỡ 60–80% chi phí.',
      ],
      mayorSynergy: mayor === 'Derpy' ? 'Derpy +50% Skill XP đang hoạt động!' : 'Mẹo: tích sẵn nguyên liệu, chờ Derpy làm Mayor mới pha.',
      quickJumpTab: 'events',
    });
  }

  // 11. Foraging (Galatea) & Fishing (Lava)
  if (sk('foraging') < 20 || sk('fishing') < 27) {
    recs.push({
      id: 'foraging-fishing-gap',
      pillar: 'skills',
      priority: mayor === 'Marina' ? 'A' : 'B',
      roiScore: clamp((mayor === 'Marina' ? 76 : 56) + goalBoost('skills', state.focusGoal), 40, 90),
      title: 'Kéo nhanh Foraging (Galatea) & Fishing 27 (Lava Fishing)',
      currentLabel: `Foraging ${sk('foraging')} • Fishing ${sk('fishing')}`,
      targetLabel: 'Foraging 25+ • Fishing 27+',
      whyNow: 'Foraging 12 mở đảo Galatea (Fig & Mangrove cho XP gấp 3 lần); Fishing 27 mở Lava Fishing ở Crimson Isle (lãi cao nhất).',
      estCost: 'Treecapitator (~2M) • Rod of the Sea / Backwater Bayou setup',
      estTime: '2–5 giờ',
      expectedGain: '+Strength, +Health, +SB XP và mở vùng mới',
      fastestSteps: [
        'Foraging: chặt Dark Oak lên 12 → sang đảo Galatea làm Hina’s Chapters (Fig/Mangrove Log) + Foraging Wisdom Boosters.',
        'Fishing: câu ở Backwater Bayou trong vòng Hotspot với Squid/Ammonite Pet + Expertise.',
      ],
      mayorSynergy: mayor === 'Marina' ? 'Marina đang bật (+15 SCC & +50 Fishing Wisdom) — đi câu ngay!' : null,
      quickJumpTab: 'tools',
    });
  }

  // 12. Unspent Tuning Points or missing Power Stone (0 coins instant DPS)
  if (state.magicalPower >= 100 && syncedProf) {
    const t = syncedProf.tuningSlot;
    const spentTuning = t
      ? t.health + t.defense + t.speed + t.strength + t.criticalDamage + t.criticalChance + t.intelligence + t.attackSpeed
      : 0;
    const availableTuning = Math.floor(state.magicalPower / 10);
    if (!syncedProf.selectedPower || (t && spentTuning < availableTuning * 0.5)) {
      recs.push({
        id: 'power-tuning-unspent',
        pillar: 'mp',
        priority: 'S',
        roiScore: clamp(92 + goalBoost('mp', state.focusGoal), 70, 100),
        title: !syncedProf.selectedPower
          ? 'Chọn Power Stone tại Maxwell ngay (Tăng DPS miễn phí!)'
          : `Phân bổ ${Math.max(0, availableTuning - spentTuning)} Tuning Points đang bỏ trống`,
        currentLabel: `${syncedProf.selectedPower || 'Chưa chọn'} • Đã dùng ${spentTuning}/${availableTuning} điểm`,
        targetLabel: 'Power Stone phù hợp + Dùng hết Tuning Points',
        whyNow: 'Chi phí 0 coins nhưng tăng ngay sát thương, Crit Damage, Intelligence hoặc Attack Speed tức thì.',
        estCost: '0 coins (Miễn phí)',
        estTime: '1 phút tại Maxwell',
        expectedGain: '+10–25% hiệu quả chiến đấu tức thì',
        fastestSteps: [
          'Gõ /ab hoặc gặp Maxwell (Hub Thaumaturgist -28, 70, -69).',
          'Chọn Power Stone Silky / Bloody / Itchy (Melee & Cung) hoặc Sighted (Mage) rồi cộng hết Tuning Points.',
        ],
        mayorSynergy: null,
        quickJumpTab: 'tools',
      });
    }
  }

  // 13. Redstone Collection Accessory Bag gate
  if (syncedProf?.collectionTiers && (syncedProf.collectionTiers.REDSTONE ?? 0) < 12 && state.magicalPower >= 180) {
    const curRed = syncedProf.collectionTiers.REDSTONE ?? 0;
    recs.push({
      id: 'collection-redstone-bag',
      pillar: 'collections_minions',
      priority: 'S',
      roiScore: clamp(83 + goalBoost('collections_minions', state.focusGoal), 60, 99),
      title: 'Đẩy Redstone Collection mở tối đa ô Accessory Bag',
      currentLabel: `Redstone Tier ${curRed}`,
      targetLabel: 'Redstone Tier 12+ (mở full Bag)',
      whyNow: 'Magical Power chỉ tính các Talisman nằm trong Accessory Bag — thiếu slot sẽ chặn đứng DPS của bạn.',
      estCost: 'Rẻ (đặt 4–6 Redstone Minion T5–T7)',
      estTime: 'Thụ động 2–4 ngày',
      expectedGain: 'Mở rộng hàng chục ô Accessory Bag vĩnh viễn',
      fastestSteps: [
        'Đặt 4–6 Redstone Minion kèm Super Compactor 3000 & Enchanted Lava Bucket trên Private Island.',
        'Kết hợp đào Redstone ở Deep Caverns / Crystal Hollows nếu cần mở gấp.',
      ],
      mayorSynergy: mayor === 'Derpy' ? 'Derpy nhân đôi tốc độ Minion — max Redstone siêu nhanh!' : null,
      quickJumpTab: 'events',
    });
  }

  // 14. Carpentry 50 via profitable Craft-Flip BZ
  if (sk('carpentry') < 40) {
    recs.push({
      id: 'carpentry-craft-flip',
      pillar: 'skills',
      priority: mayor === 'Derpy' ? 'A' : 'B',
      roiScore: clamp((mayor === 'Derpy' ? 78 : 54) + goalBoost('skills', state.focusGoal), 40, 94),
      title: 'Kéo Carpentry 50 bằng Craft-Flip Bazaar (vừa lên cấp vừa có lãi)',
      currentLabel: `Carpentry Lv.${sk('carpentry')}`,
      targetLabel: 'Carpentry Lv.50',
      whyNow: 'Nén nguyên liệu lên Enchanted Block qua mục Craft-Flip BZ thường hòa vốn hoặc lời nhẹ, tặng +50 Health & Skill Average miễn phí.',
      estCost: '0 coins (tự sinh lời nếu chọn đúng kèo BZ)',
      estTime: '30–60 phút',
      expectedGain: `+${50 - sk('carpentry')} Health vĩnh viễn + lãi Bazaar`,
      fastestSteps: [
        'Mở mục Kinh Tế → AI Dự Đoán Flip → chọn chiến lược Craft-Flip BZ.',
        'Lọc công thức đủ Collection của bạn, Buy Order nguyên liệu → Craft → Sell Offer.',
      ],
      mayorSynergy: mayor === 'Derpy' ? 'Derpy +50% XP: dồn craft lúc này tiết kiệm 33% thời gian!' : null,
      quickJumpTab: 'ai-flip',
    });
  }

  // 15. Recombobulator / Hot Potato Book efficiency using live BZ prices
  if (state.magicalPower >= 150) {
    const useRecomb = state.magicalPower >= 650;
    const hpbTxt = hotPotatoPrice > 0 ? `~${fmtCompactCoins(hotPotatoPrice)}/cuốn` : 'Bazaar live';
    const recombTxt = recombPrice > 0 ? `~${fmtCompactCoins(recombPrice)}/cái` : 'Bazaar live';
    recs.push({
      id: 'recomb-potato-efficiency',
      pillar: 'mp',
      priority: 'B',
      roiScore: clamp((useRecomb ? 68 : 50) + goalBoost('mp', state.focusGoal), 38, 88),
      title: useRecomb
        ? 'Tối ưu Recombobulator 3000 lên Talisman Legendary/Mythic'
        : 'Chưa nên Recombobulate sớm — ưu tiên Hot Potato Books & Talisman rẻ',
      currentLabel: `${state.magicalPower} MP`,
      targetLabel: useRecomb ? 'Recombobulate Talisman bậc cao' : '600+ MP trước khi Recomb',
      whyNow: useRecomb
        ? `Recomb (${recombTxt}) ở mốc ${state.magicalPower} MP bắt đầu cho tỷ lệ Coins/MP rất đáng tiền.`
        : `Với MP < 600, mua Talisman mới rẻ hơn nhiều so với Recomb (${recombTxt}). Hãy gắn Hot Potato Book (${hpbTxt}) lên vũ khí/giáp chính trước.`,
      estCost: useRecomb ? recombTxt : hpbTxt,
      estTime: '5 phút',
      expectedGain: useRecomb ? '+6 đến +8 MP mỗi Recomb trên Legendary' : '+20 Dmg & +20 Str trên vũ khí chính (10 cuốn HPB)',
      fastestSteps: [
        useRecomb
          ? 'Chỉ Recombobulate Talisman Legendary trước, sau đó đến Epic.'
          : 'Gắn đủ 10 Hot Potato Book lên vũ khí chính và 4 mảnh giáp chính.',
      ],
      mayorSynergy: null,
      quickJumpTab: 'market',
    });
  }

  // Apply self-learning adjustments from user feedback
  const completedSet = new Set(learning?.completedRecIds ?? []);
  const dismissedSet = new Set(learning?.dismissedRecIds ?? []);
  const helpfulMap = learning?.helpfulCounts ?? {};
  const affinities = learning?.pillarAffinities ?? {};

  const finalRecs: AiUpgradeRecommendation[] = recs.map((r) => {
    const aff = affinities[r.pillar] ?? 1.0;
    const helpfulCount = helpfulMap[r.id] ?? 0;
    const completedByUser = completedSet.has(r.id);
    const dismissedByUser = dismissedSet.has(r.id);
    const learnedBoost =
      Math.round((aff - 1.0) * 40) +
      Math.min(15, helpfulCount * 5) +
      (dismissedByUser ? -30 : 0);
    const adjustedScore = clamp(
      Math.round(r.roiScore * aff + Math.min(15, helpfulCount * 5) + (dismissedByUser ? -30 : 0)),
      5,
      100
    );
    const confidencePct = clamp(
      Math.round(72 + (syncedProf ? 14 : 0) + (mayor ? 6 : 0) + Math.min(6, helpfulCount * 2)),
      65,
      98
    );

    let personalizedEta: string | null = null;
    if (velocity.coinsPerHour && velocity.coinsPerHour > 0 && r.id === 'mp-upgrade') {
      const estCoins = Math.max(5_000_000, (targetMp - state.magicalPower) * 120_000);
      const hrs = Math.round((estCoins / velocity.coinsPerHour) * 10) / 10;
      personalizedEta = `Theo tốc độ thật (~${fmtCompactCoins(velocity.coinsPerHour)}/h): ~${hrs}h farm`;
    }

    return {
      ...r,
      roiScore: adjustedScore,
      confidencePct,
      learnedBoost,
      completedByUser,
      dismissedByUser,
      personalizedEta,
    };
  });

  finalRecs.sort((a, b) => {
    const aDone = a.completedByUser ? 1 : 0;
    const bDone = b.completedByUser ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    return b.roiScore - a.roiScore;
  });

  const activeRecs = finalRecs.filter((r) => !r.completedByUser && !r.dismissedByUser);
  const bottlenecks = pillars
    .filter((p) => p.score < 50)
    .sort((a, b) => a.score - b.score)
    .map((p) => `${p.label} (${p.score}/100): ${p.summary}`);

  const quickWins = activeRecs.slice(0, 3).map((r) => `${r.title} (${r.estTime})`);

  const pillarLabelMap = new Map(pillars.map((p) => [p.id, p.label]));
  let domPillarId: PillarHealth['id'] = 'mp';
  let domVal = -Infinity;
  for (const [k, v] of Object.entries(affinities)) {
    if (v > domVal && pillarLabelMap.has(k as PillarHealth['id'])) {
      domVal = v;
      domPillarId = k as PillarHealth['id'];
    }
  }

  const estFlipHourly =
    velocity.coinsPerHour && velocity.coinsPerHour > 0
      ? velocity.coinsPerHour
      : Math.max(500_000, Math.round(state.coins * 0.04));
  const topRec = activeRecs[0];
  const secondRec = activeRecs[1];

  const autoActionPlan: AutoActionStep[] = [
    {
      stepNumber: 1,
      phaseLabel: 'Ngay lập tức (0–15p)',
      title:
        state.focusGoal === 'money'
          ? 'Mở Cẩm Nang Kiếm Tiền Theo Hồ Sơ (Combo 3 Tầng)'
          : state.cookieActive
          ? 'Kích hoạt AI Autopilot Flipping kiếm vốn nóng'
          : 'Mở Booster Cookie & khởi động AI Flipping',
      detail: state.cookieActive
        ? `Dùng ${fmtCompactCoins(Math.max(50_000, Math.round(state.coins * 0.85)))} coins qua AI Autopilot (kỳ vọng ~${fmtCompactCoins(estFlipHourly)}/h) để vừa treo lệnh vừa đi farm.`
        : 'Ăn Booster Cookie để mở lệnh Bazaar từ xa +25 Skill Wisdom + gom Bits đổi tiền mỗi giờ.',
      estTime: '5–15 phút',
      targetTab: state.focusGoal === 'money' ? 'money-guide' : state.cookieActive ? 'ai-flip' : 'tools',
      actionLabel: state.focusGoal === 'money' ? 'Mở Kiếm Tiền Theo Hồ Sơ' : state.cookieActive ? 'Mở AI Autopilot' : 'Xem Cookie & Bits',
    },
    {
      stepNumber: 2,
      phaseLabel: 'Trong phiên chơi hôm nay',
      title: topRec ? `Đột phá #1: ${topRec.title}` : 'Hoàn thiện bộ chỉ số cân bằng',
      detail: topRec
        ? `${topRec.currentLabel} → ${topRec.targetLabel}. ${topRec.personalizedEta || `Chi phí ước tính: ${topRec.estCost}.`}`
        : 'Các nút cổ chai chính đã hoàn thành — tiếp tục đẩy Skill Average & Magical Power.',
      estTime: topRec?.estTime ?? '30–60 phút',
      targetTab: topRec?.quickJumpTab ?? 'roadmap',
      actionLabel: 'Mở hướng dẫn',
    },
    {
      stepNumber: 3,
      phaseLabel: 'Mục tiêu đột phá tuần này',
      title: secondRec ? secondRec.title : 'Nâng cấp Gear & Collection bậc cuối',
      detail: secondRec
        ? `${secondRec.whyNow} Lợi ích: ${secondRec.expectedGain}.`
        : 'Theo dõi Roadmap tự động và Bảng Xếp Hạng Tier S+++ để tối ưu trang bị cuối game.',
      estTime: secondRec?.estTime ?? '2–5 ngày',
      targetTab: secondRec?.quickJumpTab ?? 'tierlist',
      actionLabel: 'Xem lộ trình',
    },
  ];

  return {
    overallScore,
    pillars,
    recommendations: finalRecs,
    quickWins,
    bottlenecks,
    activeMayor: mayor,
    autoActionPlan,
    brainSummary: {
      generation: learning?.generation ?? 0,
      completedCount: completedSet.size,
      dominantPillarLabel: (learning?.generation ?? 0) === 0 ? 'Cân bằng mặc định' : (pillarLabelMap.get(domPillarId) ?? 'Magical Power'),
      coinsPerHourVelocity: velocity.coinsPerHour,
    },
  };
}

function normalizeVi(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

const INTENT_SYNONYMS: Array<{ triggers: string[]; expand: string[] }> = [
  { triggers: ['kiem tien', 'lam giau', 'ngheo', 'coin', 'coins', 'money'], expand: ['bazaar', 'flip', 'farming', 'mining', 'garden', 'powder', 'minion'] },
  { triggers: ['hay chet', 'trau', 'giap', 'mau', 'song sot', 'ehp'], expand: ['health', 'defense', 'true defense', 'vitality', 'fairy souls', 'slayer'] },
  { triggers: ['mana', 'phep', 'mage', 'hyperion'], expand: ['intelligence', 'ability damage', 'enchanting', 'alchemy'] },
  { triggers: ['toc danh', 'ban nhanh', 'juju', 'term', 'shortbow'], expand: ['attack speed', 'crit chance', 'enderman', 'slayer', 'mp'] },
  { triggers: ['sat thuong', 'dps', 'khoe', 'manh', 'damage'], expand: ['strength', 'crit damage', 'magical power', 'ferocity'] },
  { triggers: ['flip', 'craft', 'bazaar', 'bz'], expand: ['carpentry', 'bazaar', 'craft-flip', 'cookie'] },
  { triggers: ['cookie', 'bits', 'bit', 'fame', 'museum'], expand: ['booster cookie', 'bits', 'fame rank', 'museum'] },
  { triggers: ['cau ca', 'ca', 'fishing', 'lava'], expand: ['sea creature', 'fishing speed', 'double hook', 'marina'] },
  { triggers: ['dao mo', 'gemstone', 'pristine', 'mining'], expand: ['hotm', 'powder', 'mining fortune', 'mining speed', 'pristine'] },
];

export function synthesizeDirectAiAnswer(
  query: string,
  state: AdvisorPlayerState,
  analysis: AiUpgradeAnalysis,
  bazaar?: Record<string, BazaarProduct>
): string | null {
  const q = normalizeVi(query);
  if (q.length < 2) return null;

  const ctx = `Ở trạng thái SB Lv.${state.skyblockLevel}, ${state.magicalPower} MP và ${fmtCompactCoins(state.coins)} coins`;
  const mayorNote = analysis.activeMayor ? ` (Mayor hiện tại: ${analysis.activeMayor})` : '';

  if (/kiem tien|lam giau|ngheo|flip|bazaar|forge|npc/.test(q)) {
    const snap: MoneyPlayerSnapshot = {
      skyblockLevel: state.skyblockLevel,
      liquidCoins: state.coins,
      networthCoins: Math.max(state.coins, state.coins * 2),
      magicalPower: state.magicalPower,
      catacombsLevel: state.catacombsLevel,
      hotmLevel: state.hotmLevel,
      mithrilPowder: state.mithrilPowder,
      gemstonePowder: state.gemstonePowder,
      gardenLevel: state.gardenLevel,
      uniqueMinions: state.uniqueMinions,
      cookieActive: state.cookieActive,
      skills: state.skills,
      slayers: state.slayers,
    };
    const moneyEval = evaluateMoneyMethods(snap, { bazaar });
    const p1 = moneyEval.optimalCombo.primaryActive;
    const p2 = moneyEval.optimalCombo.secondaryFlipOrSemi;
    const p1Text = p1 ? `"${p1.method.name}" (~${fmtCompactCoins(p1.personalizedCoinsPerHour)}/h)` : 'AI Autopilot Flipping';
    const p2Text = p2 ? ` + kết hợp "${p2.method.name}"` : '';
    const cookiePrice = bazaar?.['BOOSTER_COOKIE']?.buyPrice ?? 0;
    const cookieHint = cookiePrice > 0 ? ` • Cookie ~${fmtCompactCoins(cookiePrice)}` : '';
    return `${ctx}${mayorNote}: cách kiếm tiền nhanh nhất hiện phù hợp hồ sơ của bạn là ${p1Text}${p2Text} (tổng ~${fmtCompactCoins(moneyEval.optimalCombo.combinedHourlyActivePlay)}/h${cookieHint}). Mở tab Kinh Tế → Kiếm Tiền Theo Hồ Sơ để xem đủ 24 phương pháp, The Forge & NPC 640×/ngày.`;
  }
  if (/hay chet|trau|giap|mau|ehp/.test(q)) {
    return `${ctx}: độ trâu tính bằng EHP = HP × (1 + Defense/100). Hãy lấy đủ Fairy Souls (${state.fairySouls}/293), nâng Farming/Mining & enchant Growth/Protection V trước khi vào Dungeon cao hơn.`;
  }
  if (/strength|crit damage|dps|sat thuong|manh/.test(q)) {
    return `${ctx}: mỗi +1 Strength cộng +1% hệ số (1 + Strength/100) nhân chéo với Crit Damage. Mục tiêu tốt nhất là giữ tỷ lệ Strength ≈ Crit Damage (1:1) và đẩy Magical Power lên mốc cao hơn trước khi đổi vũ khí đắt tiền.`;
  }
  if (/cookie|bit|bits|fame/.test(q)) {
    return `${ctx}: để tối đa Bits hãy tăng Fame Rank (1.0× → 2.6×) & Museum Milestone (+1%/bậc, đều hồi tố!), đeo Bits Talisman (+10% tốc rút) và đổi đúng món Coins/Bit cao nhất trong tab Công cụ → Cookie & Bits.`;
  }
  const top = analysis.recommendations.find((r) => !r.completedByUser && !r.dismissedByUser);
  if (top) {
    return `${ctx}${mayorNote}: bước ROI cao nhất cho bạn ngay lúc này là "${top.title}" (${top.estTime} • ${top.expectedGain}).`;
  }
  return null;
}

export function answerUpgradeQuestion(
  query: string,
  _state: AdvisorPlayerState,
  analysis: AiUpgradeAnalysis,
  extra?: { learning?: AdvisorLearningState }
): AdvisorQaMatch[] {
  const q = normalizeVi(query);
  if (!q) return [];
  const rawTerms = q.split(/\s+/).filter((t) => t.length >= 2);
  if (rawTerms.length === 0) return [];

  const expandedSet = new Set<string>(rawTerms);
  for (const rule of INTENT_SYNONYMS) {
    if (rule.triggers.some((tr) => q.includes(tr))) {
      for (const ex of rule.expand) expandedSet.add(ex);
    }
  }
  const terms = [...expandedSet];
  const helpfulMap = extra?.learning?.helpfulCounts ?? {};

  const scored: Array<{ score: number; match: AdvisorQaMatch }> = [];
  const addMatch = (baseScore: number, match: AdvisorQaMatch) => {
    const learnedBonus = Math.min(12, (helpfulMap[match.id] ?? 0) * 4);
    scored.push({ score: baseScore + learnedBonus, match });
  };

  for (const r of analysis.recommendations) {
    const hay = normalizeVi(`${r.title} ${r.whyNow} ${r.fastestSteps.join(' ')}`);
    let score = hay.includes(q) ? 12 : 0;
    for (const t of terms) if (hay.includes(t)) score += rawTerms.includes(t) ? 4 : 2;
    if (score > 0) {
      addMatch(score + (r.priority === 'S' ? 2 : 0), {
        id: `rec-${r.id}`,
        sourceType: 'Đề xuất AI',
        title: r.title,
        subtitle: `${r.currentLabel} → ${r.targetLabel} • Ưu tiên ${r.priority}`,
        steps: r.fastestSteps,
        quickJumpTab: r.quickJumpTab,
      });
    }
  }

  for (const m of MONEY_MAKING_METHODS) {
    const hay = normalizeVi(`${m.name} ${m.shortDesc} ${m.category} ${m.playstyle} ${m.steps.join(' ')} kiem tien coin`);
    let score = hay.includes(q) ? 12 : 0;
    for (const t of terms) if (hay.includes(t)) score += rawTerms.includes(t) ? 3 : 1;
    if (score > 0) {
      addMatch(score, {
        id: `money-${m.id}`,
        sourceType: 'Kiếm Tiền Theo Hồ Sơ',
        title: m.name,
        subtitle: `${m.stage} • ${m.category} • ~${fmtCompactCoins(m.baseCoinsPerHourMin)}–${fmtCompactCoins(m.baseCoinsPerHourMax)}/h`,
        steps: m.steps,
        quickJumpTab: 'money-guide',
        wikiTitle: m.wikiTitle,
      });
    }
  }

  for (const c of COLLECTION_SPEED_GUIDES) {
    const hay = normalizeVi(`${c.name} collection ${c.keyUnlocks} ${c.fastestMethod} ${c.proTip}`);
    let score = hay.includes(q) ? 12 : 0;
    for (const t of terms) if (hay.includes(t)) score += rawTerms.includes(t) ? 4 : 2;
    if (score > 0) {
      addMatch(score, {
        id: `col-${c.id}`,
        sourceType: 'Collection',
        title: `Collection: ${c.name} (${c.targetTier})`,
        subtitle: `${c.priority} • Thời gian: ${c.estTime}`,
        steps: [
          `Mở khóa: ${c.keyUnlocks}`,
          `Nhanh nhất: ${c.fastestMethod}`,
          `Minion: ${c.minionSetup}`,
        ],
        quickJumpTab: 'collections',
        wikiTitle: c.wikiTitle,
      });
    }
  }

  for (const g of CORE_UPGRADE_GUIDES) {
    const hay = normalizeVi(`${g.title} ${g.summary} ${g.fastestSteps.join(' ')}`);
    let score = hay.includes(q) ? 12 : 0;
    for (const t of terms) if (hay.includes(t)) score += rawTerms.includes(t) ? 4 : 2;
    if (score > 0) {
      addMatch(score, {
        id: `core-${g.id}`,
        sourceType: 'Hệ thống cốt lõi',
        title: g.title,
        subtitle: `${g.quickTarget} • Ưu tiên ${g.priority}`,
        steps: g.fastestSteps.slice(0, 3),
        quickJumpTab: g.quickJumpTab,
        wikiTitle: g.wikiTitle,
      });
    }
  }

  for (const s of SKILL_GUIDES) {
    const hay = normalizeVi(`${s.name} skill ${s.earlyMethod} ${s.midLateMethod} ${s.wisdomSources} ${s.proTips.join(' ')}`);
    let score = hay.includes(q) ? 12 : 0;
    for (const t of terms) if (hay.includes(t)) score += rawTerms.includes(t) ? 4 : 2;
    if (score > 0) {
      addMatch(score, {
        id: `skill-${s.key}`,
        sourceType: 'Skill Guide',
        title: `Skill: ${s.name} (Max Lv.${s.maxLevel})`,
        subtitle: `XP/giờ ước tính: ${s.xpPerHour}`,
        steps: [
          `Đầu game: ${s.earlyMethod}`,
          `Giữa/Cuối: ${s.midLateMethod}`,
          `Wisdom: ${s.wisdomSources}`,
        ],
        quickJumpTab: 'skills',
        wikiTitle: `${s.name} Skill`,
      });
    }
  }

  for (const st of SKYBLOCK_STATS) {
    const nameNorm = normalizeVi(`${st.name} ${st.viName}`);
    const hay = normalizeVi(`${st.name} ${st.viName} ${st.perPointShort} ${st.perPointDetail} ${st.formula}`);
    let score = hay.includes(q) ? 14 : 0;
    for (const t of rawTerms) {
      if (normalizeVi(st.name) === t || normalizeVi(st.name).includes(t)) score += 14;
      else if (nameNorm.includes(t)) score += 6;
    }
    for (const t of terms) if (hay.includes(t)) score += rawTerms.includes(t) ? 4 : 2;
    if (score >= 4) {
      addMatch(score, {
        id: `stat-${st.id}`,
        sourceType: 'Chỉ số /stats',
        title: `${st.symbol} ${st.name} (${st.viName})`,
        subtitle: st.perPointShort,
        steps: [st.perPointDetail, `Công thức: ${st.formula}`, st.concreteExample],
        quickJumpTab: 'profile',
      });
    }
  }

  for (const sec of MAX_BITS_STRATEGIES) {
    const hay = normalizeVi(`cookie bits ${sec.title} ${sec.summary} ${sec.steps.join(' ')}`);
    let score = hay.includes(q) ? 12 : 0;
    for (const t of terms) if (hay.includes(t)) score += rawTerms.includes(t) ? 4 : 2;
    if (score >= 4) {
      addMatch(score, {
        id: `bits-${sec.id}`,
        sourceType: 'Cookie & Bits',
        title: sec.title,
        subtitle: sec.badge,
        steps: sec.steps,
        quickJumpTab: 'tools',
      });
    }
  }

  if (/cookie|buff|tan dung/.test(q)) {
    addMatch(10, {
      id: 'bits-cookie-perks',
      sourceType: 'Cookie & Bits',
      title: 'Tận dụng triệt để 8 quyền lợi Booster Cookie (4 ngày)',
      subtitle: 'Lệnh từ xa + Wisdom + Magic Find',
      steps: COOKIE_BUFF_PERKS.slice(0, 4).map((p) => `${p.title}: ${p.howToMaximize}`),
      quickJumpTab: 'tools',
    });
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.match);
}
