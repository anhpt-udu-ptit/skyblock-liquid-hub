import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  ExternalLink,
  List,
  MapPin,
  Package,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import {
  ZONE_COMPLETION_GUIDES,
  type ZoneCompletionGuide,
  type ZoneRequiredItem,
} from '../../data/zoneCompletionGuides';
import { LiquidGlassCard } from '../../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../../components/liquid-glass/LiquidGlassBadge';
import { CustomSelect } from '../../components/liquid-glass/CustomSelect';
import { WikiAssetIcon } from '../../components/WikiAssetIcon';
import { WikiLinkedText } from '../../components/WikiLinkedText';
import type { AssetMap } from '../../lib/assetMap';
import type { WikiDrawerTarget } from '../../components/liquid-glass/WikiLiveDrawer';

interface ZoneDetailPageProps {
  zone: ZoneCompletionGuide;
  completedStepKeys: Set<string>;
  onToggleStep: (stepKey: string) => void;
  assetMap: AssetMap;
  onBack: () => void;
  onSelectZone: (zoneId: string) => void;
  onOpenWiki: (target: WikiDrawerTarget) => void;
}

type ZoneSectionTab = 'steps' | 'items' | 'activities' | 'tips';
type ItemPriorityFilter = 'ALL' | ZoneRequiredItem['priority'];

function diffBadgeTone(diff: string): 'F2P' | 'RARE' | 'LEGENDARY' | 'SPECIAL' {
  if (diff.includes('Rất dễ')) return 'F2P';
  if (diff.includes('Dễ')) return 'RARE';
  if (diff.includes('Trung bình')) return 'LEGENDARY';
  return 'SPECIAL';
}

function priorityTone(prio: ZoneRequiredItem['priority']): 'SPECIAL' | 'LEGENDARY' | 'MYTHIC' {
  if (prio === 'Bắt buộc') return 'SPECIAL';
  if (prio === 'Khuyên dùng') return 'LEGENDARY';
  return 'MYTHIC';
}

