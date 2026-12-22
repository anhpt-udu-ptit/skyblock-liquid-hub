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
  coopBank?: number;
  personalBank?: number;
  networthNormal: number;
  networthLiquid: number;
  cookieBuffActive: boolean;
  magicalPower: number;
  selectedPower: string | null;
  skillAverage: number;
  skills: PlayerSkillEntry[];
  catacombsLevel: number;
  selectedDungeonClass: string | null;
  dungeonClasses?: Record<string, number>;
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
  totalCollectionTiersUnlocked?: number;
  bestiaryMilestone?: number;
  petScore?: number;
  petScoreMagicFind?: number;
  activePet?: { type: string; tier: string; level: number; heldItem: string | null } | null;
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

function sanitizeProfileHint(raw: string | undefined | null): string | null {
  if (!raw) return null;
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    decoded = raw;
  }
  const clean = decoded.trim().replace(/[^a-zA-Z0-9_-]/g, '');
  if (!clean || clean.toLowerCase() === 'selected') return null;
  return clean;
}

export function parsePlayerAndProfileInput(raw: string): { ign: string; profileHint: string | null } {
  const trimmed = raw.trim();
  if (!trimmed) return { ign: '', profileHint: null };

  const eliteMatch = trimmed.match(/eliteskyblock\.com\/@([^/?#]+)(?:\/([^/?#]+))?/i);
  if (eliteMatch?.[1]) {
    return {
      ign: normalizePlayerInput(eliteMatch[1]),
      profileHint: sanitizeProfileHint(eliteMatch[2]),
    };
  }
  const skycryptMatch = trimmed.match(/sky\.shiiyu\.moe\/stats\/([^/?#]+)(?:\/([^/?#]+))?/i);
  if (skycryptMatch?.[1]) {
    return {
      ign: normalizePlayerInput(skycryptMatch[1]),
      profileHint: sanitizeProfileHint(skycryptMatch[2]),
    };
  }
  const parenMatch = trimmed.match(/^@?([a-zA-Z0-9_-]{1,36})\s*\(([^)]+)\)$/);
  if (parenMatch) {
    return {
      ign: normalizePlayerInput(parenMatch[1]),
      profileHint: sanitizeProfileHint(parenMatch[2]),
    };
  }
  const slashMatch = trimmed.match(/^@?([a-zA-Z0-9_-]{1,36})\s*[/:]\s*([a-zA-Z0-9_-]{1,36})$/);
  if (slashMatch) {
    return {
      ign: normalizePlayerInput(slashMatch[1]),
      profileHint: sanitizeProfileHint(slashMatch[2]),
    };
  }

  return { ign: normalizePlayerInput(trimmed), profileHint: null };
}

export function resolveMatchingProfileId(
  account: PlayerAccount,
  profileHint?: string | null
): string | undefined {
  const clean = sanitizeProfileHint(profileHint);
  if (!clean) return undefined;
  const lower = clean.toLowerCase();
  const matched = account.profiles.find(
    (p) => p.profileId.toLowerCase() === lower || p.profileName.toLowerCase() === lower
  );
  return matched?.profileId;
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
  catacombsDiff?: number;
  collectionTierDiff?: number;
  slayerXpDiff?: number;
  powderDiff?: number;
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
  const catacombsDiff = next.catacombsLevel - prev.catacombsLevel;

  const prevColTiers =
    prev.totalCollectionTiersUnlocked ??
    Object.values(prev.collectionTiers ?? {}).reduce((a, b) => a + b, 0);
  const nextColTiers =
    next.totalCollectionTiersUnlocked ??
    Object.values(next.collectionTiers ?? {}).reduce((a, b) => a + b, 0);
  const collectionTierDiff = nextColTiers - prevColTiers;

  const prevSlayerXp = prev.slayers.reduce((a, s) => a + (s.xp || 0), 0);
  const nextSlayerXp = next.slayers.reduce((a, s) => a + (s.xp || 0), 0);
  const slayerXpDiff = Math.round(nextSlayerXp - prevSlayerXp);

  const prevPowder = (prev.mithrilPowder || 0) + (prev.gemstonePowder || 0) + (prev.glacitePowder || 0);
  const nextPowder = (next.mithrilPowder || 0) + (next.gemstonePowder || 0) + (next.glacitePowder || 0);
  const powderDiff = Math.round(nextPowder - prevPowder);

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
    catacombsDiff !== 0 ||
    collectionTierDiff !== 0 ||
    Math.abs(slayerXpDiff) >= 1 ||
    Math.abs(powderDiff) >= 100 ||
    skillChanges.length > 0;

  if (!hasChange) return null;

  return {
    purseBankDiff,
    networthDiff,
    skyblockXpDiff,
    mpDiff,
    catacombsDiff: catacombsDiff !== 0 ? catacombsDiff : undefined,
    collectionTierDiff: collectionTierDiff !== 0 ? collectionTierDiff : undefined,
    slayerXpDiff: Math.abs(slayerXpDiff) >= 1 ? slayerXpDiff : undefined,
    powderDiff: Math.abs(powderDiff) >= 100 ? powderDiff : undefined,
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

  const coopBank = Number(d.bankBalance || 0);
  const personalBank = Number(d.personalBank || 0);
  const totalBank = coopBank + personalBank;

  const rawActivePet = Array.isArray(d.pets) ? d.pets.find((p: any) => p && p.active) : null;
  const activePet: SyncedPlayerProfile['activePet'] = rawActivePet
    ? {
        type: String(rawActivePet.type || 'UNKNOWN'),
        tier: String(rawActivePet.tier || 'COMMON'),
        level: Math.max(1, Math.floor(Number(rawActivePet.level || 1))),
        heldItem: rawActivePet.heldItem ? String(rawActivePet.heldItem) : null,
      }
    : null;

  const rawClassLevels = dungeons.classLevels;
  const dungeonClasses: Record<string, number> | undefined =
    rawClassLevels && typeof rawClassLevels === 'object'
      ? (['archer', 'berserk', 'mage', 'tank', 'healer'].reduce((acc, cls) => {
          const entry = rawClassLevels[cls];
          const lv = Math.floor(Number(entry?.level ?? entry ?? 0));
          if (Number.isFinite(lv) && lv >= 0) acc[cls] = lv;
          return acc;
        }, {} as Record<string, number>))
      : undefined;

  const totalCollectionTiersUnlocked = collectionTiers
    ? Object.values(collectionTiers).reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0)
    : undefined;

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
    bankBalance: totalBank,
    coopBank,
    personalBank,
    networthNormal: Number(d.networth?.normal || 0),
    networthLiquid: Number(d.networth?.liquid || 0),
    cookieBuffActive: Boolean(d.cookieBuffActive),
    magicalPower: Number(accBag.highest_magical_power || 0),
    selectedPower: accBag.selected_power || null,
    skillAverage: Number(d.stats?.skills?.average || d.memberData?.skills?.average || 0),
    skills,
    catacombsLevel: Number(dungeons.catacombsLevel || 0),
    selectedDungeonClass: dungeons.selectedClass || null,
    dungeonClasses,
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
    totalCollectionTiersUnlocked,
    bestiaryMilestone,
    petScore,
    petScoreMagicFind,
    activePet,
    tuningSlot,
    hotmNodes,
    gardenPlotsUnlocked,
    syncedAt: new Date().toISOString(),
  };
}

// ============================================================
// Recent Accounts, Sync Activity Feed & Auto Roadmap Inference
// ============================================================

export interface RecentSyncedAccount {
  uuid: string;
  name: string;
  avatarUrl: string;
  lastProfileId: string;
  lastProfileName: string;
  skyblockLevel: number;
  syncedAt: string;
}

export interface SyncHistoryEntry {
  id: string;
  username: string;
  profileName: string;
  at: string;
  summary: string;
  hasDelta: boolean;
}

const RECENT_ACCOUNTS_KEY = 'skyblock_recent_players_v1';
const SYNC_HISTORY_KEY = 'skyblock_sync_history_v1';
const MAX_RECENT_ACCOUNTS = 5;
const MAX_SYNC_HISTORY = 10;

function hasBrowserStorage(): boolean {
  try {
    return typeof window !== 'undefined' && Boolean(window.localStorage);
  } catch {
    return false;
  }
}

export function loadRecentAccounts(): RecentSyncedAccount[] {
  if (!hasBrowserStorage()) return [];
  try {
    const raw = window.localStorage.getItem(RECENT_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((x) => x && typeof x.uuid === 'string' && typeof x.name === 'string')
      .slice(0, MAX_RECENT_ACCOUNTS);
  } catch {
    return [];
  }
}

export function saveRecentAccount(account: PlayerAccount, profile: SyncedPlayerProfile): RecentSyncedAccount[] {
  const entry: RecentSyncedAccount = {
    uuid: account.uuid,
    name: account.name,
    avatarUrl: account.avatarUrl,
    lastProfileId: profile.profileId,
    lastProfileName: profile.profileName,
    skyblockLevel: profile.skyblockLevel,
    syncedAt: profile.syncedAt,
  };
  const next = [entry, ...loadRecentAccounts().filter((r) => r.uuid !== account.uuid)].slice(
    0,
    MAX_RECENT_ACCOUNTS
  );
  if (hasBrowserStorage()) {
    try {
      window.localStorage.setItem(RECENT_ACCOUNTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}

export function removeRecentAccount(uuid: string): RecentSyncedAccount[] {
  const next = loadRecentAccounts().filter((r) => r.uuid !== uuid);
  if (hasBrowserStorage()) {
    try {
      window.localStorage.setItem(RECENT_ACCOUNTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}

function fmtShortNum(n: number): string {
  const abs = Math.abs(n);
  const sign = n >= 0 ? '+' : '-';
  if (abs >= 1_000_000_000) return `${sign}${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${(abs / 1_000).toFixed(0)}k`;
  return `${sign}${Math.round(abs)}`;
}

export function loadSyncHistory(): SyncHistoryEntry[] {
  if (!hasBrowserStorage()) return [];
  try {
    const raw = window.localStorage.getItem(SYNC_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((x) => x && typeof x.id === 'string' && typeof x.summary === 'string')
      .slice(0, MAX_SYNC_HISTORY);
  } catch {
    return [];
  }
}

export function appendSyncHistory(
  profile: SyncedPlayerProfile,
  delta: ProfileDelta | null
): SyncHistoryEntry[] {
  const parts: string[] = [];
  if (delta) {
    if (Math.abs(delta.purseBankDiff) >= 1) parts.push(`${fmtShortNum(delta.purseBankDiff)} coins`);
    if (delta.mpDiff !== 0) parts.push(`${fmtShortNum(delta.mpDiff)} MP`);
    if (delta.skyblockXpDiff !== 0) parts.push(`${fmtShortNum(delta.skyblockXpDiff)} SB XP`);
    if (delta.catacombsDiff) parts.push(`${fmtShortNum(delta.catacombsDiff)} Cata`);
    if (delta.collectionTierDiff) parts.push(`${fmtShortNum(delta.collectionTierDiff)} Col`);
    if (delta.powderDiff) parts.push(`${fmtShortNum(delta.powderDiff)} Powder`);
    if (delta.skillChanges.length > 0) {
      const top = delta.skillChanges[0];
      parts.push(`${fmtShortNum(top.xpDiff)} ${top.label} XP`);
    }
  }
  const entry: SyncHistoryEntry = {
    id: `${profile.profileId}-${Date.now()}`,
    username: profile.username,
    profileName: profile.profileName,
    at: profile.syncedAt,
    summary: parts.length > 0 ? parts.slice(0, 3).join(' • ') : 'Đã đồng bộ chỉ số mới nhất (không đổi)',
    hasDelta: parts.length > 0,
  };
  const next = [entry, ...loadSyncHistory()].slice(0, MAX_SYNC_HISTORY);
  if (hasBrowserStorage()) {
    try {
      window.localStorage.setItem(SYNC_HISTORY_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}

export function inferCompletedRoadmapIds(profile: SyncedPlayerProfile | null | undefined): string[] {
  if (!profile) return [];
  const sk = (k: string) => profile.skills.find((s) => s.key.toLowerCase() === k)?.level ?? 0;
  const sl = (k: string) => profile.slayers.find((s) => s.key.toLowerCase() === k)?.level ?? 0;
  const nw = profile.networthNormal || profile.purse + profile.bankBalance;
  const colTier = (k: string) => profile.collectionTiers?.[k.toUpperCase()] ?? 0;
  const ids: string[] = [];

  // Starter (st-1..5)
  if (profile.skyblockLevel >= 5 || sk('mining') >= 5) ids.push('st-1');
  if (sk('foraging') >= 5 || sk('farming') >= 5 || profile.skyblockLevel >= 8) ids.push('st-2');
  if (sk('combat') >= 8 || profile.skyblockLevel >= 10) ids.push('st-3');
  if (profile.uniqueMinionsCount >= 5 || colTier('REDSTONE') >= 2) ids.push('st-4');
  if (profile.fairySoulsCollected >= 25 || profile.skyblockLevel >= 12) ids.push('st-5');

  // Early (eg-1..5)
  if (sk('combat') >= 12 && (sk('farming') >= 10 || sk('mining') >= 12)) ids.push('eg-1');
  if (sk('combat') >= 15 || profile.magicalPower >= 100) ids.push('eg-2');
  if (profile.gardenLevel >= 2 || sk('farming') >= 15) ids.push('eg-3');
  if (sk('mining') >= 15 || profile.hotmLevel >= 2) ids.push('eg-4');
  if (profile.magicalPower >= 140 || profile.uniqueMinionsCount >= 10) ids.push('eg-5');

  // Early-Mid (em-1..4)
  if (sk('combat') >= 18 || profile.catacombsLevel >= 5) ids.push('em-1');
  if (sl('zombie') >= 3 && sl('spider') >= 3 && sl('wolf') >= 3) ids.push('em-2');
  if (profile.hotmLevel >= 3 || sk('mining') >= 20) ids.push('em-3');
  if (profile.magicalPower >= 250 || profile.fairySoulsCollected >= 120) ids.push('em-4');

  // Mid (mg-1..4)
  if (profile.catacombsLevel >= 18 || nw >= 50_000_000) ids.push('mg-1');
  if (profile.catacombsLevel >= 24 || profile.secretsFound >= 1000) ids.push('mg-2');
  if (profile.hotmLevel >= 6 || profile.gardenLevel >= 8) ids.push('mg-3');
  if (sl('enderman') >= 5 || profile.magicalPower >= 450) ids.push('mg-4');

  // Late (lg-1..4)
  if (profile.catacombsLevel >= 30 || nw >= 500_000_000) ids.push('lg-1');
  if (profile.hotmLevel >= 7 && (profile.mithrilPowder >= 2_000_000 || profile.gemstonePowder >= 2_000_000)) {
    ids.push('lg-2');
  }
  if (profile.magicalPower >= 700 || profile.skyblockLevel >= 180) ids.push('lg-3');
  if (sl('enderman') >= 7 || sl('blaze') >= 3) ids.push('lg-4');

  // Endgame (end-1..3)
  if (profile.catacombsLevel >= 36 || nw >= 2_000_000_000) ids.push('end-1');
  if (profile.magicalPower >= 1000 || profile.skyblockLevel >= 260) ids.push('end-2');
  if (profile.skyblockLevel >= 320 || profile.skillAverage >= 50) ids.push('end-3');

  return ids;
}
