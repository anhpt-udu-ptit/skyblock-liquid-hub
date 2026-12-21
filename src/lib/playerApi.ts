export interface PlayerProfileSummary {
  profileId: string;
  profileName: string;
  gameMode: string | null;
  selected: boolean;
}

export interface PlayerAccount {
  uuid: string;
  name: string;
  rank: string | null;
  guildName: string | null;
  avatarUrl: string;
  profiles: PlayerProfileSummary[];
}

export interface PlayerSkillEntry {
  key: string;
  label: string;
  level: number;
  maxLevel: number;
  progress: number;
  xp: number;
}

export interface PlayerSlayerEntry {
  key: string;
  label: string;
  level: number;
  maxLevel: number;
  xp: number;
}

export interface PlayerTuningSlot {
  health: number;
  defense: number;
  speed: number;
  strength: number;
  criticalDamage: number;
  criticalChance: number;
  intelligence: number;
  attackSpeed: number;
}

export interface SyncedPlayerProfile {
  username: string;
  uuid: string;
  avatarUrl: string;
  profileId: string;
  profileName: string;
  gameMode: string | null;
  skyblockLevel: number;
  skyblockXp: number;
  purse: number;
  bankBalance: number;
  networthNormal: number;
  networthLiquid: number;
  cookieBuffActive: boolean;
  magicalPower: number;
  selectedPower: string | null;
  skillAverage: number;
  skills: PlayerSkillEntry[];
  catacombsLevel: number;
  selectedDungeonClass: string | null;
  secretsFound: number;
  slayers: PlayerSlayerEntry[];
  hotmLevel: number;
  mithrilPowder: number;
  gemstonePowder: number;
  glacitePowder: number;
  gardenLevel: number;
  chocolate: number;
  fairySoulsCollected: number;
  fairySoulsTotal: number;
  uniqueMinionsCount: number;
  apiFlags: {
    skills: boolean;
    collections: boolean;
    inventories: boolean;
    museum: boolean;
  };
  collections?: Record<string, number>;
  collectionTiers?: Record<string, number>;
  bestiaryMilestone?: number;
  petScore?: number;
  petScoreMagicFind?: number;
  tuningSlot?: PlayerTuningSlot;
  hotmNodes?: Record<string, number>;
  gardenPlotsUnlocked?: number;
  syncedAt: string;
}

function extractNumberRecord(raw: unknown): Record<string, number> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const n = Number(v);
    if (Number.isFinite(n) && n >= 0) {
      out[k.toUpperCase()] = Math.floor(n);
    }
  }
  return out;
}

const SKILL_LABELS: Record<string, string> = {
  combat: 'Combat',
  mining: 'Mining',
  farming: 'Farming',
  foraging: 'Foraging',
  fishing: 'Fishing',
  enchanting: 'Enchanting',
  alchemy: 'Alchemy',
  taming: 'Taming',
  carpentry: 'Carpentry',
  runecrafting: 'Runecrafting',
  social: 'Social',
  hunting: 'Hunting',
};

const SLAYER_LABELS: Record<string, string> = {
  zombie: 'Revenant Horror',
  spider: 'Tarantula Broodfather',
  wolf: 'Sven Packmaster',
  enderman: 'Voidgloom Seraph',
  blaze: 'Inferno Demonlord',
  vampire: 'Riftstalker Bloodfiend',
};