export function ZoneDetailPage({
  zone,
  completedStepKeys,
  onToggleStep,
  assetMap,
  onBack,
  onSelectZone,
  onOpenWiki,
}: ZoneDetailPageProps) {
  const [activeTab, setActiveTab] = useState<ZoneSectionTab>('steps');
  const [selectedStepIdx, setSelectedStepIdx] = useState(0);
  const [showAllSteps, setShowAllSteps] = useState(false);
  const [itemFilter, setItemFilter] = useState<ItemPriorityFilter>('ALL');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setActiveTab('steps');
    setSelectedStepIdx(0);
    setShowAllSteps(false);
    setItemFilter('ALL');
  }, [zone.id]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const copyValue = (value: string) => {
    Promise.resolve(navigator.clipboard?.writeText(value)).catch(() => {});
    setCopiedText(value);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedText(null);
      copyTimerRef.current = null;
    }, 1500);
  };

  const CoordsChip = ({ coords }: { coords?: string }) => {
    if (!coords) return null;
    return (
      <button
        type="button"
        onClick={() => copyValue(coords)}
        title="Sao chép tọa độ"
        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-black/40 dark:text-zinc-200 cursor-pointer"
      >
        <span>{coords}</span>
        {copiedText === coords ? (
          <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Copy className="h-3 w-3 text-slate-400 dark:text-zinc-400" />
        )}
      </button>
    );
  };

  const zoneOptions = useMemo(
    () =>
      ZONE_COMPLETION_GUIDES.map((z) => ({
        value: z.id,
        label: `[${z.category}] ${z.name}`,
      })),
    []
  );

  const doneCount = zone.completionSteps.filter((st) =>
    completedStepKeys.has(`${zone.id}:${st.stepNumber}`)
  ).length;
  const totalSteps = zone.completionSteps.length;
  const progressPct = Math.round((doneCount / Math.max(1, totalSteps)) * 100);

  const currentStep =
    zone.completionSteps[Math.min(selectedStepIdx, totalSteps - 1)] ||
    zone.completionSteps[0];

  const filteredItems =
    itemFilter === 'ALL'
      ? zone.requiredItems
      : zone.requiredItems.filter((it) => it.priority === itemFilter);

  const tabs: Array<{ id: ZoneSectionTab; label: string; count?: number }> = [
    { id: 'steps', label: 'Cách Hoàn Thành', count: totalSteps },
    { id: 'items', label: 'Vật Phẩm Nên Có', count: zone.requiredItems.length },
    { id: 'activities', label: 'NPC, Cơ Chế & Quái', count: zone.activitiesAndNpcs.length },
    { id: 'tips', label: 'Mẹo & Sai Lầm' },
  ];

  const renderStepCard = (step: ZoneCompletionGuide['completionSteps'][number]) => {
    const stepKey = `${zone.id}:${step.stepNumber}`;
    const isDone = completedStepKeys.has(stepKey);

    return (
      <div
        key={step.stepNumber}
        className={`rounded-2xl border p-5 space-y-4 transition ${
          isDone
            ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-400/35 dark:bg-emerald-500/[0.07]'
            : 'border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.03]'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold text-white dark:bg-white/15">
                Bước {step.stepNumber} / {totalSteps}
              </span>
              {isDone && <LiquidGlassBadge label="ĐÃ HOÀN THÀNH" tone="F2P" />}
            </div>
            <h3 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              {step.title}
            </h3>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-zinc-300">{step.goal}</p>
          </div>
          <button
            type="button"
            onClick={() => onToggleStep(stepKey)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              isDone
                ? 'border-emerald-400 bg-emerald-600 text-white hover:bg-emerald-700'
                : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-white/15 dark:bg-black/30 dark:text-zinc-200'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{isDone ? 'Đã xong bước này' : 'Đánh dấu hoàn thành'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-zinc-200">
          <span className="inline-flex items-center gap-1 font-semibold">
            <MapPin className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            Vị trí: {step.location}
          </span>
          <CoordsChip coords={step.coords} />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200/80 bg-white/95 p-4 text-xs lg:col-span-7 dark:border-white/10 dark:bg-black/25">
            <div className="mb-2 font-bold text-slate-900 dark:text-white">Các việc cần làm</div>
            <ol className="list-decimal space-y-1.5 pl-4 leading-relaxed text-slate-700 dark:text-zinc-300">
              {step.tasks.map((t, i) => (
                <li key={i}>
                  <WikiLinkedText text={t} onOpenWiki={onOpenWiki} />
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-3 lg:col-span-5">
            <div className="rounded-xl border border-slate-200/80 bg-white/95 p-3.5 text-xs dark:border-white/10 dark:bg-black/25">
              <div className="mb-1.5 font-bold text-sky-800 dark:text-sky-300">
                Vật phẩm khuyên dùng
              </div>
              <div className="flex flex-wrap gap-1.5">
                {step.recommendedGear.map((g) => (
                  <span
                    key={g}
                    className="rounded-lg border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-900 dark:border-sky-400/25 dark:bg-sky-500/15 dark:text-sky-200"
                  >
                    {g}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5 text-xs dark:border-amber-400/20 dark:bg-amber-500/10">
              <div className="mb-1 font-bold text-amber-800 dark:text-amber-300">Phần thưởng</div>
              <p className="text-amber-900 dark:text-amber-100">{step.rewards}</p>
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
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-white/[0.06] dark:text-zinc-200 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Danh sách Khu Vực</span>
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-slate-500 dark:text-zinc-400">Cày Cấp / Khu Vực</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          <span className="font-bold text-slate-900 dark:text-white">{zone.name}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-60">
            <CustomSelect
              value={zone.id}
              onChange={onSelectZone}
              options={zoneOptions}
            />
          </div>
          <button
            type="button"
            onClick={() => copyValue(zone.warpCommand)}
            title="Sao chép lệnh di chuyển"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-[11px] font-semibold text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-white/[0.06] dark:text-zinc-200 cursor-pointer"
          >
            <span>{zone.warpCommand}</span>
            {copiedText === zone.warpCommand ? (
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-slate-400 dark:text-zinc-400" />
            )}
          </button>
          <LiquidGlassButton
            size="sm"
            variant="ghost"
            onClick={() => onOpenWiki({ title: zone.wikiTitle })}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Wiki</span>
          </LiquidGlassButton>
        </div>
      </div>

      {/* Hero Header */}
      <LiquidGlassCard className="p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/15 dark:bg-white/10">
              <WikiAssetIcon name={zone.iconName} assetMap={assetMap} size="lg" />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <LiquidGlassBadge label={zone.category} tone="INFO" />
                <LiquidGlassBadge label={zone.difficulty} tone={diffBadgeTone(zone.difficulty)} />
                {zone.mcVersionNote && (
                  <LiquidGlassBadge label={zone.mcVersionNote} tone="MYTHIC" />
                )}
              </div>
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {zone.name}
              </h1>
              <p className="text-sm text-slate-600 dark:text-zinc-300">{zone.subtitle}</p>
            </div>
          </div>

          <div className="w-full max-w-xs rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-white/10 dark:bg-black/25">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-600 dark:text-zinc-300">Tiến độ hoàn thành</span>
              <span className="font-mono text-emerald-700 dark:text-emerald-300">
                {doneCount}/{totalSteps} bước ({progressPct}%)
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="mt-2 text-[11px] text-slate-500 dark:text-zinc-400">
              Mở khóa: <span className="font-semibold text-slate-700 dark:text-zinc-200">{zone.unlockRequirement}</span>
            </div>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-zinc-300">
          {zone.overview}
        </p>

        {zone.statCapNote && (
          <div className="mt-3 rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2 text-xs font-medium text-sky-900 dark:border-sky-400/25 dark:bg-sky-500/10 dark:text-sky-200">
            {zone.statCapNote}
          </div>
        )}

        <div className="mt-4 border-t border-slate-200/80 pt-3.5 dark:border-white/10">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-zinc-200">
            <Target className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Tiêu chí hoàn thành 100% khu vực</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {zone.completionCriteria.map((c, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300"
              >
                <Check className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{c}</span>
              </span>
            ))}
          </div>
        </div>
      </LiquidGlassCard>

      {/* Internal Section Tabs */}
      <div className="ui-segmented flex flex-wrap items-center gap-1">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                active
                  ? 'bg-sky-600 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                  : 'text-slate-700 hover:bg-slate-200/70 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                    active
                      ? 'bg-white/25 text-white dark:bg-slate-950/25 dark:text-slate-950'
                      : 'bg-slate-200/80 text-slate-800 dark:bg-white/10 dark:text-slate-200'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Completion Steps */}
      {activeTab === 'steps' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {zone.completionSteps.map((st, idx) => {
                const isDone = completedStepKeys.has(`${zone.id}:${st.stepNumber}`);
                const isCurrent = !showAllSteps && idx === selectedStepIdx;
                return (
                  <button
                    key={st.stepNumber}
                    type="button"
                    onClick={() => {
                      setShowAllSteps(false);
                      setSelectedStepIdx(idx);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                      isCurrent
                        ? 'border-sky-500 bg-sky-50 text-sky-800 dark:border-sky-400/60 dark:bg-sky-500/20 dark:text-sky-200'
                        : isDone
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-200'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300'
                    }`}
                  >
                    {isDone && <Check className="h-3.5 w-3.5" />}
                    <span>Bước {st.stepNumber}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowAllSteps((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-white/[0.05] dark:text-zinc-200 cursor-pointer"
            >
              <List className="h-3.5 w-3.5" />
              <span>{showAllSteps ? 'Thu gọn từng bước' : 'Xem tất cả bước'}</span>
            </button>
          </div>

          {showAllSteps ? (
            <div className="space-y-4">
              {zone.completionSteps.map((st) => renderStepCard(st))}
            </div>
          ) : (
            currentStep && renderStepCard(currentStep)
          )}
        </div>
      )}

      {/* Tab 2: Required Items */}
      {activeTab === 'items' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <Package className="mr-1 h-4 w-4 text-sky-600 dark:text-sky-400" />
            {(['ALL', 'Bắt buộc', 'Khuyên dùng', 'Tối ưu / Endgame'] as ItemPriorityFilter[]).map(
              (f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setItemFilter(f)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    itemFilter === f
                      ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-sky-400 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-200'
                  }`}
                >
                  {f === 'ALL' ? `Tất cả (${zone.requiredItems.length})` : f}
                </button>
              )
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredItems.map((it) => (
              <LiquidGlassCard key={it.name} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/10">
                      <WikiAssetIcon name={it.name} assetMap={assetMap} size="md" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white">{it.name}</h4>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400">{it.slot}</div>
                    </div>
                  </div>
                  <LiquidGlassBadge label={it.priority} tone={priorityTone(it.priority)} />
                </div>

                <p className="text-xs leading-relaxed text-slate-700 dark:text-zinc-300">
                  {it.purpose}
                </p>

                <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-2.5 text-[11px] space-y-1 dark:border-white/10 dark:bg-black/25">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-zinc-200">Cách lấy: </span>
                    <span className="text-slate-600 dark:text-zinc-300">{it.howToGet}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                      Ước tính: {it.estCost}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenWiki({ title: it.wikiTitle })}
                      className="inline-flex items-center gap-1 font-semibold text-sky-600 hover:underline dark:text-sky-400 cursor-pointer"
                    >
                      <span>Wiki</span>
                      <ExternalLink className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </LiquidGlassCard>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: NPCs, Mechanics & Mobs */}
      {activeTab === 'activities' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {zone.activitiesAndNpcs.map((act) => (
            <LiquidGlassCard key={act.name} className="p-4 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                  <h4 className="font-bold text-slate-900 dark:text-white">{act.name}</h4>
                </div>
                <div className="flex items-center gap-1.5">
                  <CoordsChip coords={act.coords} />
                  <LiquidGlassBadge label={act.kind} tone="INFO" />
                </div>
              </div>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-zinc-300">
                <WikiLinkedText text={act.description} onOpenWiki={onOpenWiki} />
              </p>
              <div className="flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2 text-[11px] dark:border-white/10">
                <span className="text-emerald-700 dark:text-emerald-300 font-medium">
                  Thưởng / Drop: {act.notableDropsOrRewards}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenWiki({ title: act.wikiTitle })}
                  className="inline-flex shrink-0 items-center gap-1 font-semibold text-sky-600 hover:underline dark:text-sky-400 cursor-pointer"
                >
                  <span>Wiki</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              </div>
            </LiquidGlassCard>
          ))}
        </div>
      )}

      {/* Tab 4: Tips & Common Mistakes */}
      {activeTab === 'tips' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <LiquidGlassCard className="p-5 space-y-3 border-emerald-200 dark:border-emerald-400/25">
            <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-300">
              <Sparkles className="h-4 w-4" />
              <span>Mẹo tối ưu</span>
            </div>
            <ul className="list-disc space-y-2 pl-4 text-xs leading-relaxed text-slate-700 dark:text-zinc-300">
              {zone.proTips.map((tip, i) => (
                <li key={i}>
                  <WikiLinkedText text={tip} onOpenWiki={onOpenWiki} />
                </li>
              ))}
            </ul>
          </LiquidGlassCard>

          <LiquidGlassCard className="p-5 space-y-3 border-rose-200 dark:border-rose-400/25">
            <div className="flex items-center gap-2 font-bold text-rose-800 dark:text-rose-300">
              <AlertTriangle className="h-4 w-4" />
              <span>Sai lầm cần tránh</span>
            </div>
            <ul className="list-disc space-y-2 pl-4 text-xs leading-relaxed text-slate-700 dark:text-zinc-300">
              {zone.commonMistakes.map((m, i) => (
                <li key={i}>
                  <WikiLinkedText text={m} onOpenWiki={onOpenWiki} />
                </li>
              ))}
            </ul>
          </LiquidGlassCard>
        </div>
      )}
    </div>
  );
}
