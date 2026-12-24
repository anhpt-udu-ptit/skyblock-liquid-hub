import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Crown,
  ExternalLink,
  List,
  MapPin,
  Package,
  PawPrint,
  Shield,
  Sparkles,
  Swords,
  Target,
  Zap,
} from 'lucide-react';
import { SKILL_GUIDES, type SkillGuide } from '../../data/skillsAndStats';
import type { SkillDeepDetail } from '../../data/skillDeepDetails';
import { LiquidGlassCard } from '../../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../../components/liquid-glass/LiquidGlassBadge';
import { CustomSelect } from '../../components/liquid-glass/CustomSelect';
import { WikiAssetIcon } from '../../components/WikiAssetIcon';
import { WikiLinkedText } from '../../components/WikiLinkedText';
import type { AssetMap } from '../../lib/assetMap';
import type { ElectionData } from '../../lib/hypixelApi';
import type { NavTarget } from '../../lib/navigation';
import type { SyncedPlayerProfile } from '../../lib/playerApi';
import type { WikiDrawerTarget } from '../../components/liquid-glass/WikiLiveDrawer';

interface SkillDetailPageProps {
  skill: SkillGuide;
  deep: SkillDeepDetail;
  liveSkill?: { level: number; maxLevel: number; progress: number; xp: number };
  syncedProfile: SyncedPlayerProfile | null;
  election: ElectionData | null;
  assetMap: AssetMap;
  onBack: () => void;
  onSelectSkill: (key: string) => void;
  onOpenWiki: (target: WikiDrawerTarget) => void;
  onNavigateTab: (target: NavTarget) => void;
}

type SkillSectionTab = 'roadmap' | 'items' | 'farm' | 'tips';

function fmtCompact(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return Math.floor(n).toLocaleString('en-US');
}

function diffBadgeTone(diff: string): 'F2P' | 'RARE' | 'LEGENDARY' | 'SPECIAL' {
  if (diff.includes('Rất dễ')) return 'F2P';
  if (diff.includes('Dễ')) return 'RARE';
  if (diff.includes('Trung bình')) return 'LEGENDARY';
  return 'SPECIAL';
}

function stageTone(stage: string): 'F2P' | 'RARE' | 'LEGENDARY' | 'MYTHIC' {
  if (stage === 'Early') return 'F2P';
  if (stage === 'Mid') return 'RARE';
  if (stage === 'Late') return 'LEGENDARY';
  return 'MYTHIC';
}

