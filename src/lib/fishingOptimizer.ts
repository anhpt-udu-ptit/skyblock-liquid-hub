export type FishingEnv = 'water' | 'lava';

export interface FishingRodPreset {
  id: string;
  name: string;
  wikiTitle: string;
  env: FishingEnv | 'both';
  fs: number;
  scc: number;
  dhc: number;
  wisdom: number;
}

export interface FishingReforgePreset {
  id: string;
  name: string;
  fs: number;
  scc: number;
  dhc: number;
  wisdom: number;
}

export interface FishingPartPreset {
  id: string;
  name: string;
  fs: number;
  scc: number;
  dhc: number;
  hotspotFsBonus: number;
  hotspotSccBonus: number;
}

export interface FishingArmorPreset {
  id: string;
  name: string;
  wikiTitle: string;
  fs: number;
  scc: number;
  dhc: number;
}

export interface FishingEquipmentPreset {
  id: string;
  name: string;
  wikiTitle: string;
  fs: number;
  scc: number;
  dhc: number;
}

export interface FishingPetPreset {
  id: string;
  name: string;
  wikiTitle: string;
  note: string;
}

export interface FishingBaitPreset {
  id: string;
  name: string;
  wikiTitle: string;
  fs: number;
  scc: number;
  dhc: number;
  hotspotFsBonus?: number;
  hotspotSccBonus?: number;
}

export interface FishingConfig {
  env: FishingEnv;
  rodId: string;
  rodReforgeId: string;
  partPresetId: string;
  armorId: string;
  armorReforgeId: string;
  equipmentId: string;
  petId: string;
  baitId: string;
  inHotspot: boolean;
  marinaActive: boolean;
  buffsActive: boolean;
  washedUpSouvenir: boolean;
  nearbyPlayers: number;
  ammoniteCombinedLv: number;
}

export interface FishingStatsResult {
  rawFs: number;
  effectiveFs: number;
  fsCap: number;
  fsOverflow: number;
  rawScc: number;
  effectiveScc: number;
  sccOverflow: number;
  doubleHookChance: number;
  fishingWisdom: number;
  recommendations: string[];
}

export const FISHING_RODS: FishingRodPreset[] = [
  { id: 'champions', name: 'Rod of Champions', wikiTitle: 'Rod of Champions', env: 'water', fs: 60, scc: 4, dhc: 0, wisdom: 0 },
  { id: 'rots', name: 'Rod of the Sea (Fishing 20)', wikiTitle: 'Rod of the Sea', env: 'water', fs: 110, scc: 7, dhc: 0, wisdom: 0 },
  { id: 'giant', name: 'Giant Fishing Rod', wikiTitle: 'Giant Fishing Rod', env: 'water', fs: 120, scc: 8, dhc: 0, wisdom: 0 },
  { id: 'magma', name: 'Magma Rod (Fishing 27+)', wikiTitle: 'Magma Rod', env: 'lava', fs: 40, scc: 4, dhc: 0, wisdom: 0 },
  { id: 'inferno', name: 'Inferno Rod (Fishing 30+)', wikiTitle: 'Inferno Rod', env: 'lava', fs: 60, scc: 6, dhc: 0, wisdom: 0 },
  { id: 'hellfire', name: 'Hellfire Rod (Fishing 36+)', wikiTitle: 'Hellfire Rod', env: 'lava', fs: 75, scc: 8, dhc: 2, wisdom: 0 },
];

export const ROD_REFORGES: FishingReforgePreset[] = [
  { id: 'pitchin', name: "Pitchin' (Cân bằng FS + SCC + DHC)", fs: 15, scc: 5, dhc: 2, wisdom: 0 },
  { id: 'treacherous', name: 'Treacherous (Tối ưu SCC)', fs: 0, scc: 5, dhc: 0, wisdom: 0 },
  { id: 'salty', name: 'Salty (Tiết kiệm, tăng SCC)', fs: 0, scc: 4, dhc: 0, wisdom: 0 },
  { id: 'chomp', name: 'Chomp (Mới, tăng FS)', fs: 10, scc: 3, dhc: 0, wisdom: 0 },
];