async function parseJsonSafe(res: Response, contextLabel: string): Promise<any> {
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  const text = await res.text();
  if (!ct.includes('json')) {
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(
        `Không kết nối được proxy ${contextLabel} (máy chủ trả về định dạng không phải JSON).`
      );
    }
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Dữ liệu ${contextLabel} trả về không hợp lệ.`);
  }
}

export function normalizePlayerInput(raw: string): string {
  let clean = raw.trim();
  // Hỗ trợ dán URL EliteSkyblock, SkyCrypt hoặc NameMC
  const eliteMatch = clean.match(/eliteskyblock\.com\/@([^/?#]+)/i);
  if (eliteMatch?.[1]) clean = eliteMatch[1];
  const skycryptMatch = clean.match(/sky\.shiiyu\.moe\/stats\/([^/?#]+)/i);
  if (skycryptMatch?.[1]) clean = skycryptMatch[1];
  const namemcMatch = clean.match(/namemc\.com\/profile\/([^/?#]+)/i);
  if (namemcMatch?.[1]) clean = namemcMatch[1];

  clean = clean.trim().replace(/^@+/, '');
  // EliteSkyblock API chỉ nhận UUID 32 ký tự không có dấu '-'
  if (/^[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}$/.test(clean)) {
    return clean.replace(/-/g, '');
  }
  return clean;
}

async function resolveMojangUuidViaPlayerDb(
  ignOrUuid: string
): Promise<{ rawId: string; username: string } | null> {
  try {
    const res = await fetch(`https://playerdb.co/api/player/minecraft/${encodeURIComponent(ignOrUuid)}`);
    if (!res.ok) return null;
    const json = await res.json();
    const rawId = json?.data?.player?.raw_id;
    const username = json?.data?.player?.username;
    if (json?.success && typeof rawId === 'string' && /^[a-fA-F0-9]{32}$/.test(rawId)) {
      return { rawId, username: typeof username === 'string' ? username : ignOrUuid };
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchPlayerAccount(username: string): Promise<PlayerAccount> {
  const clean = normalizePlayerInput(username);
  if (!clean) throw new Error('Vui lòng nhập Minecraft Username (IGN) hoặc UUID');

  let res = await fetch(`/api/elite/account/${encodeURIComponent(clean)}`);
  if (res.status === 404 && !(res.headers.get('content-type') || '').toLowerCase().includes('json')) {
    throw new Error(
      'Không kết nối được API proxy (/api/elite). Hãy tải lại trang sau khi deploy hoặc chạy bằng npm run dev.'
    );
  }

  let resolvedFromMojang: { rawId: string; username: string } | null = null;

  if (res.status === 404) {
    resolvedFromMojang = await resolveMojangUuidViaPlayerDb(clean);
    if (resolvedFromMojang) {
      res = await fetch(`/api/elite/account/${encodeURIComponent(resolvedFromMojang.rawId)}`);
    }
  }

  if (!res.ok) {
    if (res.status === 404) {
      if (resolvedFromMojang) {
        throw new Error(
          `Đã tìm thấy tài khoản Minecraft "${resolvedFromMojang.username}", nhưng tài khoản này chưa có dữ liệu Hypixel SkyBlock công khai.`
        );
      }
      throw new Error(
        `Không tìm thấy tài khoản Minecraft Java "${clean}". Hãy kiểm tra lại chính tả (tài khoản Cracked/Bedrock không hỗ trợ Hypixel).`
      );
    }
    if (res.status === 429) throw new Error('Elite API đang giới hạn tốc độ, vui lòng thử lại sau vài giây.');
    throw new Error(`Elite API trả lỗi HTTP ${res.status}`);
  }
  const data = await parseJsonSafe(res, 'Elite Account API');
  if (!data?.id) throw new Error(`Không tìm thấy dữ liệu tài khoản cho "${clean}"`);

  const activeProfiles: PlayerProfileSummary[] = (Array.isArray(data.profiles) ? data.profiles : [])
    .filter((p: any) => p && !p.deleted && !p.wasRemoved && p.profileId)
    .map((p: any) => ({
      profileId: String(p.profileId),
      profileName: String(p.profileName || 'Unknown'),
      gameMode: p.gameMode || null,
      selected: Boolean(p.selected),
    }))
    .sort((a: PlayerProfileSummary, b: PlayerProfileSummary) => Number(b.selected) - Number(a.selected))
    .slice(0, 15);

  return {
    uuid: data.id,
    name: data.name || resolvedFromMojang?.username || clean,
    rank: data.playerData?.rank || data.playerData?.packageRank || null,
    guildName: data.playerData?.guildMember?.guild?.name || null,
    avatarUrl: `https://mc-heads.net/avatar/${encodeURIComponent(data.name || clean)}/64`,
    profiles: activeProfiles,
  };
}

export interface ProfileDelta {
  purseBankDiff: number;
  networthDiff: number;
  skyblockXpDiff: number;
  mpDiff: number;
  skillChanges: Array<{ key: string; label: string; xpDiff: number; levelDiff: number }>;
  at: string;
}

export function computeProfileDelta(
  prev: SyncedPlayerProfile | null | undefined,
  next: SyncedPlayerProfile
): ProfileDelta | null {
  if (!prev || prev.uuid !== next.uuid || prev.profileId !== next.profileId) return null;

  const purseBankDiff = (next.purse + next.bankBalance) - (prev.purse + prev.bankBalance);
  const networthDiff = next.networthNormal - prev.networthNormal;
  const skyblockXpDiff = next.skyblockXp - prev.skyblockXp;
  const mpDiff = next.magicalPower - prev.magicalPower;

  const prevSkillMap = new Map(prev.skills.map((s) => [s.key, s]));
  const skillChanges: ProfileDelta['skillChanges'] = [];
  for (const s of next.skills) {
    const old = prevSkillMap.get(s.key);
    if (!old) continue;
    const xpDiff = Math.round(s.xp - old.xp);
    const levelDiff = s.level - old.level;
    if (Math.abs(xpDiff) >= 1 || levelDiff !== 0) {
      skillChanges.push({ key: s.key, label: s.label, xpDiff, levelDiff });
    }
  }

  const hasChange =
    Math.abs(purseBankDiff) >= 1 ||
    Math.abs(networthDiff) >= 1 ||
    skyblockXpDiff !== 0 ||
    mpDiff !== 0 ||
    skillChanges.length > 0;

  if (!hasChange) return null;

  return {
    purseBankDiff,
    networthDiff,
    skyblockXpDiff,
    mpDiff,
    skillChanges,
    at: next.syncedAt,
  };
}

export async function fetchPlayerProfile(
  account: PlayerAccount,
  profileId?: string,
  options?: { fresh?: boolean }
): Promise<SyncedPlayerProfile> {
  const targetProfile = profileId || account.profiles[0]?.profileId || 'selected';
  const freshQuery = options?.fresh ? '?fresh=1' : '';
  const fetchInit: RequestInit | undefined = options?.fresh ? { cache: 'no-store' } : undefined;
  let res = await fetch(
    `/api/elite/profile/${encodeURIComponent(account.uuid)}/${encodeURIComponent(targetProfile)}${freshQuery}`,
    fetchInit
  );

  if (!res.ok && res.status === 404 && !profileId) {
    const fallbackId = targetProfile !== 'selected' ? 'selected' : account.profiles[0]?.profileId;
    if (fallbackId && fallbackId !== targetProfile) {
      res = await fetch(
        `/api/elite/profile/${encodeURIComponent(account.uuid)}/${encodeURIComponent(fallbackId)}${freshQuery}`,
        fetchInit
      );
    }
  }

  if (!res.ok) {
    if (res.status === 404) throw new Error(`Người chơi "${account.name}" chưa có SkyBlock Profile công khai.`);
    if (res.status === 429) throw new Error('Elite API đang giới hạn tốc độ, vui lòng thử lại sau vài giây.');
    throw new Error(`Không tải được SkyBlock Profile (HTTP ${res.status})`);
  }
  const d = await parseJsonSafe(res, 'Elite Profile API');

  const rawLevels = d.stats?.skills?.levels || d.memberData?.skills?.levels || d.skills?.levels || {};
  const skills: PlayerSkillEntry[] = Object.keys(SKILL_LABELS).map((key) => {
    const s = rawLevels[key] || {};
    return {
      key,
      label: SKILL_LABELS[key],
      level: Number(s.level || 0),
      maxLevel: Number(s.maxLevel || 50),
      progress: Number(s.progress || 0),
      xp: Number(s.xp || 0),
    };
  });

  const rawSlayers = d.stats?.slayer?.bosses || d.memberData?.stats?.slayer?.bosses || {};
  const slayers: PlayerSlayerEntry[] = Object.keys(SLAYER_LABELS).map((key) => {
    const sl = rawSlayers[key] || {};
    return {
      key,
      label: SLAYER_LABELS[key],
      level: Number(sl.level || 0),
      maxLevel: Number(sl.maxLevel || 9),
      xp: Number(sl.xp || 0),
    };
  });

  const skyblockXp = Number(d.skyblockXp || 0);
  const skyblockLevel =
    Number(d.stats?.miscStats?.skyblockLevel || d.memberData?.miscStats?.skyblockLevel || 0) ||
    Math.floor(skyblockXp / 100);

  const mining = d.stats?.mining || d.memberData?.mining || {};
  const powder = mining.powder || {};
  const dungeons = d.stats?.dungeons || d.memberData?.stats?.dungeons || {};
  const fairySouls = d.stats?.playerStats?.fairySouls || d.memberData?.playerStats?.fairySouls || {};
  const accBag = d.unparsed?.accessoryBagSettings || {};

  const rawCollections = d.collections ?? d.memberData?.collections;
  const rawCollectionTiers = d.collectionTiers ?? d.memberData?.collectionTiers;
  const parsedCollections = extractNumberRecord(rawCollections);
  const hasCollectionsApi = Boolean(d.api?.collections);
  const collections = hasCollectionsApi
    ? (parsedCollections ?? {})
    : parsedCollections && Object.keys(parsedCollections).length > 0
    ? parsedCollections
    : undefined;
  const collectionTiers = extractNumberRecord(rawCollectionTiers);

  const bestiaryMilestone = Math.max(
    0,
    Math.floor(Number(d.stats?.bestiary?.milestone || d.stats?.bestiary?.claimedMilestone || 0))
  );
  const petScore = Math.max(0, Math.floor(Number(d.stats?.miscStats?.highestPetScore || 0)));
  const rawPetRewards = Array.isArray(d.stats?.miscStats?.unlockedPetScoreRewards)
    ? d.stats.miscStats.unlockedPetScoreRewards
    : [];
  let petScoreMagicFind = 0;
  for (const r of rawPetRewards) {
    const mf = Number(r?.stats?.magic_find || 0);
    if (Number.isFinite(mf) && mf > petScoreMagicFind) petScoreMagicFind = mf;
  }

  const rawTuning = d.stats?.accessories?.tuningSlots?.[0];
  const rawLegacyTuning = d.unparsed?.accessoryBagSettings?.tuning?.slot_0;
  let tuningSlot: PlayerTuningSlot | undefined;
  if (rawTuning && typeof rawTuning === 'object') {
    tuningSlot = {
      health: Number(rawTuning.health || 0),
      defense: Number(rawTuning.defense || 0),
      speed: Number(rawTuning.speed || 0),
      strength: Number(rawTuning.strength || 0),
      criticalDamage: Number(rawTuning.criticalDamage || 0),
      criticalChance: Number(rawTuning.criticalChance || 0),
      intelligence: Number(rawTuning.intelligence || 0),
      attackSpeed: Number(rawTuning.attackSpeed || 0),
    };
  } else if (rawLegacyTuning && typeof rawLegacyTuning === 'object') {
    tuningSlot = {
      health: Number(rawLegacyTuning.health || 0),
      defense: Number(rawLegacyTuning.defense || 0),
      speed: Number(rawLegacyTuning.walk_speed || 0),
      strength: Number(rawLegacyTuning.strength || 0),
      criticalDamage: Number(rawLegacyTuning.critical_damage || 0),
      criticalChance: Number(rawLegacyTuning.critical_chance || 0),
      intelligence: Number(rawLegacyTuning.intelligence || 0),
      attackSpeed: Number(rawLegacyTuning.attack_speed || 0),
    };
  }

  const hotmNodes = extractNumberRecord(d.stats?.mining?.nodes);
  const gardenPlotsUnlocked = Array.isArray(d.garden?.plots) ? d.garden.plots.length : undefined;

  return {
    username: account.name,
    uuid: account.uuid,
    avatarUrl: account.avatarUrl,
    profileId: d.profileId,
    profileName: d.profileName || 'Unknown',
    gameMode: d.gameMode || null,
    skyblockLevel,
    skyblockXp,
    purse: Number(d.purse || 0),
    bankBalance: Number(d.bankBalance || 0),
    networthNormal: Number(d.networth?.normal || 0),
    networthLiquid: Number(d.networth?.liquid || 0),
    cookieBuffActive: Boolean(d.cookieBuffActive),
    magicalPower: Number(accBag.highest_magical_power || 0),
    selectedPower: accBag.selected_power || null,
    skillAverage: Number(d.stats?.skills?.average || d.memberData?.skills?.average || 0),
    skills,
    catacombsLevel: Number(dungeons.catacombsLevel || 0),
    selectedDungeonClass: dungeons.selectedClass || null,
    secretsFound: Number(dungeons.secretsFound || d.unparsed?.dungeons?.secrets || 0),
    slayers,
    hotmLevel: Number(mining.hotmLevel || 1),
    mithrilPowder: Number(powder.mithril?.total || 0),
    gemstonePowder: Number(powder.gemstone?.total || 0),
    glacitePowder: Number(powder.glacite?.total || 0),
    gardenLevel: Number(d.garden?.gardenLevel || 0),
    chocolate: Number(d.chocolateFactory?.totalChocolate || d.memberData?.chocolateFactory?.totalChocolate || 0),
    fairySoulsCollected: Number(fairySouls.collected || 0),
    fairySoulsTotal: Number(fairySouls.total || 242),
    uniqueMinionsCount: Object.keys(d.craftedMinions || {}).length,
    apiFlags: {
      skills: Boolean(d.api?.skills),
      collections: hasCollectionsApi,
      inventories: Boolean(d.api?.inventories),
      museum: Boolean(d.api?.museum),
    },
    collections,
    collectionTiers,
    bestiaryMilestone,
    petScore,
    petScoreMagicFind,
    tuningSlot,
    hotmNodes,
    gardenPlotsUnlocked,
    syncedAt: new Date().toISOString(),
  };
}