export function SkillDetailPage({
  skill,
  deep,
  liveSkill,
  syncedProfile,
  election,
  assetMap,
  onBack,
  onSelectSkill,
  onOpenWiki,
  onNavigateTab,
}: SkillDetailPageProps) {
  const [activeSection, setActiveSection] = useState<SkillSectionTab>('roadmap');
  const [showAllStages, setShowAllStages] = useState(false);
  const [itemStageFilter, setItemStageFilter] = useState<'ALL' | 'Early' | 'Mid' | 'Late' | 'Endgame'>('ALL');
  const [copiedCoords, setCopiedCoords] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const defaultStageIdx = useMemo(() => {
    if (!liveSkill) return 0;
    const idx = deep.detailedRoadmap.findIndex(
      (s) => liveSkill.level >= s.minLevel && liveSkill.level <= s.maxLevel
    );
    return idx >= 0 ? idx : deep.detailedRoadmap.length - 1;
  }, [deep.detailedRoadmap, liveSkill]);

  const [selectedStageIdx, setSelectedStageIdx] = useState<number>(defaultStageIdx);

  useEffect(() => {
    setActiveSection('roadmap');
    setItemStageFilter('ALL');
    setShowAllStages(false);
    setSelectedStageIdx(defaultStageIdx);
  }, [skill.key, defaultStageIdx]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const copyCoords = (coords: string) => {
    Promise.resolve(navigator.clipboard?.writeText(coords)).catch(() => {});
    setCopiedCoords(coords);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setCopiedCoords(null);
      timerRef.current = null;
    }, 1500);
  };

  const CoordsChip = ({ coords }: { coords?: string }) => {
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

  const filteredItems =
    itemStageFilter === 'ALL'
      ? deep.requiredItems
      : deep.requiredItems.filter((it) => it.stage === itemStageFilter);
  const isDerpy = (election?.mayorName || '').toLowerCase().includes('derpy');
  const pct = liveSkill
    ? Math.min(100, Math.round((liveSkill.level / Math.max(1, skill.maxLevel)) * 100))
    : 0;
  const currentStage =
    deep.detailedRoadmap[Math.min(selectedStageIdx, deep.detailedRoadmap.length - 1)] ||
    deep.detailedRoadmap[0];

  const skillOptions = useMemo(
    () => SKILL_GUIDES.map((s) => ({ value: s.key, label: `${s.name} (Max ${s.maxLevel})` })),
    []
  );

  const tabs: Array<{ id: SkillSectionTab; label: string; count?: number }> = [
    { id: 'roadmap', label: 'Lộ Trình (Lv.0 → Max)', count: deep.detailedRoadmap.length },
    { id: 'items', label: 'Vật Phẩm Cần Thiết', count: deep.requiredItems.length },
    { id: 'farm', label: 'Quái & Thu Thập', count: deep.farmTargets.length },
    { id: 'tips', label: 'Mẹo & Tối Ưu' },
  ];

  const renderStageCard = (
    step: (typeof deep.detailedRoadmap)[number],
    idx: number
  ) => {
    const done = Boolean(liveSkill && liveSkill.level > step.maxLevel);
    const current = Boolean(
      liveSkill && liveSkill.level >= step.minLevel && liveSkill.level <= step.maxLevel
    );
    return (
      <div
        key={step.levelRange}
        className={`rounded-2xl border p-5 space-y-4 ${
          current
            ? 'border-sky-400 bg-sky-50/70 dark:border-sky-400/50 dark:bg-sky-500/10'
            : done
            ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-400/25 dark:bg-emerald-500/[0.06]'
            : 'border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.03]'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold text-white dark:bg-white/15">
                Chặng {idx + 1} • {step.levelRange}
              </span>
              {current && <LiquidGlassBadge label="CHẶNG HIỆN TẠI" tone="RARE" />}
              {done && <LiquidGlassBadge label="ĐÃ XONG" tone="F2P" />}
            </div>
            <h3 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              {step.title}
            </h3>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-zinc-300">{step.goal}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-sky-100 px-2.5 py-1 font-mono text-xs font-bold text-sky-800 dark:bg-sky-500/20 dark:text-sky-200">
            <Zap className="h-3.5 w-3.5" /> {step.xpPerHour}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-zinc-200">
          <span className="inline-flex items-center gap-1 font-semibold">
            <MapPin className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            Bãi cày: {step.location}
          </span>
          <CoordsChip coords={step.coords} />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200/80 bg-white/95 p-4 text-xs lg:col-span-7 dark:border-white/10 dark:bg-black/25">
            <div className="mb-2 font-bold text-slate-900 dark:text-white">Việc cần làm trong chặng này</div>
            <ol className="list-decimal space-y-1.5 pl-4 leading-relaxed text-slate-700 dark:text-zinc-300">
              {step.whatToDo.map((w, i) => (
                <li key={i}><WikiLinkedText text={w} onOpenWiki={onOpenWiki} /></li>
              ))}
            </ol>
          </div>

          <div className="space-y-3 lg:col-span-5">
            <div className="rounded-xl border border-slate-200/80 bg-white/95 p-3.5 text-xs dark:border-white/10 dark:bg-black/25">
              <div className="mb-1.5 font-bold text-sky-800 dark:text-sky-300">🛡️ Trang bị / Pet cần</div>
              <div className="flex flex-wrap gap-1.5">
                {step.requiredGear.map((g) => (
                  <span
                    key={g}
                    className="rounded-lg border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-900 dark:border-sky-400/25 dark:bg-sky-500/15 dark:text-sky-200"
                  >
                    {g}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white/95 p-3.5 text-xs dark:border-white/10 dark:bg-black/25">
              <div className="mb-1.5 font-bold text-rose-700 dark:text-rose-300">⚔️ Quái / Tài nguyên cần farm</div>
              <div className="flex flex-wrap gap-1.5">
                {step.targetsToFarm.map((t) => (
                  <span
                    key={t}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-900 dark:border-rose-400/25 dark:bg-rose-500/15 dark:text-rose-200"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Compact 1-row Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <LiquidGlassButton size="sm" variant="secondary" onClick={onBack}>
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>12 Kỹ Năng</span>
          </LiquidGlassButton>
          <div className="hidden md:flex items-center gap-1 text-slate-500 dark:text-zinc-400">
            <span>Cày Cấp</span>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            <button type="button" onClick={onBack} className="hover:text-sky-600 dark:hover:text-sky-300 cursor-pointer">
              Kỹ Năng
            </button>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            <span className="font-bold text-slate-900 dark:text-white">{skill.name}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-48">
            <CustomSelect
              value={skill.key}
              onChange={onSelectSkill}
              options={skillOptions}
            />
          </div>
          <LiquidGlassButton size="sm" variant="accent" onClick={() => onNavigateTab('skillxp')}>
            <Calculator className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Tính Giờ XP</span>
          </LiquidGlassButton>
          <LiquidGlassButton
            size="sm"
            variant="secondary"
            onClick={() => onOpenWiki({ title: skill.wikiTitle, category: 'Skill' })}
          >
            <span>Wiki</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </LiquidGlassButton>
        </div>
      </div>

      {/* Compact Hero Header */}
      <LiquidGlassCard variant="elevated" className="p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4 min-w-0">
            <WikiAssetIcon assetMap={assetMap} name={skill.iconName} size="lg" />
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <LiquidGlassBadge label={skill.category} tone="RARE" />
                <LiquidGlassBadge label={skill.difficulty} tone={diffBadgeTone(skill.difficulty)} />
                <LiquidGlassBadge label={`Max Lv.${skill.maxLevel}`} tone="INFO" />
                {isDerpy && <LiquidGlassBadge label="DERPY +50% XP" tone="F2P" />}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                {skill.name}
              </h1>
              <p className="max-w-2xl text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                <WikiLinkedText text={deep.overview} onOpenWiki={onOpenWiki} />
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                <span className="font-semibold text-emerald-700 dark:text-emerald-300">🎁 {skill.statReward}</span>
                <span className="font-semibold text-sky-700 dark:text-sky-300">⚡ {skill.xpPerHour}</span>
              </div>
            </div>
          </div>

          {liveSkill && (
            <div className="w-full shrink-0 rounded-2xl border border-sky-200 bg-sky-50/80 p-4 lg:w-64 dark:border-sky-400/25 dark:bg-sky-500/10">
              <div className="flex items-center justify-between text-xs font-bold text-sky-900 dark:text-sky-200">
                <span className="truncate">{syncedProfile?.username}</span>
                <span className="font-mono">{pct}%</span>
              </div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Lv.{liveSkill.level} <span className="text-xs font-normal text-slate-500">/ {skill.maxLevel}</span>
                </span>
                <span className="font-mono text-xs text-sky-800 dark:text-sky-300">{fmtCompact(liveSkill.xp)} XP</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white dark:bg-black/40">
                <div
                  className={`h-full rounded-full ${liveSkill.level >= skill.maxLevel ? 'bg-emerald-500' : 'bg-sky-600 dark:bg-sky-400'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </LiquidGlassCard>

      {/* Clean 4-Tab Bar */}
      <div className="ui-segmented flex max-w-full items-center gap-1 overflow-x-auto no-scrollbar">
        {tabs.map((t) => {
          const active = activeSection === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveSection(t.id)}
              className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-sky-600 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                  : 'text-slate-700 hover:bg-slate-200/70 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white'
              }`}
            >
              <span>{t.label}</span>
              {t.count !== undefined && (
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none ${
                    active ? 'bg-white/25 text-white dark:bg-slate-950/25 dark:text-slate-950' : 'bg-slate-200/80 text-slate-800 dark:bg-white/10 dark:text-slate-200'
                  }`}
                >
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ROADMAP (Stepper + Active Stage + Milestones) */}
      {activeSection === 'roadmap' && (
        <div className="space-y-5">
          <LiquidGlassCard className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                <Target className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                Chọn chặng cấp độ để xem hướng dẫn
              </h2>
              <button
                type="button"
                onClick={() => setShowAllStages((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-black/30 dark:text-zinc-200 cursor-pointer"
              >
                <List className="h-3.5 w-3.5" />
                <span>{showAllStages ? 'Xem từng chặng' : 'Xem tất cả chặng'}</span>
              </button>
            </div>

            {!showAllStages && (
              <>
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {deep.detailedRoadmap.map((st, idx) => {
                    const active = idx === selectedStageIdx;
                    const done = Boolean(liveSkill && liveSkill.level > st.maxLevel);
                    return (
                      <button
                        key={st.levelRange}
                        type="button"
                        onClick={() => setSelectedStageIdx(idx)}
                        className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-all cursor-pointer ${
                          active
                            ? 'border-sky-500 bg-sky-600 text-white shadow-sm'
                            : done
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-200'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200'
                        }`}
                      >
                        <span className="font-mono font-bold">
                          {done && !active ? '✓' : `${idx + 1}.`}
                        </span>
                        <span className="font-semibold">{st.levelRange}</span>
                      </button>
                    );
                  })}
                </div>

                {currentStage && renderStageCard(currentStage, selectedStageIdx)}

                <div className="flex items-center justify-between pt-1">
                  <LiquidGlassButton
                    size="sm"
                    variant="secondary"
                    disabled={selectedStageIdx <= 0}
                    onClick={() => setSelectedStageIdx((i) => Math.max(0, i - 1))}
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Chặng trước</span>
                  </LiquidGlassButton>
                  <span className="font-mono text-xs text-slate-500 dark:text-zinc-400">
                    {selectedStageIdx + 1} / {deep.detailedRoadmap.length}
                  </span>
                  <LiquidGlassButton
                    size="sm"
                    variant="primary"
                    disabled={selectedStageIdx >= deep.detailedRoadmap.length - 1}
                    onClick={() => setSelectedStageIdx((i) => Math.min(deep.detailedRoadmap.length - 1, i + 1))}
                  >
                    <span>Chặng tiếp theo</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </LiquidGlassButton>
                </div>
              </>
            )}

            {showAllStages && (
              <div className="space-y-4">
                {deep.detailedRoadmap.map((st, idx) => renderStageCard(st, idx))}
              </div>
            )}
          </LiquidGlassCard>

          <LiquidGlassCard className="p-5 space-y-3">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
              <Sparkles className="h-4 w-4 text-amber-500" />
              Mốc Level mở khóa quan trọng
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {deep.keyUnlocksByLevel.map((u) => {
                const reached = Boolean(liveSkill && liveSkill.level >= u.level);
                return (
                  <div
                    key={`${u.level}-${u.label}`}
                    className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
                      reached
                        ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-400/35 dark:bg-emerald-500/10'
                        : 'border-slate-200 bg-slate-50/70 dark:border-white/10 dark:bg-white/[0.03]'
                    }`}
                  >
                    {reached ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <span className="mt-0.5 shrink-0 rounded bg-sky-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-800 dark:bg-sky-500/20 dark:text-sky-200">
                        Lv.{u.level}
                      </span>
                    )}
                    <div className="font-medium text-slate-800 dark:text-zinc-100">{u.label}</div>
                  </div>
                );
              })}
            </div>
          </LiquidGlassCard>
        </div>
      )}

      {/* TAB 2: REQUIRED ITEMS */}
      {activeSection === 'items' && (
        <div className="space-y-4">
          <LiquidGlassCard className="p-5 space-y-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
                <Shield className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                Vật phẩm & Trang bị cần thiết
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(['ALL', 'Early', 'Mid', 'Late', 'Endgame'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setItemStageFilter(st)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                      itemStageFilter === st
                        ? 'border-sky-500 bg-sky-600 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-sky-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300'
                    }`}
                  >
                    {st === 'ALL' ? 'Tất cả' : st}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((it) => (
                <div
                  key={it.name}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-xs space-y-2 dark:border-white/10 dark:bg-black/25"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <WikiAssetIcon assetMap={assetMap} name={it.name} size="sm" rounded="lg" />
                        <div className="min-w-0">
                          <div className="truncate font-display text-sm font-bold text-slate-900 dark:text-white">{it.name}</div>
                          <div className="text-[10px] text-slate-500 dark:text-zinc-400">{it.slot}</div>
                        </div>
                      </div>
                      <LiquidGlassBadge label={it.stage} tone={stageTone(it.stage)} />
                    </div>
                    <p className="text-slate-700 dark:text-zinc-300">{it.purpose}</p>
                    <div className="text-[11px] text-slate-600 dark:text-zinc-400">
                      <strong>Cách lấy:</strong> {it.howToGet}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2 dark:border-white/10">
                    <span className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">{it.estCost}</span>
                    <button
                      type="button"
                      onClick={() => onOpenWiki({ title: it.wikiTitle })}
                      className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700 hover:border-sky-400 dark:border-white/15 dark:bg-white/5 dark:text-sky-300 cursor-pointer"
                    >
                      Wiki
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </LiquidGlassCard>

          <LiquidGlassCard className="p-5 space-y-2.5 text-xs">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
              <PawPrint className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              Setup Pet & Enchant khuyên dùng
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div><strong className="text-slate-900 dark:text-white">Pet chính:</strong> <WikiLinkedText text={skill.recommendedPet.main} onOpenWiki={onOpenWiki} /></div>
              <div><strong className="text-slate-900 dark:text-white">Bản tiết kiệm:</strong> <WikiLinkedText text={skill.recommendedPet.budget} onOpenWiki={onOpenWiki} /></div>
              <div><strong className="text-slate-900 dark:text-white">Vật phẩm Pet:</strong> <WikiLinkedText text={skill.recommendedPet.petItem} onOpenWiki={onOpenWiki} /></div>
              <div><strong className="text-slate-900 dark:text-white">Phù phép (Enchant) & Reforge:</strong> <WikiLinkedText text={skill.equipmentAndEnchants.enchantsReforge} onOpenWiki={onOpenWiki} /></div>
            </div>
          </LiquidGlassCard>
        </div>
      )}

      {/* TAB 3: FARM TARGETS & COLLECTIBLE MATERIALS */}
      {activeSection === 'farm' && (
        <div className="space-y-5">
          <LiquidGlassCard className="p-5 space-y-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              <Swords className="h-5 w-5 text-rose-600 dark:text-rose-400" />
              Quái vật, Khối, Cây trồng & Bãi farm
            </h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500 dark:bg-white/[0.04] dark:text-zinc-400">
                  <tr>
                    <th className="px-3 py-2.5">Mục tiêu</th>
                    <th className="px-3 py-2.5">Loại</th>
                    <th className="px-3 py-2.5">Lv</th>
                    <th className="px-3 py-2.5">Vị trí / Tọa độ</th>
                    <th className="px-3 py-2.5">HP / Yêu cầu</th>
                    <th className="px-3 py-2.5">XP / Thưởng</th>
                    <th className="px-3 py-2.5">Vật phẩm rơi</th>
                    <th className="px-3 py-2.5 text-right">Wiki</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-white/10">
                  {deep.farmTargets.map((ft) => (
                    <tr key={ft.name} className="bg-white dark:bg-transparent">
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                          <WikiAssetIcon assetMap={assetMap} name={ft.name} size="xs" rounded="md" />
                          <span>{ft.name}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5"><LiquidGlassBadge label={ft.kind} tone="INFO" /></td>
                      <td className="px-3 py-2.5 font-mono text-slate-700 dark:text-zinc-200">{ft.levelRange}</td>
                      <td className="px-3 py-2.5">
                        <div className="flex flex-wrap items-center gap-1.5 text-slate-700 dark:text-zinc-200">
                          <span>{ft.location}</span>
                          <CoordsChip coords={ft.coords} />
                        </div>
                      </td>
                      <td className="px-3 py-2.5 font-mono text-slate-600 dark:text-zinc-300">{ft.requirementOrHp}</td>
                      <td className="px-3 py-2.5 font-mono font-semibold text-sky-700 dark:text-sky-300">{ft.xpReward}</td>
                      <td className="px-3 py-2.5 text-slate-700 dark:text-zinc-300">{ft.dropsToCollect}</td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenWiki({ title: ft.wikiTitle })}
                          className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700 dark:border-white/15 dark:bg-white/5 dark:text-sky-300 cursor-pointer"
                        >
                          Wiki
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </LiquidGlassCard>

          <LiquidGlassCard className="p-5 space-y-3">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
              <Package className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Vật phẩm & Nguyên liệu cần thu thập
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {deep.collectibleMaterials.map((mat) => (
                <div
                  key={mat.item}
                  className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <div className="flex items-start gap-2.5">
                    <WikiAssetIcon assetMap={assetMap} name={mat.item} size="sm" rounded="lg" />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">{mat.item}</div>
                      <div className="text-[11px] text-slate-600 dark:text-zinc-300"><strong>Nguồn:</strong> {mat.whereFrom}</div>
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-300"><strong>Dùng để:</strong> {mat.purpose}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenWiki({ title: mat.wikiTitle })}
                    className="shrink-0 rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-sky-700 dark:border-white/15 dark:bg-black/40 dark:text-sky-300 cursor-pointer"
                  >
                    Wiki
                  </button>
                </div>
              ))}
            </div>
          </LiquidGlassCard>
        </div>
      )}

      {/* TAB 4: TIPS & OPTIMIZATION */}
      {activeSection === 'tips' && (
        <div className="space-y-4">
          <LiquidGlassCard className="border-amber-200 bg-amber-50/70 p-5 text-xs space-y-2.5 dark:border-amber-400/20 dark:bg-amber-500/10">
            <div className="flex items-center gap-2 font-display text-base font-bold text-amber-900 dark:text-amber-200">
              <Crown className="h-4 w-4" /> Cộng hưởng Mayor & Max Wisdom Stack
            </div>
            <p className="text-amber-950 dark:text-amber-100">
              <WikiLinkedText text={skill.mayorSynergy} onOpenWiki={onOpenWiki} />
            </p>
            <div className="flex flex-wrap gap-1.5">
              {skill.maxWisdomStack.map((ws) => (
                <span
                  key={ws}
                  className="rounded-lg border border-amber-300 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-amber-900 dark:border-amber-400/30 dark:bg-black/30 dark:text-amber-200"
                >
                  {ws}
                </span>
              ))}
            </div>
          </LiquidGlassCard>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <LiquidGlassCard className="border-emerald-200 bg-emerald-50/70 p-5 text-xs dark:border-emerald-400/20 dark:bg-emerald-500/[0.08]">
              <h4 className="mb-2 font-display text-sm font-bold text-emerald-800 dark:text-emerald-200">💡 Mẹo Pro tối ưu XP/giờ</h4>
              <ul className="space-y-1.5 text-emerald-900 dark:text-emerald-100">
                {skill.proTips.map((tip, i) => (
                  <li key={i}>• <WikiLinkedText text={tip} onOpenWiki={onOpenWiki} /></li>
                ))}
              </ul>
            </LiquidGlassCard>
            <LiquidGlassCard className="border-rose-200 bg-rose-50/70 p-5 text-xs dark:border-rose-400/20 dark:bg-rose-500/[0.08]">
              <h4 className="mb-2 flex items-center gap-1 font-display text-sm font-bold text-rose-800 dark:text-rose-200">
                <AlertTriangle className="h-4 w-4" /> Sai lầm thường gặp cần tránh
              </h4>
              <ul className="space-y-1.5 text-rose-900 dark:text-rose-100">
                {skill.commonMistakes.map((m, i) => (
                  <li key={i}>• {m}</li>
                ))}
              </ul>
            </LiquidGlassCard>
          </div>
        </div>
      )}
    </div>
  );
}