export const ROD_PART_PRESETS: FishingPartPreset[] = [
  { id: 'none', name: 'Chưa gắn Rod Parts', fs: 0, scc: 0, dhc: 0, hotspotFsBonus: 0, hotspotSccBonus: 0 },
  { id: 'speed', name: 'Tối ưu tốc độ (Speedy Line + Hook)', fs: 25, scc: 4, dhc: 2, hotspotFsBonus: 0, hotspotSccBonus: 0 },
  { id: 'hotspot', name: 'Chuyên Hotspot (Hotspot Hook + Sinker + Line)', fs: 15, scc: 3, dhc: 2, hotspotFsBonus: 30, hotspotSccBonus: 8 },
];

export const FISHING_ARMORS: FishingArmorPreset[] = [
  { id: 'angler', name: 'Angler Armor (Early)', wikiTitle: 'Angler Armor', fs: 0, scc: 4, dhc: 0 },
  { id: 'backwater', name: 'Backwater Armor (Bayou)', wikiTitle: 'Backwater Armor', fs: 18, scc: 8, dhc: 0 },
  { id: 'shark', name: 'Shark Scale Armor (Fishing 24)', wikiTitle: 'Shark Scale Armor', fs: 20, scc: 10, dhc: 0 },
  { id: 'thunder', name: 'Thunder Armor (Fishing 36)', wikiTitle: 'Thunder Armor', fs: 25, scc: 12, dhc: 4 },
  { id: 'magmalord', name: 'Magma Lord Armor (Fishing 45)', wikiTitle: 'Magma Lord Armor', fs: 35, scc: 16, dhc: 7 },
];

export const ARMOR_REFORGES: FishingReforgePreset[] = [
  { id: 'submerged', name: 'Submerged (4 món • Tối đa SCC)', fs: 0, scc: 16, dhc: 0, wisdom: 0 },
  { id: 'festive', name: 'Festive (4 món • Cân bằng + Wisdom)', fs: 16, scc: 8, dhc: 0, wisdom: 12 },
  { id: 'none', name: 'Chưa / Khác', fs: 0, scc: 0, dhc: 0, wisdom: 0 },
];

export const FISHING_EQUIPMENTS: FishingEquipmentPreset[] = [
  { id: 'none', name: 'Chưa trang bị Equipment câu cá', wikiTitle: 'Ichthyic Equipment', fs: 0, scc: 0, dhc: 0 },
  { id: 'ichthyic', name: 'Ichthyic Set (Snowy)', wikiTitle: 'Ichthyic Equipment', fs: 18, scc: 4, dhc: 0 },
  { id: 'finwave', name: 'Finwave Set (Snowy)', wikiTitle: 'Finwave Equipment', fs: 28, scc: 8, dhc: 0 },
  { id: 'gillsplash', name: 'Gillsplash / Magma Lord (Snowy)', wikiTitle: 'Gillsplash Equipment', fs: 38, scc: 10, dhc: 4 },
];

export const FISHING_PETS: FishingPetPreset[] = [
  { id: 'flying_fish', name: 'Flying Fish (Legendary Lv.100)', wikiTitle: 'Flying Fish Pet', note: '+80 Fishing Speed thuần, cực hợp khi đã gần 100% SCC.' },
  { id: 'ammonite', name: 'Ammonite (Legendary Lv.100)', wikiTitle: 'Ammonite Pet', note: 'Scale SCC + FS theo tổng Mining + Fishing level.' },
  { id: 'dolphin', name: 'Dolphin (Legendary Lv.100)', wikiTitle: 'Dolphin Pet', note: '+5% FS mỗi người chơi gần bạn (tối đa 5 người = +25% FS) & +10 SCC.' },
  { id: 'squid', name: 'Squid (Legendary Lv.100)', wikiTitle: 'Squid Pet', note: '+30% Fishing Wisdom (dùng swap Autopet khi hạ Sea Creature).' },
];

