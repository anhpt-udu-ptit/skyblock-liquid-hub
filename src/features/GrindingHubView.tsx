import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  ExternalLink,
  MapPin,
  PawPrint,
  Search,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  SKILL_GLOBAL_TIPS,
  SKILL_GUIDES,
  STAT_GUIDES,
  type SkillCategory,
} from '../data/skillsAndStats';
import { SKILL_DEEP_DETAILS } from '../data/skillDeepDetails';
import {
  COLLECTION_SPEED_GUIDES,
  type CollectionCategory,
  type CollectionPriority,
} from '../data/fastUpgradeGuides';
import { COLLECTION_DEEP_DETAILS } from '../data/collectionDeepDetails';
import { SLAYER_GLOBAL_TIPS, SLAYER_GUIDES } from '../data/slayerGuides';
import {
  AUTOPET_RULES_PRESETS,
  PET_GUIDES,
  PET_LEVELING_METHODS,
  PET_SCORE_MILESTONES,
  SB_LEVEL_MILESTONES,
  SB_XP_CATEGORIES,
  type PetCategory,
} from '../data/petAndLevelGuides';
import { SkillDetailPage } from './grinding/SkillDetailPage';
import { CollectionDetailPage } from './grinding/CollectionDetailPage';
import { ZoneDetailPage } from './grinding/ZoneDetailPage';
import {
  ZONE_CATEGORIES,
  ZONE_COMPLETION_GUIDES,
  type ZoneCategory,
} from '../data/zoneCompletionGuides';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { CustomSelect } from '../components/liquid-glass/CustomSelect';
import { WikiAssetIcon } from '../components/WikiAssetIcon';
import { WikiLinkedText } from '../components/WikiLinkedText';
import type { AssetMap } from '../lib/assetMap';
import type { ElectionData } from '../lib/hypixelApi';
import type { NavTarget } from '../lib/navigation';
import type { SyncedPlayerProfile } from '../lib/playerApi';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';

export type GrindingSubTab = 'skills' | 'collections' | 'slayers' | 'pets' | 'sblevel' | 'zones';

const ZONE_STEPS_STORAGE_KEY = 'skyblock_zone_steps_v1';

interface GrindingHubViewProps {
  activeSubTab: GrindingSubTab;
  detailSlug: string | null;
  onSelectDetail: (slug: string | null) => void;
  assetMap: AssetMap;
  syncedProfile: SyncedPlayerProfile | null;
  election: ElectionData | null;
  onOpenWiki: (target: WikiDrawerTarget) => void;
  onNavigateTab: (target: NavTarget) => void;
}

function fmtCompact(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return Math.floor(n).toLocaleString('en-US');
}

function prioBadgeTone(prio: CollectionPriority): 'SPECIAL' | 'LEGENDARY' | 'INFO' {
  if (prio === 'Bắt buộc') return 'SPECIAL';
  if (prio === 'Rất quan trọng') return 'LEGENDARY';
  return 'INFO';
}

function diffBadgeTone(diff: string): 'F2P' | 'RARE' | 'LEGENDARY' | 'SPECIAL' {
  if (diff.includes('Rất dễ')) return 'F2P';
  if (diff.includes('Dễ')) return 'RARE';
  if (diff.includes('Trung bình')) return 'LEGENDARY';
  return 'SPECIAL';
}

function costEffTone(eff: string): 'F2P' | 'RARE' | 'LEGENDARY' | 'SPECIAL' {
  if (eff === 'Miễn phí') return 'F2P';
  if (eff === 'Siêu rẻ') return 'RARE';
  if (eff === 'Trung bình') return 'LEGENDARY';
  return 'SPECIAL';
}

