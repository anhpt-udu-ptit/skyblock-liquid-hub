import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Hammer,
  Layers,
  List,
  MapPin,
  Shield,
  Swords,
  Target,
} from 'lucide-react';
import { COLLECTION_SPEED_GUIDES, type CollectionSpeedGuide } from '../../data/fastUpgradeGuides';
import type { CollectionDeepDetail } from '../../data/collectionDeepDetails';
import { LiquidGlassCard } from '../../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../../components/liquid-glass/LiquidGlassBadge';
import { CustomSelect } from '../../components/liquid-glass/CustomSelect';
import { WikiAssetIcon } from '../../components/WikiAssetIcon';
import { WikiLinkedText } from '../../components/WikiLinkedText';
import type { AssetMap } from '../../lib/assetMap';
import type { SyncedPlayerProfile } from '../../lib/playerApi';
import type { WikiDrawerTarget } from '../../components/liquid-glass/WikiLiveDrawer';

interface CollectionDetailPageProps {
  collection: CollectionSpeedGuide;
  deep: CollectionDeepDetail;
  progress: { tier?: number; amount?: number; hasData: boolean; isDone: boolean; pct: number };
  syncedProfile: SyncedPlayerProfile | null;
  assetMap: AssetMap;
  onBack: () => void;
  onSelectCollection: (id: string) => void;
  onOpenWiki: (target: WikiDrawerTarget) => void;
}

type ColSectionTab = 'roadmap' | 'items' | 'farm';