export const FISHING_BAITS: FishingBaitPreset[] = [
  { id: 'fish', name: 'Fish Bait (+45 FS)', wikiTitle: 'Fish Bait', fs: 45, scc: 0, dhc: 0 },
  { id: 'spiked', name: 'Spiked Bait (+6 SCC)', wikiTitle: 'Spiked Bait', fs: 0, scc: 6, dhc: 0 },
  { id: 'whale', name: 'Whale Bait (+30 FS, +DHC)', wikiTitle: 'Whale Bait', fs: 30, scc: 0, dhc: 5 },
  { id: 'hotspot', name: 'Hotspot Bait (Tối ưu Bayou Hotspot)', wikiTitle: 'Hotspot Bait', fs: 10, scc: 0, dhc: 0, hotspotFsBonus: 20, hotspotSccBonus: 6 },
  { id: 'shark', name: 'Shark Bait (+15% Shark khi Marina)', wikiTitle: 'Shark Bait', fs: 0, scc: 0, dhc: 0 },
];

export const DEFAULT_FISHING_CONFIG: FishingConfig = {
  env: 'water',
  rodId: 'rots',
  rodReforgeId: 'pitchin',
  partPresetId: 'hotspot',
  armorId: 'shark',
  armorReforgeId: 'submerged',
  equipmentId: 'finwave',
  petId: 'ammonite',
  baitId: 'fish',
  inHotspot: true,
  marinaActive: false,
  buffsActive: true,
  washedUpSouvenir: true,
  nearbyPlayers: 3,
  ammoniteCombinedLv: 75,
};