export function GrindingHubView({
  activeSubTab,
  detailSlug,
  onSelectDetail,
  assetMap,
  syncedProfile,
  election,
  onOpenWiki,
  onNavigateTab,
}: GrindingHubViewProps) {
  const [query, setQuery] = useState('');
  const [copiedCoords, setCopiedCoords] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const [skillCat, setSkillCat] = useState<'ALL' | SkillCategory>('ALL');
  const [showGlobalSkillTips, setShowGlobalSkillTips] = useState(false);
  const [showStatGuides, setShowStatGuides] = useState(false);

  const [colCategory, setColCategory] = useState<'ALL' | CollectionCategory>('ALL');
  const [colPriority, setColPriority] = useState<'ALL' | CollectionPriority>('ALL');

  const [petViewMode, setPetViewMode] = useState<'roster' | 'guides'>('roster');
  const [petCategory, setPetCategory] = useState<'ALL' | PetCategory>('ALL');

  const [showSbMilestones, setShowSbMilestones] = useState(false);
  const [showSlayerTips, setShowSlayerTips] = useState(false);
  const [slayerDetailTab, setSlayerDetailTab] = useState<'tiers' | 'gear' | 'drops'>('tiers');
  const [zoneCat, setZoneCat] = useState<'ALL' | ZoneCategory>('ALL');
  const [completedZoneSteps, setCompletedZoneSteps] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(ZONE_STEPS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return new Set(parsed.filter((item): item is string => typeof item === 'string'));
        }
      }
    } catch {
      // ignore storage errors
    }
    return new Set();
  });

  useEffect(() => {
    try {
      localStorage.setItem(ZONE_STEPS_STORAGE_KEY, JSON.stringify([...completedZoneSteps]));
    } catch {
      // ignore storage errors
    }
  }, [completedZoneSteps]);

  const toggleZoneStep = (stepKey: string) => {
    setCompletedZoneSteps((prev) => {
      const next = new Set(prev);
      if (next.has(stepKey)) next.delete(stepKey);
      else next.add(stepKey);
      return next;
    });
  };

  useEffect(() => {
    setQuery('');
  }, [activeSubTab]);

  useEffect(() => {
    setSlayerDetailTab('tiers');
  }, [detailSlug]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const copyCoords = (coords: string) => {
    Promise.resolve(navigator.clipboard?.writeText(coords)).catch(() => {});
    setCopiedCoords(coords);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedCoords(null);
      copyTimerRef.current = null;
    }, 1500);
  };

  const CoordsCopyChip = ({ coords }: { coords?: string }) => {
    if (!coords) return null;
    return (
      <button
        type="button"
        onClick={() => copyCoords(coords)}
        title="Sao chép tọa độ"
        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-black/40 dark:text-zinc-200 cursor-pointer"
      >
        <span>{coords}</span>
        {copiedCoords === coords ? (
          <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Copy className="h-3 w-3 text-slate-400 dark:text-zinc-400" />
        )}
      </button>
    );
  };

  const q = query.trim().toLowerCase();
  const mayorName = (election?.mayorName || '').toLowerCase();
  const isAatrox = mayorName.includes('aatrox');
  const isDerpy = mayorName.includes('derpy');

  const skillLevelMap = useMemo(() => {
    const map = new Map<string, { level: number; maxLevel: number; progress: number; xp: number }>();
    if (syncedProfile?.skills) {
      for (const s of syncedProfile.skills) {
        map.set(s.key, { level: s.level, maxLevel: s.maxLevel, progress: s.progress, xp: s.xp });
      }
    }
    return map;
  }, [syncedProfile]);

  const slayerLevelMap = useMemo(() => {
    const map = new Map<string, { level: number; maxLevel: number; xp: number }>();
    if (syncedProfile?.slayers) {
      for (const sl of syncedProfile.slayers) {
        map.set(sl.key, { level: sl.level, maxLevel: sl.maxLevel, xp: sl.xp });
      }
    }
    return map;
  }, [syncedProfile]);

  const getCollectionProgress = (apiKey: string, targetTierNum: number, targetAmount: number) => {
    const tier = syncedProfile?.collectionTiers?.[apiKey];
    const amount = syncedProfile?.collections?.[apiKey];
    const hasData = tier !== undefined || amount !== undefined;
    const isDone =
      (tier !== undefined && tier >= targetTierNum) ||
      (amount !== undefined && amount >= targetAmount);
    const pct =
      amount !== undefined
        ? Math.min(100, Math.round((amount / Math.max(1, targetAmount)) * 100))
        : tier !== undefined
        ? Math.min(100, Math.round((tier / Math.max(1, targetTierNum)) * 100))
        : 0;
    return { tier, amount, hasData, isDone, pct };
  };

  // ==================== FULL-PAGE DETAIL ROUTES ====================
  if (activeSubTab === 'zones' && detailSlug) {
    const matched = ZONE_COMPLETION_GUIDES.find((z) => z.id === detailSlug);
    if (matched) {
      return (
        <ZoneDetailPage
          zone={matched}
          completedStepKeys={completedZoneSteps}
          onToggleStep={toggleZoneStep}
          assetMap={assetMap}
          onBack={() => onSelectDetail(null)}
          onSelectZone={(id) => onSelectDetail(id)}
          onOpenWiki={onOpenWiki}
        />
      );
    }
  }

  if (activeSubTab === 'skills' && detailSlug) {
    const matched = SKILL_GUIDES.find((s) => s.key === detailSlug);
    const deep = matched ? SKILL_DEEP_DETAILS[matched.key] : undefined;
    if (matched && deep) {
      return (
        <SkillDetailPage
          skill={matched}
          deep={deep}
          liveSkill={skillLevelMap.get(matched.key)}
          syncedProfile={syncedProfile}
          election={election}
          assetMap={assetMap}
          onBack={() => onSelectDetail(null)}
          onSelectSkill={(key) => onSelectDetail(key)}
          onOpenWiki={onOpenWiki}
          onNavigateTab={onNavigateTab}
        />
      );
    }
  }

  if (activeSubTab === 'collections' && detailSlug) {
    const matched = COLLECTION_SPEED_GUIDES.find((c) => c.id === detailSlug);
    const deep = matched ? COLLECTION_DEEP_DETAILS[matched.id] : undefined;
    if (matched && deep) {
      return (
        <CollectionDetailPage
          collection={matched}
          deep={deep}
          progress={getCollectionProgress(matched.apiKey, matched.targetTierNum, matched.targetAmount)}
          syncedProfile={syncedProfile}
          assetMap={assetMap}
          onBack={() => onSelectDetail(null)}
          onSelectCollection={(id) => onSelectDetail(id)}
          onOpenWiki={onOpenWiki}
        />
      );
    }
  }

  if (activeSubTab === 'slayers' && detailSlug) {
    const sl = SLAYER_GUIDES.find((item) => item.key === detailSlug);
    if (sl) {
      const live = slayerLevelMap.get(sl.key);
      return (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <LiquidGlassButton size="sm" variant="secondary" onClick={() => onSelectDetail(null)}>
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>6 Boss Slayer</span>
              </LiquidGlassButton>
              <div className="hidden md:flex items-center gap-1 text-slate-500 dark:text-zinc-400">
                <span>Cày Cấp</span>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                <button type="button" onClick={() => onSelectDetail(null)} className="hover:text-sky-600 cursor-pointer">
                  Slayer
                </button>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                <span className="font-bold text-slate-900 dark:text-white">{sl.shortName}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-48">
                <CustomSelect
                  value={sl.key}
                  onChange={(v) => onSelectDetail(v)}
                  options={SLAYER_GUIDES.map((item) => ({ value: item.key, label: item.name }))}
                />
              </div>
              <LiquidGlassButton
                size="sm"
                variant="secondary"
                onClick={() => onOpenWiki({ title: sl.wikiTitle, category: 'Slayer' })}
              >
                <span>Wiki</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </LiquidGlassButton>
            </div>
          </div>

          <div className="flex max-w-full items-center gap-1 overflow-x-auto no-scrollbar rounded-2xl border border-slate-200/90 bg-white/90 p-1 shadow-xs dark:border-white/10 dark:bg-[#101520]/90">
            {[
              { id: 'tiers' as const, label: 'Tier & Cách Đánh' },
              { id: 'gear' as const, label: 'Trang Bị 3 Cấp & Autopet' },
              { id: 'drops' as const, label: 'Mở Khóa & RNG Drops' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSlayerDetailTab(t.id)}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  slayerDetailTab === t.id
                    ? 'bg-rose-600 text-white shadow-sm dark:bg-rose-500/30 dark:text-rose-100'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-white/[0.08] dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <LiquidGlassCard variant="elevated" className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-4 lg:flex-row lg:items-start dark:border-white/10">
              <div className="flex items-start gap-4">
                <WikiAssetIcon assetMap={assetMap} name={sl.iconName} size="xl" />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <LiquidGlassBadge label={sl.difficulty} tone={diffBadgeTone(sl.difficulty)} />
                    <LiquidGlassBadge label={sl.island} tone="INFO" />
                    {isAatrox && <LiquidGlassBadge label="AATROX -50% PHÍ & +25% XP" tone="F2P" />}
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                    {sl.name}
                  </h1>
                  <p className="text-sm text-slate-600 dark:text-zinc-300">{sl.subtitle}</p>
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-700 dark:text-zinc-200">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      {sl.spawnLocation}
                    </span>
                    <CoordsCopyChip coords={sl.coords} />
                  </div>
                  <div className="text-xs text-sky-700 dark:text-sky-300">
                    <strong>Mob gọi nhanh nhất:</strong> {sl.bestSpawnMob} • <strong>Mục tiêu:</strong> {sl.recommendedTarget}
                  </div>
                </div>
              </div>
              {live && (
                <div className="w-full shrink-0 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 lg:w-64 dark:border-rose-400/25 dark:bg-rose-500/10">
                  <div className="text-xs font-bold text-rose-900 dark:text-rose-200">Tiến độ {syncedProfile?.username}</div>
                  <div className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                    Lv.{live.level} <span className="text-xs font-normal text-slate-500">/ {sl.maxLevel}</span>
                  </div>
                  <div className="font-mono text-xs text-rose-800 dark:text-rose-300">{fmtCompact(live.xp)} Slayer XP</div>
                </div>
              )}
            </div>

            {slayerDetailTab === 'tiers' && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
                    <Swords className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                    Thông số từng Tier (HP, DPS, Phí & Cơ chế)
                  </h2>
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-[11px] uppercase text-slate-500 dark:bg-white/[0.04] dark:text-zinc-400">
                        <tr>
                          <th className="px-3 py-2.5">Tier</th>
                          <th className="px-3 py-2.5">HP</th>
                          <th className="px-3 py-2.5">DPS</th>
                          <th className="px-3 py-2.5">XP</th>
                          <th className="px-3 py-2.5">Phí thường / Aatrox</th>
                          <th className="px-3 py-2.5">Cơ chế</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80 dark:divide-white/10">
                        {sl.tiers.map((t) => (
                          <tr key={t.tier} className="bg-white dark:bg-transparent">
                            <td className="px-3 py-2.5 font-mono font-bold text-rose-600 dark:text-rose-300">{t.tier}</td>
                            <td className="px-3 py-2.5 font-mono text-slate-800 dark:text-zinc-100">{t.hp}</td>
                            <td className="px-3 py-2.5 font-mono text-slate-700 dark:text-zinc-200">{t.dps}</td>
                            <td className="px-3 py-2.5 font-mono text-emerald-700 dark:text-emerald-300">{t.slayerXp}</td>
                            <td className="px-3 py-2.5 font-mono text-slate-700 dark:text-zinc-300">
                              {t.costNormal} / <span className="text-emerald-700 dark:text-emerald-300">{t.costAatrox}</span>
                            </td>
                            <td className="px-3 py-2.5 text-slate-600 dark:text-zinc-300">{t.mechanics}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs dark:border-emerald-400/20 dark:bg-emerald-500/[0.08]">
                    <h4 className="mb-1.5 font-bold text-emerald-800 dark:text-emerald-200">⚔️ Quy trình đánh boss chuẩn</h4>
                    <ol className="list-decimal space-y-1 pl-4 text-emerald-900 dark:text-emerald-100">
                      {sl.combatSteps.map((st, i) => (
                        <li key={i}>{st}</li>
                      ))}
                    </ol>
                  </div>
                  <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-xs dark:border-rose-400/20 dark:bg-rose-500/[0.08]">
                    <h4 className="mb-1.5 font-bold text-rose-800 dark:text-rose-200">⚠️ Sai lầm cần tránh</h4>
                    <ul className="space-y-1 text-rose-900 dark:text-rose-100">
                      {sl.commonMistakes.map((m, i) => (
                        <li key={i}>• {m}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {slayerDetailTab === 'gear' && (
              <div className="space-y-4">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
                  <Shield className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                  Setup trang bị theo 3 cấp độ
                </h2>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  {sl.gearTiers.map((g) => (
                    <div key={g.stage} className="rounded-xl border border-slate-200 bg-white p-4 text-xs space-y-1.5 dark:border-white/10 dark:bg-black/25">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-slate-900 dark:text-white">{g.stage}</span>
                        <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-300">{g.estSpeed}</span>
                      </div>
                      <div><strong>Vũ khí:</strong> <WikiLinkedText text={g.weapon} onOpenWiki={onOpenWiki} /></div>
                      <div><strong>Giáp:</strong> <WikiLinkedText text={g.armor} onOpenWiki={onOpenWiki} /></div>
                      <div><strong>Pet:</strong> <WikiLinkedText text={g.pet} onOpenWiki={onOpenWiki} /></div>
                      <div><strong>Hỗ trợ:</strong> <WikiLinkedText text={g.utility} onOpenWiki={onOpenWiki} /></div>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-4 text-xs text-violet-950 dark:border-violet-400/20 dark:bg-violet-500/10 dark:text-violet-100">
                  <strong>Autopet Rules khuyên dùng:</strong> {sl.autopetRules.join(' • ')}
                </div>
              </div>
            )}

            {slayerDetailTab === 'drops' && (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs space-y-2 dark:border-white/10 dark:bg-white/[0.03]">
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">🔓 Mốc mở khóa quan trọng</h3>
                  {sl.levelUnlocks.map((u) => (
                    <div key={u.level} className="flex items-start justify-between gap-2 rounded-lg bg-white p-2.5 dark:bg-black/30">
                      <div>
                        <span className="font-mono font-bold text-sky-700 dark:text-sky-300">Lv.{u.level}</span>{' '}
                        <span className="text-[10px] text-slate-500">({u.xpReq})</span>
                        <div className="text-slate-700 dark:text-zinc-200"><WikiLinkedText text={u.reward} onOpenWiki={onOpenWiki} /></div>
                      </div>
                      <LiquidGlassBadge
                        label={u.importance}
                        tone={u.importance === 'Bắt buộc' ? 'SPECIAL' : u.importance === 'Rất tốt' ? 'LEGENDARY' : 'INFO'}
                      />
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-xs space-y-2 dark:border-amber-400/20 dark:bg-amber-500/[0.06]">
                  <h3 className="font-display text-sm font-bold text-amber-900 dark:text-amber-200">💎 RNG Drops đáng giá</h3>
                  {sl.rngDrops.map((d) => (
                    <div key={d.item} className="flex items-start justify-between gap-2 rounded-lg bg-white/90 p-2.5 dark:bg-black/30">
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">
                          {d.item} <span className="font-mono text-[10px] font-normal text-amber-700 dark:text-amber-300">({d.minTier} • {d.dropRate})</span>
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-zinc-300">{d.note}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenWiki({ title: d.wikiTitle })}
                        className="shrink-0 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700 dark:border-white/15 dark:bg-white/5 dark:text-sky-300 cursor-pointer"
                      >
                        Wiki
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </LiquidGlassCard>
        </div>
      );
    }
  }

  if (activeSubTab === 'pets' && detailSlug) {
    const p = PET_GUIDES.find((item) => item.id === detailSlug);
    if (p) {
      return (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <LiquidGlassButton size="sm" variant="secondary" onClick={() => onSelectDetail(null)}>
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{PET_GUIDES.length} Pet Meta</span>
              </LiquidGlassButton>
              <div className="hidden md:flex items-center gap-1 text-slate-500 dark:text-zinc-400">
                <span>Cày Cấp</span>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                <button type="button" onClick={() => onSelectDetail(null)} className="hover:text-sky-600 cursor-pointer">
                  Pet
                </button>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                <span className="font-bold text-slate-900 dark:text-white">{p.name}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-52">
                <CustomSelect
                  value={p.id}
                  onChange={(v) => onSelectDetail(v)}
                  options={PET_GUIDES.map((item) => ({ value: item.id, label: `${item.name} (${item.category})` }))}
                />
              </div>
              <LiquidGlassButton
                size="sm"
                variant="secondary"
                onClick={() => onOpenWiki({ title: p.wikiTitle, category: 'Pet' })}
              >
                <span>Wiki</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </LiquidGlassButton>
            </div>
          </div>

          <LiquidGlassCard variant="elevated" className="p-5 sm:p-6 space-y-5">
            <div className="flex items-start gap-4 border-b border-slate-200/80 pb-4 dark:border-white/10">
              <WikiAssetIcon assetMap={assetMap} name={p.iconName} size="xl" />
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <LiquidGlassBadge label={p.recommendedRarity} tone={p.recommendedRarity.toUpperCase() as any} />
                  <LiquidGlassBadge label={p.category} tone="INFO" />
                  <LiquidGlassBadge label={`Max Lv.${p.maxLevel}`} tone="RARE" />
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">{p.name}</h1>
                <p className="text-sm text-slate-600 dark:text-zinc-300">{p.role}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs space-y-2 dark:border-white/10 dark:bg-black/25">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">✨ Perks & Sức mạnh cốt lõi</h3>
                <ul className="space-y-1.5 text-slate-700 dark:text-zinc-300">
                  {p.keyStatsAndPerks.map((perk, i) => (
                    <li key={i}>• <WikiLinkedText text={perk} onOpenWiki={onOpenWiki} /></li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs space-y-2 dark:border-white/10 dark:bg-black/25">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">📍 Nơi kiếm & tối ưu hóa</h3>
                <div><strong>Cách sở hữu:</strong> <WikiLinkedText text={p.howToGet} onOpenWiki={onOpenWiki} /></div>
                <div><strong>Pet Item tốt nhất:</strong> <WikiLinkedText text={p.bestPetItem} onOpenWiki={onOpenWiki} /></div>
                <div><strong>Cày cấp nhanh nhất:</strong> <WikiLinkedText text={p.fastestLeveling} onOpenWiki={onOpenWiki} /></div>
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-200">
              <strong>💡 Mẹo nâng Kat / Mua thẳng:</strong> {p.katTip}
            </div>
          </LiquidGlassCard>
        </div>
      );
    }
  }

  if (activeSubTab === 'sblevel' && detailSlug) {
    const cat = SB_XP_CATEGORIES.find((item) => item.id === detailSlug);
    if (cat) {
      return (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <LiquidGlassButton size="sm" variant="secondary" onClick={() => onSelectDetail(null)}>
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>10 Nguồn SB XP</span>
              </LiquidGlassButton>
              <div className="hidden md:flex items-center gap-1 text-slate-500 dark:text-zinc-400">
                <span>Cày Cấp</span>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                <button type="button" onClick={() => onSelectDetail(null)} className="hover:text-sky-600 cursor-pointer">
                  SkyBlock Level
                </button>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                <span className="font-bold text-slate-900 dark:text-white">{cat.shortLabel}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="w-48">
                <CustomSelect
                  value={cat.id}
                  onChange={(v) => onSelectDetail(v)}
                  options={SB_XP_CATEGORIES.map((item) => ({ value: item.id, label: item.shortLabel }))}
                />
              </div>
              {cat.quickJumpTab && (
                <LiquidGlassButton size="sm" variant="primary" onClick={() => onNavigateTab(cat.quickJumpTab!)}>
                  <span>Mở mục</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </LiquidGlassButton>
              )}
              <LiquidGlassButton size="sm" variant="secondary" onClick={() => onOpenWiki({ title: cat.wikiTitle })}>
                <span>Wiki</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </LiquidGlassButton>
            </div>
          </div>

          <LiquidGlassCard variant="elevated" className="p-5 sm:p-6 space-y-5">
            <div className="flex items-start gap-4 border-b border-slate-200/80 pb-4 dark:border-white/10">
              <WikiAssetIcon assetMap={assetMap} name={cat.iconName} size="xl" />
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <LiquidGlassBadge label={cat.costEfficiency} tone={costEffTone(cat.costEfficiency)} />
                  <LiquidGlassBadge label={cat.estMaxXp} tone="INFO" />
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">{cat.name}</h1>
                <p className="text-sm text-slate-600 dark:text-zinc-300">{cat.summary}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="text-[10px] font-bold uppercase text-slate-500">Early Game</div>
                <div className="mt-0.5 font-bold text-slate-900 dark:text-white">{cat.stagePriority.early}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="text-[10px] font-bold uppercase text-slate-500">Mid Game</div>
                <div className="mt-0.5 font-bold text-slate-900 dark:text-white">{cat.stagePriority.mid}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="text-[10px] font-bold uppercase text-slate-500">Late / Endgame</div>
                <div className="mt-0.5 font-bold text-slate-900 dark:text-white">{cat.stagePriority.late}</div>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500 dark:bg-white/[0.04] dark:text-zinc-400">
                  <tr>
                    <th className="px-3 py-2.5">Đầu việc lấy XP nhanh & rẻ nhất</th>
                    <th className="px-3 py-2.5">SB XP nhận</th>
                    <th className="px-3 py-2.5">Chi phí / Thời gian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-white/10">
                  {cat.cheapWins.map((w) => (
                    <tr key={w.task} className="bg-white dark:bg-transparent">
                      <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-white">{w.task}</td>
                      <td className="px-3 py-2.5 font-mono font-bold text-emerald-700 dark:text-emerald-300">{w.xpGain}</td>
                      <td className="px-3 py-2.5 text-slate-600 dark:text-zinc-300">{w.costOrTime}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs dark:border-white/10 dark:bg-black/25">
                <h4 className="mb-1.5 font-bold text-slate-900 dark:text-white">📋 Các bước thực hiện</h4>
                <ol className="list-decimal space-y-1.5 pl-4 text-slate-700 dark:text-zinc-300">
                  {cat.fastestSteps.map((st, i) => (
                    <li key={i}><WikiLinkedText text={st} onOpenWiki={onOpenWiki} /></li>
                  ))}
                </ol>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs dark:border-emerald-400/20 dark:bg-emerald-500/[0.08]">
                <h4 className="mb-1.5 font-bold text-emerald-800 dark:text-emerald-200">💡 Mẹo Pro</h4>
                <ul className="space-y-1.5 text-emerald-900 dark:text-emerald-100">
                  {cat.proTips.map((tp, i) => (
                    <li key={i}>• <WikiLinkedText text={tp} onOpenWiki={onOpenWiki} /></li>
                  ))}
                </ul>
              </div>
            </div>
          </LiquidGlassCard>
        </div>
      );
    }
  }

  // ==================== HUB GRIDS ====================
  const filteredSkills = SKILL_GUIDES.filter((s) => {
    if (skillCat !== 'ALL' && s.category !== skillCat) return false;
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.earlyMethod.toLowerCase().includes(q) ||
      s.midLateMethod.toLowerCase().includes(q) ||
      s.xpPerHour.toLowerCase().includes(q)
    );
  });

  const filteredCollections = COLLECTION_SPEED_GUIDES.filter((c) => {
    if (colCategory !== 'ALL' && c.category !== colCategory) return false;
    if (colPriority !== 'ALL' && c.priority !== colPriority) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.keyUnlocks.toLowerCase().includes(q) ||
      c.fastestMethod.toLowerCase().includes(q)
    );
  });

  const filteredPets = PET_GUIDES.filter((p) => {
    if (petCategory !== 'ALL' && p.category !== petCategory) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.role.toLowerCase().includes(q) ||
      p.howToGet.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      {/* 1. SKILLS HUB GRID */}
      {activeSubTab === 'skills' && (
        <>
          <LiquidGlassCard variant="elevated" className="p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <LiquidGlassBadge label="12 Kỹ Năng • Trang Riêng Từng Skill" tone="LEGENDARY" />
                  {isDerpy && <LiquidGlassBadge label="MAYOR DERPY +50% XP!" tone="F2P" />}
                  {syncedProfile && (
                    <LiquidGlassBadge label={`Skill Avg: ${syncedProfile.skillAverage.toFixed(1)}`} tone="RARE" />
                  )}
                </div>
                <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Chọn Kỹ Năng Để Mở Roadmap Chi Tiết
                </h1>
                <p className="mt-0.5 text-sm text-slate-600 dark:text-zinc-300">
                  Nhấn vào bất kỳ Skill nào để mở trang riêng: roadmap từ Lv.0 → Max, vật phẩm cần thiết, quái vật & tài nguyên cần farm.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <LiquidGlassButton
                  size="sm"
                  variant={showGlobalSkillTips ? 'primary' : 'secondary'}
                  onClick={() => setShowGlobalSkillTips((v) => !v)}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>5 Mẹo Wisdom</span>
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showGlobalSkillTips ? 'rotate-180' : ''}`} />
                </LiquidGlassButton>
                <LiquidGlassButton
                  size="sm"
                  variant={showStatGuides ? 'primary' : 'secondary'}
                  onClick={() => setShowStatGuides((v) => !v)}
                >
                  <Shield className="h-3.5 w-3.5" />
                  <span>Chỉ Số Cốt Lõi</span>
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showStatGuides ? 'rotate-180' : ''}`} />
                </LiquidGlassButton>
                <LiquidGlassButton size="sm" variant="accent" onClick={() => onNavigateTab('skillxp')}>
                  <Calculator className="h-3.5 w-3.5" />
                  <span>Tính Giờ XP</span>
                </LiquidGlassButton>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="relative sm:col-span-8">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm Combat, Hunting, Farming, Mining, Fishing..."
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/30 dark:text-white dark:placeholder-zinc-400"
                />
              </div>
              <div className="sm:col-span-4">
                <CustomSelect
                  value={skillCat}
                  onChange={(v) => setSkillCat(v as 'ALL' | SkillCategory)}
                  options={[
                    { value: 'ALL', label: 'Tất cả nhóm Skill (12)' },
                    { value: 'Chiến đấu', label: 'Chiến đấu' },
                    { value: 'Thu thập', label: 'Thu thập (Mining, Farming, Hunting...)' },
                    { value: 'Phép & Chế tạo', label: 'Phép & Chế tạo' },
                    { value: 'Tiện ích & Phụ trợ', label: 'Tiện ích & Phụ trợ' },
                  ]}
                />
              </div>
            </div>
          </LiquidGlassCard>

          {showGlobalSkillTips && (
            <LiquidGlassCard className="p-5">
              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
                {SKILL_GLOBAL_TIPS.map((tip) => (
                  <div key={tip.title} className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs dark:border-amber-400/20 dark:bg-amber-500/[0.07]">
                    <div className="font-bold text-slate-900 dark:text-white">{tip.title}</div>
                    <p className="mt-1 text-slate-700 dark:text-zinc-300"><WikiLinkedText text={tip.detail} onOpenWiki={onOpenWiki} /></p>
                  </div>
                ))}
              </div>
            </LiquidGlassCard>
          )}

          {showStatGuides && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {STAT_GUIDES.map((st) => (
                <LiquidGlassCard key={st.name} className="p-4 text-xs">
                  <div className="font-display text-sm font-bold text-slate-900 dark:text-white">{st.name}</div>
                  <p className="mt-1 text-slate-500 dark:text-zinc-400">{st.meaning}</p>
                </LiquidGlassCard>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredSkills.map((s) => {
              const live = skillLevelMap.get(s.key);
              const pct = live ? Math.min(100, Math.round((live.level / Math.max(1, s.maxLevel)) * 100)) : 0;
              const deepSteps = SKILL_DEEP_DETAILS[s.key]?.detailedRoadmap.length ?? 3;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => onSelectDetail(s.key)}
                  className="m3-surface-interactive group flex flex-col justify-between rounded-2xl p-5 text-left cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <WikiAssetIcon assetMap={assetMap} name={s.iconName} size="md" />
                      <LiquidGlassBadge label={s.difficulty} tone={diffBadgeTone(s.difficulty)} />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-bold text-slate-900 group-hover:text-sky-600 dark:text-white dark:group-hover:text-sky-300">
                        {s.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                        {s.category} • {deepSteps} chặng lộ trình
                      </p>
                    </div>
                    <p className="line-clamp-2 text-xs text-emerald-700 dark:text-emerald-300">{s.statReward}</p>
                    <p className="text-[11px] font-semibold text-sky-700 dark:text-sky-300">⚡ {s.xpPerHour}</p>
                    {live && (
                      <div className="space-y-1">
                        <div className="flex justify-between font-mono text-[11px] font-bold text-slate-700 dark:text-zinc-200">
                          <span>Lv.{live.level}/{s.maxLevel}</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                          <div
                            className={`h-full rounded-full ${live.level >= s.maxLevel ? 'bg-emerald-500' : 'bg-sky-600 dark:bg-sky-400'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-sky-600 dark:border-white/10 dark:text-sky-300">
                    <span>Mở trang lộ trình chi tiết</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* 2. COLLECTIONS HUB GRID */}
      {activeSubTab === 'collections' && (
        <>
          <LiquidGlassCard variant="elevated" className="p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <LiquidGlassBadge label={`${COLLECTION_SPEED_GUIDES.length} Collections • Trang Riêng Từng Mục`} tone="RARE" />
                <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Chọn Collection Để Mở Hướng Dẫn Chi Tiết
                </h1>
                <p className="mt-0.5 text-sm text-slate-600 dark:text-zinc-300">
                  Nhấn vào từng Collection để xem lộ trình Tier 0 → Max, vật phẩm cần chuẩn bị, quái vật/bãi farm & công thức nên craft.
                </p>
              </div>
              {syncedProfile?.totalCollectionTiersUnlocked !== undefined && (
                <div className="shrink-0 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-200">
                  <strong>{syncedProfile.username}:</strong> {syncedProfile.totalCollectionTiersUnlocked} Tiers đã mở
                </div>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="relative sm:col-span-6">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm Redstone, Melon, Mushroom, Iron, Ink Sac..."
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/30 dark:text-white dark:placeholder-zinc-400"
                />
              </div>
              <div className="sm:col-span-3">
                <CustomSelect
                  value={colCategory}
                  onChange={(v) => setColCategory(v as 'ALL' | CollectionCategory)}
                  options={[
                    { value: 'ALL', label: 'Mọi nhóm Collection' },
                    { value: 'Mining', label: 'Mining' },
                    { value: 'Farming', label: 'Farming' },
                    { value: 'Combat', label: 'Combat' },
                    { value: 'Foraging', label: 'Foraging' },
                    { value: 'Fishing', label: 'Fishing' },
                  ]}
                />
              </div>
              <div className="sm:col-span-3">
                <CustomSelect
                  value={colPriority}
                  onChange={(v) => setColPriority(v as 'ALL' | CollectionPriority)}
                  options={[
                    { value: 'ALL', label: 'Mọi độ ưu tiên' },
                    { value: 'Bắt buộc', label: 'Bắt buộc' },
                    { value: 'Rất quan trọng', label: 'Rất quan trọng' },
                    { value: 'Mid-Late', label: 'Mid-Late' },
                  ]}
                />
              </div>
            </div>
          </LiquidGlassCard>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredCollections.map((c) => {
              const prog = getCollectionProgress(c.apiKey, c.targetTierNum, c.targetAmount);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectDetail(c.id)}
                  className="m3-surface-interactive group flex flex-col justify-between rounded-2xl p-5 text-left cursor-pointer"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <WikiAssetIcon assetMap={assetMap} name={c.iconName} size="md" />
                      <div className="flex items-center gap-1">
                        {prog.isDone && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                        <LiquidGlassBadge label={c.priority} tone={prioBadgeTone(c.priority)} />
                      </div>
                    </div>
                    <div>
                      <h2 className="font-display text-base font-bold text-slate-900 group-hover:text-sky-600 dark:text-white dark:group-hover:text-sky-300">
                        {c.name}
                      </h2>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                        {c.category} • {c.targetTier}
                      </p>
                    </div>
                    <p className="line-clamp-2 text-xs text-slate-600 dark:text-zinc-300">{c.keyUnlocks}</p>
                    {prog.hasData && (
                      <div className="space-y-1">
                        <div className="flex justify-between font-mono text-[10px] font-bold text-slate-600 dark:text-zinc-300">
                          <span>{prog.tier !== undefined ? `Tier ${prog.tier}/${c.targetTierNum}` : 'Đã mở'}</span>
                          <span>{prog.pct}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                          <div
                            className={`h-full rounded-full ${prog.isDone ? 'bg-emerald-500' : 'bg-sky-600 dark:bg-sky-400'}`}
                            style={{ width: `${prog.pct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-sky-600 dark:border-white/10 dark:text-sky-300">
                    <span>Xem chi tiết & farm</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* 3. SLAYERS HUB GRID */}
      {activeSubTab === 'slayers' && (
        <>
          <LiquidGlassCard variant="elevated" className="p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <LiquidGlassBadge label="6 Boss Slayer • Trang Riêng Từng Boss" tone="SPECIAL" />
                  {isAatrox && <LiquidGlassBadge label="MAYOR AATROX: -50% PHÍ & +25% XP!" tone="F2P" />}
                </div>
                <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Chọn Boss Slayer Để Mở Hướng Dẫn Chi Tiết
                </h1>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <LiquidGlassButton
                  size="sm"
                  variant={showSlayerTips ? 'primary' : 'secondary'}
                  onClick={() => setShowSlayerTips((v) => !v)}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>5 Mẹo Vàng Slayer</span>
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showSlayerTips ? 'rotate-180' : ''}`} />
                </LiquidGlassButton>
                <LiquidGlassButton size="sm" variant="secondary" onClick={() => onOpenWiki({ title: 'Slayer', category: 'Combat' })}>
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Wiki Slayer</span>
                </LiquidGlassButton>
              </div>
            </div>
            {showSlayerTips && (
              <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-3 xl:grid-cols-5">
                {SLAYER_GLOBAL_TIPS.map((tip) => (
                  <div key={tip.title} className="rounded-xl border border-amber-200 bg-amber-50/70 p-2.5 text-[11px] dark:border-amber-400/20 dark:bg-amber-500/[0.07]">
                    <div className="font-bold text-slate-900 dark:text-white">{tip.title}</div>
                    <p className="mt-0.5 text-slate-700 dark:text-zinc-300">{tip.detail}</p>
                  </div>
                ))}
              </div>
            )}
          </LiquidGlassCard>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SLAYER_GUIDES.map((sl) => {
              const live = slayerLevelMap.get(sl.key);
              const pct = live ? Math.min(100, Math.round((live.level / sl.maxLevel) * 100)) : 0;
              return (
                <button
                  key={sl.key}
                  type="button"
                  onClick={() => onSelectDetail(sl.key)}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white/90 p-5 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-rose-400 hover:shadow-md dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-rose-400/60 dark:hover:bg-white/[0.06] cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <WikiAssetIcon assetMap={assetMap} name={sl.iconName} size="md" />
                      <LiquidGlassBadge label={sl.difficulty} tone={diffBadgeTone(sl.difficulty)} />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-bold text-slate-900 group-hover:text-rose-600 dark:text-white dark:group-hover:text-rose-300">
                        {sl.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">{sl.island} • {sl.tiers.length} Tiers</p>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-300">{sl.recommendedTarget}</p>
                    {live && (
                      <div className="space-y-1">
                        <div className="flex justify-between font-mono text-[11px] font-bold text-slate-700 dark:text-zinc-200">
                          <span>Lv.{live.level}/{sl.maxLevel}</span>
                          <span>{fmtCompact(live.xp)} XP</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                          <div className={`h-full rounded-full ${live.level >= sl.maxLevel ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-rose-600 dark:border-white/10 dark:text-rose-300">
                    <span>Mở trang boss & Gear</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* 4. PETS HUB GRID */}
      {activeSubTab === 'pets' && (
        <>
          <LiquidGlassCard variant="elevated" className="p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <LiquidGlassBadge label={`${PET_GUIDES.length} Pet Meta`} tone="MYTHIC" />
                  {syncedProfile?.petScore !== undefined && (
                    <LiquidGlassBadge
                      label={`Pet Score: ${syncedProfile.petScore}${syncedProfile.petScoreMagicFind ? ` (+${syncedProfile.petScoreMagicFind} MF)` : ''}`}
                      tone="LEGENDARY"
                    />
                  )}
                </div>
                <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Pet Meta, Cày Lv.100/200 & Pet Score
                </h1>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <LiquidGlassButton size="sm" variant={petViewMode === 'roster' ? 'primary' : 'secondary'} onClick={() => setPetViewMode('roster')}>
                  <PawPrint className="h-3.5 w-3.5" />
                  <span>Danh sách {PET_GUIDES.length} Pet</span>
                </LiquidGlassButton>
                <LiquidGlassButton size="sm" variant={petViewMode === 'guides' ? 'primary' : 'secondary'} onClick={() => setPetViewMode('guides')}>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Cày Lv.100/200, Score & Autopet</span>
                </LiquidGlassButton>
              </div>
            </div>

            {petViewMode === 'roster' && (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="relative sm:col-span-8">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Tìm Wolf, Lion, Rabbit, Mooshroom, Silverfish, Golden Dragon..."
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/30 dark:text-white dark:placeholder-zinc-400"
                  />
                </div>
                <div className="sm:col-span-4">
                  <CustomSelect
                    value={petCategory}
                    onChange={(v) => setPetCategory(v as 'ALL' | PetCategory)}
                    options={[
                      { value: 'ALL', label: 'Mọi nhóm Pet' },
                      { value: 'Chiến đấu & Dungeon', label: 'Chiến đấu & Dungeon' },
                      { value: 'Mining', label: 'Mining' },
                      { value: 'Farming', label: 'Farming' },
                      { value: 'Fishing', label: 'Fishing' },
                      { value: 'Foraging & Hunting', label: 'Foraging & Hunting' },
                      { value: 'Phép, May mắn & Endgame', label: 'Phép, May mắn & Endgame' },
                    ]}
                  />
                </div>
              </div>
            )}
          </LiquidGlassCard>

          {petViewMode === 'roster' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredPets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectDetail(p.id)}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white/90 p-5 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-violet-400 hover:shadow-md dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-violet-400/60 dark:hover:bg-white/[0.06] cursor-pointer"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <WikiAssetIcon assetMap={assetMap} name={p.iconName} size="md" />
                      <LiquidGlassBadge label={p.recommendedRarity} tone={p.recommendedRarity.toUpperCase() as any} />
                    </div>
                    <div>
                      <h2 className="font-display text-base font-bold text-slate-900 group-hover:text-violet-600 dark:text-white dark:group-hover:text-violet-300">
                        {p.name}
                      </h2>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400">{p.category} • Max Lv.{p.maxLevel}</p>
                    </div>
                    <p className="line-clamp-2 text-xs text-slate-600 dark:text-zinc-300">{p.role}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-violet-600 dark:border-white/10 dark:text-violet-300">
                    <span>Xem chi tiết Pet</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-5">
              <LiquidGlassCard className="p-5 space-y-3">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
                  <Zap className="h-4 w-4 text-amber-500" /> 6 cách cày Pet lên Lv.100 / Lv.200 nhanh nhất
                </h2>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {PET_LEVELING_METHODS.map((m) => (
                    <div key={m.id} className="rounded-xl border border-slate-200 bg-white p-4 text-xs space-y-1.5 dark:border-white/10 dark:bg-black/25">
                      <div className="font-display text-sm font-bold text-slate-900 dark:text-white">{m.title}</div>
                      <div className="font-mono text-[11px] font-semibold text-sky-700 dark:text-sky-300">⚡ {m.xpPerHour}</div>
                      <div className="text-slate-700 dark:text-zinc-200">{m.setup}</div>
                      <div className="rounded-lg bg-emerald-50 px-2 py-1 text-[11px] text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">💡 {m.proTip}</div>
                    </div>
                  ))}
                </div>
              </LiquidGlassCard>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <LiquidGlassCard className="p-5 lg:col-span-6 space-y-3">
                  <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                    <Trophy className="h-4 w-4 text-amber-500" /> Mốc Pet Score (+Magic Find)
                  </h2>
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-[11px] uppercase text-slate-500 dark:bg-white/[0.04] dark:text-zinc-400">
                        <tr><th className="px-3 py-2">Score</th><th className="px-3 py-2">+MF</th><th className="px-3 py-2">Ghi chú</th></tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80 dark:divide-white/10">
                        {PET_SCORE_MILESTONES.map((ms) => (
                          <tr key={ms.score} className="bg-white dark:bg-transparent">
                            <td className="px-3 py-2 font-mono font-bold text-slate-900 dark:text-white">{ms.score}</td>
                            <td className="px-3 py-2 font-mono font-bold text-sky-700 dark:text-sky-300">+{ms.magicFind} MF</td>
                            <td className="px-3 py-2 text-slate-600 dark:text-zinc-300">{ms.note}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </LiquidGlassCard>

                <LiquidGlassCard className="p-5 lg:col-span-6 space-y-3">
                  <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                    <Award className="h-4 w-4 text-violet-500" /> 5 bộ Autopet Rules mẫu
                  </h2>
                  <div className="space-y-2.5">
                    {AUTOPET_RULES_PRESETS.map((r) => (
                      <div key={r.title} className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs space-y-1 dark:border-white/10 dark:bg-black/25">
                        <div className="font-bold text-slate-900 dark:text-white">{r.title}</div>
                        <div className="font-mono text-[11px] text-violet-700 dark:text-violet-300">{r.trigger}</div>
                        <div className="text-slate-700 dark:text-zinc-200">{r.action}</div>
                      </div>
                    ))}
                  </div>
                </LiquidGlassCard>
              </div>
            </div>
          )}
        </>
      )}

      {/* 5. SKYBLOCK LEVEL HUB GRID */}
      {activeSubTab === 'sblevel' && (
        <>
          <LiquidGlassCard variant="elevated" className="p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <LiquidGlassBadge label="10 Nguồn SB XP • Trang Riêng Từng Nguồn" tone="DIVINE" />
                  {syncedProfile && (
                    <LiquidGlassBadge
                      label={`Lv.${syncedProfile.skyblockLevel} (+${syncedProfile.skyblockLevel * 5} HP • +${Math.floor(syncedProfile.skyblockLevel / 5)} Str)`}
                      tone="F2P"
                    />
                  )}
                </div>
                <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Cẩm Nang Cày SkyBlock Level & SB XP
                </h1>
              </div>
              <LiquidGlassButton size="sm" variant={showSbMilestones ? 'primary' : 'secondary'} onClick={() => setShowSbMilestones((v) => !v)}>
                <Trophy className="h-3.5 w-3.5" />
                <span>Bảng Mốc Level & Prefix</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showSbMilestones ? 'rotate-180' : ''}`} />
              </LiquidGlassButton>
            </div>
          </LiquidGlassCard>

          {showSbMilestones && (
            <LiquidGlassCard className="p-5">
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] uppercase text-slate-500 dark:bg-white/[0.04] dark:text-zinc-400">
                    <tr><th className="px-3 py-2">Level</th><th className="px-3 py-2">Prefix</th><th className="px-3 py-2">Chỉ số nền</th><th className="px-3 py-2">Mở khóa</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 dark:divide-white/10">
                    {SB_LEVEL_MILESTONES.map((ms) => (
                      <tr key={ms.level} className="bg-white dark:bg-transparent">
                        <td className="px-3 py-2 font-mono font-bold text-sky-700 dark:text-sky-300">Lv.{ms.level}</td>
                        <td className="px-3 py-2 font-semibold text-slate-700 dark:text-zinc-200">{ms.colorLabel}</td>
                        <td className="px-3 py-2 font-mono text-emerald-700 dark:text-emerald-300">{ms.bonusStats}</td>
                        <td className="px-3 py-2 text-slate-700 dark:text-zinc-300">{ms.unlocks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </LiquidGlassCard>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {SB_XP_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectDetail(cat.id)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white/90 p-5 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-cyan-400 hover:shadow-md dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-cyan-400/60 dark:hover:bg-white/[0.06] cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <WikiAssetIcon assetMap={assetMap} name={cat.iconName} size="md" />
                    <LiquidGlassBadge label={cat.costEfficiency} tone={costEffTone(cat.costEfficiency)} />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold text-slate-900 group-hover:text-cyan-600 dark:text-white dark:group-hover:text-cyan-300">
                      {cat.shortLabel}
                    </h2>
                    <p className="font-mono text-[11px] font-semibold text-sky-700 dark:text-sky-300">{cat.estMaxXp}</p>
                  </div>
                  <p className="line-clamp-2 text-xs text-slate-600 dark:text-zinc-300">{cat.summary}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-cyan-700 dark:border-white/10 dark:text-cyan-300">
                  <span>Xem đầu việc rẻ nhất</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      {activeSubTab === 'zones' && (
        <>
          <LiquidGlassCard variant="elevated" className="p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <LiquidGlassBadge label={`${ZONE_COMPLETION_GUIDES.length} Khu Vực • 6 Thể Loại`} tone="RARE" />
                  <LiquidGlassBadge label="Cập nhật Bayou 0.22 • Lotus 0.25 • Torrhus 0.27" tone="F2P" />
                </div>
                <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Hướng Dẫn Hoàn Thành Chi Tiết Từng Khu Vực
                </h1>
                <p className="mt-1 text-sm text-slate-600 dark:text-zinc-300">
                  Chọn một khu vực để xem lộ trình từng bước (có tick tiến độ), vật phẩm nên có, NPC, cơ chế đặc thù & mẹo tối ưu.
                </p>
              </div>
              <div className="relative w-full lg:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm Bayou, Lotus, Galatea, Glacite..."
                  className="ui-input w-full rounded-xl py-2 pl-9 pr-3 text-xs"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setZoneCat('ALL')}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  zoneCat === 'ALL'
                    ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-sky-400 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-200'
                }`}
              >
                Tất cả ({ZONE_COMPLETION_GUIDES.length})
              </button>
              {ZONE_CATEGORIES.map((cat) => {
                const count = ZONE_COMPLETION_GUIDES.filter((z) => z.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setZoneCat(cat)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      zoneCat === cat
                        ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-sky-400 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-200'
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>
          </LiquidGlassCard>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {ZONE_COMPLETION_GUIDES.filter((z) => {
              if (zoneCat !== 'ALL' && z.category !== zoneCat) return false;
              if (!q) return true;
              return (
                z.name.toLowerCase().includes(q) ||
                z.subtitle.toLowerCase().includes(q) ||
                z.category.toLowerCase().includes(q) ||
                z.unlockRequirement.toLowerCase().includes(q) ||
                z.requiredItems.some((it) => it.name.toLowerCase().includes(q)) ||
                z.activitiesAndNpcs.some((act) => act.name.toLowerCase().includes(q))
              );
            }).map((z) => {
              const done = z.completionSteps.filter((st) =>
                completedZoneSteps.has(`${z.id}:${st.stepNumber}`)
              ).length;
              const total = z.completionSteps.length;
              const pct = Math.round((done / Math.max(1, total)) * 100);
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => onSelectDetail(z.id)}
                  className="m3-surface-interactive group flex flex-col justify-between rounded-2xl p-5 text-left cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/10">
                        <WikiAssetIcon assetMap={assetMap} name={z.iconName} size="md" />
                      </div>
                      <div className="flex flex-wrap justify-end gap-1">
                        <LiquidGlassBadge label={z.category} tone="INFO" />
                        {z.mcVersionNote && <LiquidGlassBadge label={z.mcVersionNote} tone="MYTHIC" />}
                      </div>
                    </div>

                    <div>
                      <h2 className="font-display text-base font-bold text-slate-900 group-hover:text-sky-600 dark:text-white dark:group-hover:text-sky-300">
                        {z.name}
                      </h2>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-600 dark:text-zinc-300">
                        {z.subtitle}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 px-3 py-2 text-[11px] text-slate-600 dark:border-white/10 dark:bg-black/25 dark:text-zinc-300">
                      <div className="truncate">
                        <span className="font-semibold text-slate-800 dark:text-zinc-200">Mở khóa: </span>
                        {z.unlockRequirement}
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                          Tiến độ: {done}/{total} bước
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-zinc-400">
                          {z.requiredItems.length} vật phẩm nên có
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-sky-700 dark:border-white/10 dark:text-sky-300">
                    <span>Xem hướng dẫn hoàn thành</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