export function CollectionDetailPage({
  collection,
  deep,
  progress,
  syncedProfile,
  assetMap,
  onBack,
  onSelectCollection,
  onOpenWiki,
}: CollectionDetailPageProps) {
  const [activeSection, setActiveSection] = useState<ColSectionTab>('roadmap');
  const [selectedStepIdx, setSelectedStepIdx] = useState(0);
  const [showAllSteps, setShowAllSteps] = useState(false);
  const [copiedCoords, setCopiedCoords] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setActiveSection('roadmap');
    setSelectedStepIdx(0);
    setShowAllSteps(false);
  }, [collection.id]);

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

  const colOptions = useMemo(
    () =>
      COLLECTION_SPEED_GUIDES.map((c) => ({
        value: c.id,
        label: `${c.name} (${c.category})`,
      })),
    []
  );

  const prioTone =
    collection.priority === 'Bắt buộc'
      ? 'SPECIAL'
      : collection.priority === 'Rất quan trọng'
      ? 'LEGENDARY'
      : 'INFO';

  const currentStep =
    deep.roadmapSteps[Math.min(selectedStepIdx, deep.roadmapSteps.length - 1)] ||
    deep.roadmapSteps[0];

  const tabs: Array<{ id: ColSectionTab; label: string; count?: number }> = [
    { id: 'roadmap', label: 'Lộ Trình & Mốc Tier', count: deep.roadmapSteps.length },
    { id: 'items', label: 'Vật Phẩm & Minion', count: deep.requiredItems.length },
    { id: 'farm', label: 'Nguồn Farm & Craft', count: deep.farmSources.length },
  ];

  const renderStep = (st: (typeof deep.roadmapSteps)[number], idx: number) => {
    const done = Boolean(progress.tier !== undefined && progress.tier >= st.targetTierNum);
    return (
      <div
        key={st.tierRange}
        className={`rounded-2xl border p-4 sm:p-5 text-xs space-y-2.5 ${
          done
            ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-400/25 dark:bg-emerald-500/[0.06]'
            : 'border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.03]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold text-white dark:bg-white/15">
              Chặng {idx + 1} • {st.tierRange}
            </span>
            <span className="font-display text-base font-bold text-slate-900 dark:text-white">{st.title}</span>
            {done && <LiquidGlassBadge label="ĐÃ ĐẠT" tone="F2P" />}
          </div>
          <span className="font-mono text-[11px] font-semibold text-sky-700 dark:text-sky-300">
            ⏱ {st.expectedRate}
          </span>
        </div>
        <p className="text-sm text-slate-700 dark:text-zinc-300">{st.method}</p>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5 text-slate-600 dark:text-zinc-300">
            <MapPin className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{st.location}</span>
            <CoordsChip coords={st.coords} />
          </div>
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" /> Mở khóa: {st.unlockSummary}
          </span>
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
            <span>24 Collections</span>
          </LiquidGlassButton>
          <div className="hidden md:flex items-center gap-1 text-slate-500 dark:text-zinc-400">
            <span>Cày Cấp</span>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            <button type="button" onClick={onBack} className="hover:text-sky-600 cursor-pointer">
              Collections
            </button>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            <span className="font-bold text-slate-900 dark:text-white">{collection.name}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-52">
            <CustomSelect value={collection.id} onChange={onSelectCollection} options={colOptions} />
          </div>
          <LiquidGlassButton
            size="sm"
            variant="secondary"
            onClick={() => onOpenWiki({ title: collection.wikiTitle, category: 'Collection' })}
          >
            <span>Wiki</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </LiquidGlassButton>
        </div>
      </div>

      {/* Compact Hero */}
      <LiquidGlassCard variant="elevated" className="p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4 min-w-0">
            <WikiAssetIcon assetMap={assetMap} name={collection.iconName} size="lg" />
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <LiquidGlassBadge label={collection.priority} tone={prioTone} />
                <LiquidGlassBadge label={collection.category} tone="RARE" />
                <LiquidGlassBadge label={`Mục tiêu: ${collection.targetTier}`} tone="INFO" />
                {progress.isDone && <LiquidGlassBadge label="ĐÃ ĐẠT" tone="F2P" />}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                {collection.name} Collection
              </h1>
              <p className="max-w-2xl text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                <WikiLinkedText text={deep.overview} onOpenWiki={onOpenWiki} />
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-zinc-300">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  {collection.location}
                </span>
                <CoordsChip coords={collection.coords} />
                <span className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-sky-300">
                  <Clock className="h-3.5 w-3.5" /> {collection.estTime}
                </span>
              </div>
            </div>
          </div>

          {progress.hasData && (
            <div className="w-full shrink-0 rounded-2xl border border-sky-200 bg-sky-50/80 p-4 lg:w-64 dark:border-sky-400/25 dark:bg-sky-500/10">
              <div className="flex items-center justify-between text-xs font-bold text-sky-900 dark:text-sky-200">
                <span>{syncedProfile?.username}</span>
                <span className="font-mono">{progress.pct}%</span>
              </div>
              <div className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                {progress.tier !== undefined ? `Tier ${progress.tier}` : 'Đã mở'}
                <span className="text-xs font-normal text-slate-500"> / Tier {collection.targetTierNum}</span>
              </div>
              {progress.amount !== undefined && (
                <div className="font-mono text-[11px] text-sky-800 dark:text-sky-300">
                  {progress.amount.toLocaleString('en-US')} / {collection.targetAmount.toLocaleString('en-US')}
                </div>
              )}
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white dark:bg-black/40">
                <div
                  className={`h-full rounded-full ${progress.isDone ? 'bg-emerald-500' : 'bg-sky-600 dark:bg-sky-400'}`}
                  style={{ width: `${progress.pct}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </LiquidGlassCard>

      {/* 3-Tab Bar */}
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

      {/* TAB 1: ROADMAP & MILESTONES */}
      {activeSection === 'roadmap' && (
        <div className="space-y-5">
          <LiquidGlassCard className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                <Target className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                Roadmap mở nhanh (Tier 0 → Tier {collection.targetTierNum})
              </h2>
              <button
                type="button"
                onClick={() => setShowAllSteps((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-black/30 dark:text-zinc-200 cursor-pointer"
              >
                <List className="h-3.5 w-3.5" />
                <span>{showAllSteps ? 'Xem từng chặng' : 'Xem tất cả'}</span>
              </button>
            </div>

            {!showAllSteps ? (
              <>
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {deep.roadmapSteps.map((st, idx) => {
                    const active = idx === selectedStepIdx;
                    const done = Boolean(progress.tier !== undefined && progress.tier >= st.targetTierNum);
                    return (
                      <button
                        key={st.tierRange}
                        type="button"
                        onClick={() => setSelectedStepIdx(idx)}
                        className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                          active
                            ? 'border-sky-500 bg-sky-600 text-white'
                            : done
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-200'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200'
                        }`}
                      >
                        <span className="font-mono">{done && !active ? '✓' : `${idx + 1}.`}</span>
                        <span>{st.tierRange}</span>
                      </button>
                    );
                  })}
                </div>
                {currentStep && renderStep(currentStep, selectedStepIdx)}
                <div className="flex items-center justify-between pt-1">
                  <LiquidGlassButton
                    size="sm"
                    variant="secondary"
                    disabled={selectedStepIdx <= 0}
                    onClick={() => setSelectedStepIdx((i) => Math.max(0, i - 1))}
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Chặng trước</span>
                  </LiquidGlassButton>
                  <span className="font-mono text-xs text-slate-500">
                    {selectedStepIdx + 1} / {deep.roadmapSteps.length}
                  </span>
                  <LiquidGlassButton
                    size="sm"
                    variant="primary"
                    disabled={selectedStepIdx >= deep.roadmapSteps.length - 1}
                    onClick={() => setSelectedStepIdx((i) => Math.min(deep.roadmapSteps.length - 1, i + 1))}
                  >
                    <span>Chặng tiếp</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </LiquidGlassButton>
                </div>
              </>
            ) : (
              <div className="space-y-3">{deep.roadmapSteps.map((st, idx) => renderStep(st, idx))}</div>
            )}
          </LiquidGlassCard>

          <LiquidGlassCard className="p-5 space-y-3">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
              <Layers className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              Bảng mốc Tier & mở khóa
            </h3>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500 dark:bg-white/[0.04] dark:text-zinc-400">
                  <tr>
                    <th className="px-3 py-2">Tier</th>
                    <th className="px-3 py-2">Số lượng</th>
                    <th className="px-3 py-2">Mở khóa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-white/10">
                  {collection.tierMilestones.map((m) => (
                    <tr key={m.tier} className="bg-white dark:bg-transparent">
                      <td className="px-3 py-2 font-mono font-bold text-sky-700 dark:text-sky-300">{m.tier}</td>
                      <td className="px-3 py-2 font-mono text-slate-700 dark:text-zinc-200">{m.amount}</td>
                      <td className="px-3 py-2 text-slate-700 dark:text-zinc-300">
                        <WikiLinkedText text={m.unlock} onOpenWiki={onOpenWiki} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </LiquidGlassCard>
        </div>
      )}

      {/* TAB 2: REQUIRED ITEMS & MINION */}
      {activeSection === 'items' && (
        <div className="space-y-4">
          <LiquidGlassCard className="p-5 space-y-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              <Shield className="h-5 w-5 text-sky-600 dark:text-sky-400" />
              Vật phẩm, Công cụ & Minion Upgrades cần chuẩn bị
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {deep.requiredItems.map((it) => (
                <div key={it.name} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-xs space-y-2 dark:border-white/10 dark:bg-black/25">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <WikiAssetIcon assetMap={assetMap} name={it.name} size="sm" rounded="lg" />
                      <LiquidGlassBadge label={it.category} tone="INFO" />
                    </div>
                    <div className="font-display text-sm font-bold text-slate-900 dark:text-white">{it.name}</div>
                    <p className="text-slate-600 dark:text-zinc-300">{it.purpose}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[11px] dark:border-white/10">
                    <span className="truncate text-slate-500 dark:text-zinc-400">{it.howToGet}</span>
                    <button
                      type="button"
                      onClick={() => onOpenWiki({ title: it.wikiTitle })}
                      className="shrink-0 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700 dark:border-white/15 dark:bg-white/5 dark:text-sky-300 cursor-pointer"
                    >
                      Wiki
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </LiquidGlassCard>

          <LiquidGlassCard className="p-5 text-xs space-y-1.5">
            <h3 className="font-display text-base font-bold text-sky-800 dark:text-sky-300">🤖 Setup Minion chuẩn</h3>
            <p className="text-slate-700 dark:text-zinc-300">
              <WikiLinkedText text={collection.minionSetup} onOpenWiki={onOpenWiki} />
            </p>
          </LiquidGlassCard>
        </div>
      )}

      {/* TAB 3: FARM SOURCES & CRAFT */}
      {activeSection === 'farm' && (
        <div className="space-y-4">
          <LiquidGlassCard className="p-5 space-y-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              <Swords className="h-5 w-5 text-rose-600 dark:text-rose-400" />
              Nguồn quái vật, khối, bãi farm & Minion cần thu thập
            </h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500 dark:bg-white/[0.04] dark:text-zinc-400">
                  <tr>
                    <th className="px-3 py-2.5">Nguồn thu thập</th>
                    <th className="px-3 py-2.5">Loại</th>
                    <th className="px-3 py-2.5">Vị trí / Tọa độ</th>
                    <th className="px-3 py-2.5">Tốc độ thu</th>
                    <th className="px-3 py-2.5">Drop kèm theo</th>
                    <th className="px-3 py-2.5 text-right">Wiki</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-white/10">
                  {deep.farmSources.map((fs) => (
                    <tr key={fs.sourceName} className="bg-white dark:bg-transparent">
                      <td className="px-3 py-2.5 font-bold text-slate-900 dark:text-white">{fs.sourceName}</td>
                      <td className="px-3 py-2.5"><LiquidGlassBadge label={fs.kind} tone="INFO" /></td>
                      <td className="px-3 py-2.5">
                        <div className="flex flex-wrap items-center gap-1.5 text-slate-700 dark:text-zinc-200">
                          <span>{fs.location}</span>
                          <CoordsChip coords={fs.coords} />
                        </div>
                      </td>
                      <td className="px-3 py-2.5 font-mono font-semibold text-sky-700 dark:text-sky-300">{fs.yieldRate}</td>
                      <td className="px-3 py-2.5 text-slate-700 dark:text-zinc-300">{fs.bonusDrops}</td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenWiki({ title: fs.wikiTitle })}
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
              <Hammer className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Vật phẩm đáng craft nhất
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {deep.craftUsage.map((cu) => (
                <div
                  key={cu.item}
                  className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <div className="flex items-start gap-2.5">
                    <WikiAssetIcon assetMap={assetMap} name={cu.item} size="xs" rounded="md" />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">
                        {cu.item} <span className="font-mono text-[10px] font-normal text-sky-700 dark:text-sky-300">({cu.tierReq})</span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-zinc-300">{cu.whyCraft}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenWiki({ title: cu.wikiTitle })}
                    className="shrink-0 rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-sky-700 dark:border-white/15 dark:bg-black/40 dark:text-sky-300 cursor-pointer"
                  >
                    Wiki
                  </button>
                </div>
              ))}
            </div>
          </LiquidGlassCard>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <LiquidGlassCard className="border-amber-200 bg-amber-50/70 p-4 text-xs space-y-1.5 dark:border-amber-400/20 dark:bg-amber-500/10">
              <h4 className="font-bold text-amber-800 dark:text-amber-200">💡 Mẹo Pro</h4>
              <p className="text-amber-900 dark:text-amber-100"><WikiLinkedText text={collection.proTip} onOpenWiki={onOpenWiki} /></p>
            </LiquidGlassCard>
            <LiquidGlassCard className="border-rose-200 bg-rose-50/70 p-4 text-xs space-y-1.5 dark:border-rose-400/20 dark:bg-rose-500/[0.08]">
              <h4 className="flex items-center gap-1 font-bold text-rose-800 dark:text-rose-200">
                <AlertTriangle className="h-3.5 w-3.5" /> Sai lầm cần tránh
              </h4>
              <p className="text-rose-900 dark:text-rose-100">{collection.commonMistake}</p>
            </LiquidGlassCard>
          </div>
        </div>
      )}
    </div>
  );
}