export function computeFishingStats(config: FishingConfig): FishingStatsResult {
  const fsCap = config.env === 'lava' ? 350 : 300;
  const rod = FISHING_RODS.find((r) => r.id === config.rodId) ?? FISHING_RODS[0];
  const rodReforge = ROD_REFORGES.find((r) => r.id === config.rodReforgeId) ?? ROD_REFORGES[0];
  const parts = ROD_PART_PRESETS.find((p) => p.id === config.partPresetId) ?? ROD_PART_PRESETS[0];
  const armor = FISHING_ARMORS.find((a) => a.id === config.armorId) ?? FISHING_ARMORS[0];
  const armorReforge = ARMOR_REFORGES.find((r) => r.id === config.armorReforgeId) ?? ARMOR_REFORGES[0];
  const equip = FISHING_EQUIPMENTS.find((e) => e.id === config.equipmentId) ?? FISHING_EQUIPMENTS[0];
  const bait = FISHING_BAITS.find((b) => b.id === config.baitId) ?? FISHING_BAITS[0];

  // Base player SCC (20%) + Enchant baseline (Expertise/Lure/Angler/Flash approx)
  let rawFs = 40 + rod.fs + rodReforge.fs + parts.fs + armor.fs + armorReforge.fs + equip.fs + bait.fs;
  let rawScc = 20 + rod.scc + rodReforge.scc + parts.scc + armor.scc + armorReforge.scc + equip.scc + bait.scc;
  let dhc = rod.dhc + rodReforge.dhc + parts.dhc + armor.dhc + armorReforge.dhc + equip.dhc + bait.dhc;
  let wisdom = rod.wisdom + rodReforge.wisdom + armorReforge.wisdom;

  if (config.inHotspot) {
    rawFs += parts.hotspotFsBonus + (bait.hotspotFsBonus ?? 0);
    rawScc += parts.hotspotSccBonus + (bait.hotspotSccBonus ?? 0);
  }

  if (config.buffsActive) {
    // God Potion + Booster Cookie + Glowing Mush Mixin + Century Cakes (approx)
    rawFs += 30;
    rawScc += 7;
    wisdom += 25;
  }

  if (config.washedUpSouvenir) {
    rawScc += 5;
  }

  if (config.marinaActive) {
    rawScc += 15;
    wisdom += 50;
  }

  // Pet contributions
  if (config.petId === 'flying_fish') {
    rawFs += 80;
  } else if (config.petId === 'ammonite') {
    const combined = Math.max(0, Math.min(120, config.ammoniteCombinedLv));
    rawFs += Math.round(combined * 0.5);
    rawScc += Math.round(combined * 0.14);
  } else if (config.petId === 'dolphin') {
    const players = Math.max(0, Math.min(5, Math.round(config.nearbyPlayers)));
    rawScc += 10;
    rawFs = Math.round(rawFs * (1 + players * 0.05));
  } else if (config.petId === 'squid') {
    wisdom += 30;
  }

  const effectiveFs = Math.min(fsCap, Math.round(rawFs));
  const fsOverflow = Math.max(0, Math.round(rawFs) - fsCap);
  const effectiveScc = Math.min(100, Math.round(rawScc * 10) / 10);
  const sccOverflow = Math.max(0, Math.round((rawScc - 100) * 10) / 10);

  const recommendations: string[] = [];

  if (config.env === 'lava' && rod.env === 'water') {
    recommendations.push('Bạn đang chọn môi trường Lava nhưng dùng cần câu Nước — nên chuyển sang Magma / Inferno / Hellfire Rod.');
  }
  if (config.env === 'water' && rod.env === 'lava') {
    recommendations.push('Bạn đang chọn môi trường Nước nhưng dùng cần Lava — nên chuyển sang Rod of the Sea hoặc Giant Fishing Rod.');
  }
  if (effectiveScc < 100) {
    const miss = Math.round((100 - effectiveScc) * 10) / 10;
    recommendations.push(
      `Còn thiếu ${miss}% SCC để chạm cap 100%. Ưu tiên Submerged reforge, Spiked Bait, Washed-up Souvenir hoặc đổi sang Ammonite.`
    );
  } else if (config.marinaActive && sccOverflow >= 6) {
    recommendations.push(
      `Marina đang cộng +15% SCC nên bạn dư ${sccOverflow}% SCC. Hãy đổi sang Shark Bait / Fish Bait và Flying Fish hoặc Dolphin để tối ưu tốc độ.`
    );
  } else if (sccOverflow >= 10) {
    recommendations.push(
      `Đang dư ${sccOverflow}% SCC — có thể đổi Submerged sang Festive (thêm FS & Wisdom) hoặc đổi sang Whale / Fish Bait.`
    );
  }

  if (effectiveFs < fsCap) {
    const missFs = fsCap - effectiveFs;
    recommendations.push(
      `Còn thiếu ${missFs} Fishing Speed để chạm cap ${fsCap} (${config.env === 'lava' ? 'Lava' : 'Nước'}). Thử Fish Bait, Snowy Equipment, Flying Fish hoặc Flash V.`
    );
  } else {
    recommendations.push(`Đã chạm cap Fishing Speed (${fsCap})! Dồn phần dư vào Double Hook Chance, Fishing Wisdom hoặc Magic Find.`);
  }

  if (config.inHotspot && config.partPresetId !== 'hotspot') {
    recommendations.push('Khi câu trong vòng Hotspot (Backwater Bayou), hãy gắn Hotspot Hook + Sinker tại NPC Roddy và dùng Hotspot Bait.');
  }

  return {
    rawFs: Math.round(rawFs),
    effectiveFs,
    fsCap,
    fsOverflow,
    rawScc: Math.round(rawScc * 10) / 10,
    effectiveScc,
    sccOverflow,
    doubleHookChance: Math.round(dhc * 10) / 10,
    fishingWisdom: Math.round(wisdom),
    recommendations,
  };
}
