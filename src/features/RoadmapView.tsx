import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Circle,
  Download,
  ExternalLink,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { ROADMAP_STAGES, ROADMAP_STEPS } from '../data/roadmap';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { CustomSelect } from '../components/liquid-glass/CustomSelect';
import { WikiAssetIcon } from '../components/WikiAssetIcon';
import { WikiLinkedText } from '../components/WikiLinkedText';
import { RANK_CONFIGS, type PlayerRank } from '../lib/rankConfig';
import { inferCompletedRoadmapIds, type SyncedPlayerProfile } from '../lib/playerApi';
import type { AssetMap } from '../lib/assetMap';
import type { TabId } from '../components/liquid-glass/LiquidGlassNavbar';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';

interface RoadmapViewProps {
  completedIds: Set<string>;
  assetMap: AssetMap;
  selectedRank: PlayerRank;
  syncedProfile: SyncedPlayerProfile | null;
  autoRoadmapSync?: boolean;
  onToggleAutoRoadmapSync?: (next: boolean) => void;
  onSyncFromProfile?: () => void;
  onToggleStep: (id: string) => void;
  onResetProgress: () => void;
  onImportProgress: (ids: string[]) => void;
  onNavigateTab: (tab: TabId) => void;
  onOpenWiki: (target: WikiDrawerTarget) => void;
}

const SUBSTEPS_STORAGE_KEY = 'skyblock_liquid_hub_roadmap_substeps_v1';
const VALID_SUBSTEP_IDS = new Set(
  ROADMAP_STEPS.flatMap((s) => s.subSteps.map((sub) => sub.id))
);

export function RoadmapView({
  completedIds,
  assetMap,
  selectedRank,
  syncedProfile,
  autoRoadmapSync = true,
  onToggleAutoRoadmapSync,
  onSyncFromProfile,
  onToggleStep,
  onResetProgress,
  onImportProgress,
  onNavigateTab,
  onOpenWiki,
}: RoadmapViewProps) {
  const [rankFilter, setRankFilter] = useState<'ALL' | 'F2P' | 'CURRENT_RANK'>('ALL');
  const [hideCompleted, setHideCompleted] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const rankCfg = RANK_CONFIGS[selectedRank];
  const [stageFilter, setStageFilter] = useState<string>('ALL');
  const [query, setQuery] = useState('');
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(() => new Set(['st-1']));
  const [expandedSubSteps, setExpandedSubSteps] = useState<Set<string>>(() => new Set(['st-1-1']));
  const [completedSubIds, setCompletedSubIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(SUBSTEPS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return new Set(parsed.map(String).filter((id) => VALID_SUBSTEP_IDS.has(id)));
        }
      }
    } catch {
      // ignore storage errors
    }
    return new Set();
  });
  const [importNotice, setImportNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SUBSTEPS_STORAGE_KEY, JSON.stringify(Array.from(completedSubIds)));
    } catch {
      // ignore storage errors
    }
  }, [completedSubIds]);

  const toggleSubStep = (subId: string) => {
    setCompletedSubIds((prev) => {
      const next = new Set(prev);
      if (next.has(subId)) next.delete(subId);
      else next.add(subId);
      return next;
    });
  };

  const toggleExpandSubStep = (subId: string) => {
    setExpandedSubSteps((prev) => {
      const next = new Set(prev);
      if (next.has(subId)) next.delete(subId);
      else next.add(subId);
      return next;
    });
  };

  const toggleAllSubDetails = (subIds: string[], allExpanded: boolean) => {
    setExpandedSubSteps((prev) => {
      const next = new Set(prev);
      for (const id of subIds) {
        if (allExpanded) next.delete(id);
        else next.add(id);
      }
      return next;
    });
  };

  const validDoneCount = useMemo(
    () => ROADMAP_STEPS.filter((s) => completedIds.has(s.id)).length,
    [completedIds]
  );
  const inferredCount = useMemo(
    () => inferCompletedRoadmapIds(syncedProfile).length,
    [syncedProfile]
  );
  const totalPct = Math.min(100, Math.max(0, Math.round((validDoneCount / ROADMAP_STEPS.length) * 100)));

  const toggleExpand = (id: string) => {
    setExpandedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredByStage = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ROADMAP_STAGES.filter((st) => stageFilter === 'ALL' || st === stageFilter).map((stage) => {
      const allInStage = ROADMAP_STEPS.filter((s) => s.stage === stage);
      const doneInStage = allInStage.filter((s) => completedIds.has(s.id)).length;
      const items = allInStage.filter((s) => {
        if (rankFilter === 'F2P' && !s.f2pPriority) return false;
        if (rankFilter === 'CURRENT_RANK' && selectedRank === 'NON' && !s.f2pPriority) return false;
        if (hideCompleted && completedIds.has(s.id)) return false;
        if (
          q &&
          !s.title.toLowerCase().includes(q) &&
          !s.description.toLowerCase().includes(q) &&
          !s.subSteps.some(
            (sub) =>
              sub.title.toLowerCase().includes(q) ||
              sub.details.some((d) => d.toLowerCase().includes(q))
          )
        ) {
          return false;
        }
        return true;
      });
      return { stage, allCount: allInStage.length, doneCount: doneInStage, items };
    });
  }, [completedIds, rankFilter, selectedRank, hideCompleted, stageFilter, query]);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(Array.from(completedIds), null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'skyblock-roadmap.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      if (file.size > 512 * 1024) {
        setImportNotice({ type: 'err', text: 'File JSON quá lớn (tối đa 512 KB).' });
        return;
      }
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed)) {
          setImportNotice({ type: 'err', text: 'File JSON không đúng định dạng mảng tiến độ.' });
          return;
        }
        const validSet = new Set(ROADMAP_STEPS.map((s) => s.id));
        const validIds = parsed.map(String).filter((id) => validSet.has(id));
        onImportProgress(validIds);
        setImportNotice({ type: 'ok', text: `Đã nhập ${validIds.length} mốc hợp lệ.` });
      } catch {
        setImportNotice({ type: 'err', text: 'Không đọc được file JSON (cú pháp không hợp lệ).' });
      }
    };
    input.click();
  };

  const handleAutoSyncFromProfile = () => {
    if (!syncedProfile) return;
    const next = new Set(completedIds);
    const sbLv = syncedProfile.skyblockLevel;
    const combatLv = syncedProfile.skills.find((s) => s.key === 'combat')?.level ?? 0;
    const farmingLv = syncedProfile.skills.find((s) => s.key === 'farming')?.level ?? 0;
    const miningLv = syncedProfile.skills.find((s) => s.key === 'mining')?.level ?? 0;
    const foragingLv = syncedProfile.skills.find((s) => s.key === 'foraging')?.level ?? 0;
    const emanLv = syncedProfile.slayers.find((s) => s.key === 'enderman')?.level ?? 0;

    if (sbLv >= 7) next.add('st-3');
    if (syncedProfile.chocolate > 0) next.add('st-4');
    if (miningLv >= 12) next.add('st-5');
    if (combatLv >= 12) next.add('eg-1');
    if (syncedProfile.magicalPower >= 150) next.add('eg-3');
    if (syncedProfile.hotmLevel >= 2) next.add('eg-4');
    if (syncedProfile.gardenLevel >= 1) next.add('eg-5');
    if (syncedProfile.magicalPower >= 300) next.add('em-4');
    if (syncedProfile.catacombsLevel >= 14) next.add('mg-1');
    if (syncedProfile.hotmLevel >= 6) next.add('mg-2');
    if (emanLv >= 5) next.add('mg-3');
    if (syncedProfile.magicalPower >= 500 && farmingLv >= 35) next.add('mg-4');
    if (syncedProfile.catacombsLevel >= 24) next.add('lg-1');
    if (syncedProfile.hotmLevel >= 7 && syncedProfile.gemstonePowder >= 2_000_000) next.add('lg-2');
    if (combatLv >= 22) next.add('lg-3');
    if (syncedProfile.magicalPower >= 800) next.add('lg-4');
    if (syncedProfile.magicalPower >= 1200 && foragingLv >= 25) next.add('end-3');

    onImportProgress(Array.from(next));
  };

  return (
    <div className="space-y-6">
      <LiquidGlassCard variant="elevated" className="p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Roadmap Nâng Cấp 0 → Endgame (Mọi Rank)
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-zinc-300">
              Mỗi mốc lớn có nhiều bước nhỏ kèm hướng dẫn chi tiết lồng bên trong • Đã xong {validDoneCount}/
              {ROADMAP_STEPS.length} mốc ({totalPct}%). Nhấn vào tên vật phẩm gạch chân xanh để mở Wiki &amp; cách kiếm.
              <span className={`ml-2 inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${rankCfg.badgeClass}`}>
                {rankCfg.label}
              </span>
              {syncedProfile && (
                <span className="ml-2 font-semibold text-sky-700 dark:text-sky-300">
                  • {syncedProfile.username}: SkyBlock Lv.{syncedProfile.skyblockLevel}
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {syncedProfile && onToggleAutoRoadmapSync && (
              <button
                type="button"
                onClick={() => onToggleAutoRoadmapSync(!autoRoadmapSync)}
                className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  autoRoadmapSync
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-400/40 dark:bg-emerald-500/15 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-600 dark:border-white/15 dark:bg-white/5 dark:text-zinc-300'
                }`}
              >
                {autoRoadmapSync ? `✓ Tự sync mốc (${inferredCount})` : 'Tự sync mốc: Tắt'}
              </button>
            )}
            {syncedProfile && (
              <LiquidGlassButton
                size="sm"
                variant="primary"
                onClick={onSyncFromProfile ?? handleAutoSyncFromProfile}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Tự đánh dấu theo Profile</span>
              </LiquidGlassButton>
            )}
            <LiquidGlassButton
              size="sm"
              variant={hideCompleted ? 'primary' : 'secondary'}
              active={hideCompleted}
              onClick={() => setHideCompleted((v) => !v)}
            >
              <span>Ẩn đã xong</span>
            </LiquidGlassButton>
            <LiquidGlassButton
              size="sm"
              variant={showTools ? 'primary' : 'ghost'}
              onClick={() => setShowTools((v) => !v)}
            >
              <span>Tùy chọn {showTools ? '▴' : '▾'}</span>
            </LiquidGlassButton>
          </div>
        </div>

        {showTools && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3 dark:border-white/10">
            <div className="min-w-[165px]">
              <CustomSelect
                value={rankFilter}
                onChange={setRankFilter}
                options={[
                  { value: 'ALL', label: 'Mọi lộ trình' },
                  { value: 'F2P', label: 'Ưu tiên Non-Rank / F2P' },
                  { value: 'CURRENT_RANK', label: `Tối ưu ${rankCfg.shortLabel}` },
                ]}
              />
            </div>
            <LiquidGlassButton size="sm" variant="secondary" onClick={handleExport}>
              <Download className="h-3.5 w-3.5" />
              <span>Xuất JSON</span>
            </LiquidGlassButton>
            <LiquidGlassButton size="sm" variant="secondary" onClick={handleImport}>
              <span>Nhập JSON</span>
            </LiquidGlassButton>
            <LiquidGlassButton
              size="sm"
              variant="secondary"
              onClick={() => {
                onResetProgress();
                setCompletedSubIds(new Set());
              }}
              title="Đặt lại tiến độ Roadmap"
              aria-label="Đặt lại tiến độ Roadmap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Đặt lại</span>
            </LiquidGlassButton>
          </div>
        )}

        {importNotice && (
          <div
            className={`mt-3 rounded-xl border px-3.5 py-2 text-xs font-medium ${
              importNotice.type === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-200'
                : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300'
            }`}
          >
            {importNotice.text}
          </div>
        )}

        {/* Aligned Search & Stage Filter */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-8">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm bước roadmap (vd: Cookie, Zealot, HOTM, Juju, Hyperion)..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/30 dark:text-white dark:placeholder-zinc-400"
            />
          </div>
          <div className="sm:col-span-4">
            <CustomSelect
              value={stageFilter}
              onChange={setStageFilter}
              options={[
                { value: 'ALL', label: 'Tất cả 6 giai đoạn' },
                ...ROADMAP_STAGES.map((st) => ({ value: st, label: st })),
              ]}
            />
          </div>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${totalPct}%` }}
          />
        </div>
      </LiquidGlassCard>

      <div className="space-y-5">
        {filteredByStage.map(({ stage, allCount, doneCount, items }) => (
          <LiquidGlassCard key={stage} className="p-5">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/10">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">{stage}</h2>
              <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-300">
                {doneCount}/{allCount} hoàn thành
              </span>
            </div>

            {items.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-zinc-400">Không có mục nào khớp bộ lọc hiện tại.</p>
            ) : (
              <div className="space-y-3">
                {items.map((step) => {
                  const done = completedIds.has(step.id);
                  const isOpen = expandedSteps.has(step.id);
                  return (
                    <div
                      key={step.id}
                      className={`rounded-xl border p-4 transition-all ${
                        done
                          ? 'border-emerald-300 bg-emerald-50/70 opacity-85 dark:border-emerald-400/25 dark:bg-emerald-500/[0.06]'
                          : 'border-slate-200 bg-slate-50/70 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/25'
                      }`}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex flex-1 items-start gap-3 text-left min-w-0">
                          <button
                            type="button"
                            onClick={() => onToggleStep(step.id)}
                            aria-label={done ? `Bỏ đánh dấu ${step.title}` : `Đánh dấu hoàn thành ${step.title}`}
                            className="mt-0.5 shrink-0 cursor-pointer"
                          >
                            {done ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Circle className="h-5 w-5 text-slate-400 hover:text-sky-600 dark:text-zinc-400 dark:hover:text-sky-300" />
                            )}
                          </button>
                          {step.wikiTitle && (
                            <button
                              type="button"
                              onClick={() => onOpenWiki({ title: step.wikiTitle!, category: 'Guide' })}
                              title={`Xem Wiki: ${step.wikiTitle}`}
                              className="shrink-0 cursor-pointer transition-transform hover:scale-105"
                            >
                              <WikiAssetIcon assetMap={assetMap} name={step.wikiTitle} size="sm" rounded="lg" />
                            </button>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => toggleExpand(step.id)}
                                className={`text-left font-semibold cursor-pointer hover:text-sky-700 dark:hover:text-sky-300 ${
                                  done
                                    ? 'line-through text-slate-400 dark:text-zinc-400'
                                    : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                {step.title}
                              </button>
                              {step.f2pPriority && <LiquidGlassBadge label="Ưu tiên" tone="F2P" />}
                            </div>
                            <p className="mt-1 text-sm text-slate-600 dark:text-zinc-300">
                              <WikiLinkedText text={step.description} onOpenWiki={onOpenWiki} />
                            </p>
                            <p className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800 dark:border-transparent dark:bg-black/30 dark:text-emerald-200/90">
                              💡 Mẹo tối ưu: <WikiLinkedText text={step.f2pTip} onOpenWiki={onOpenWiki} />
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-row sm:flex-col gap-1.5 pl-8 sm:pl-0">
                          <LiquidGlassButton
                            size="sm"
                            variant="secondary"
                            onClick={() => toggleExpand(step.id)}
                          >
                            <span>
                              {step.subSteps.filter((sub) => completedSubIds.has(sub.id)).length}/{step.subSteps.length} bước nhỏ
                            </span>
                            <ChevronDown
                              className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                            />
                          </LiquidGlassButton>
                          <div className="flex gap-1.5">
                            {step.wikiTitle && (
                              <LiquidGlassButton
                                size="sm"
                                variant="ghost"
                                onClick={() => onOpenWiki({ title: step.wikiTitle!, category: 'Guide' })}
                              >
                                <span>Wiki</span>
                                <ExternalLink className="h-3 w-3" />
                              </LiquidGlassButton>
                            )}
                            {step.targetIslandId && (
                              <LiquidGlassButton
                                size="sm"
                                variant="ghost"
                                onClick={() => onNavigateTab('map')}
                              >
                                <span>Map</span>
                              </LiquidGlassButton>
                            )}
                          </div>
                        </div>
                      </div>

                      {isOpen && (() => {
                        const subIds = step.subSteps.map((s) => s.id);
                        const allSubExpanded = subIds.every((id) => expandedSubSteps.has(id));
                        return (
                          <div className="mt-3 sm:ml-8 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-black/25 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                                Hướng dẫn từng bước chi tiết
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleAllSubDetails(subIds, allSubExpanded)}
                                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-sky-400 hover:text-sky-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:text-sky-200 cursor-pointer"
                              >
                                {allSubExpanded ? 'Thu gọn chi tiết' : 'Mở hết chi tiết'}
                              </button>
                            </div>
                            <div className="space-y-2">
                              {step.subSteps.map((sub, i) => {
                                const subDone = completedSubIds.has(sub.id);
                                const subOpen = expandedSubSteps.has(sub.id);
                                return (
                                  <div
                                    key={sub.id}
                                    className={`rounded-xl border transition-colors ${
                                      subDone
                                        ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-400/20 dark:bg-emerald-500/[0.05]'
                                        : 'border-slate-200/80 bg-slate-50/60 dark:border-white/10 dark:bg-white/[0.03]'
                                    }`}
                                  >
                                    <div className="flex items-start justify-between gap-2 px-3 py-2">
                                      <div className="flex flex-1 items-start gap-2.5 min-w-0">
                                        <button
                                          type="button"
                                          onClick={() => toggleSubStep(sub.id)}
                                          aria-label={subDone ? `Bỏ đánh dấu bước ${i + 1}` : `Hoàn thành bước ${i + 1}`}
                                          className="mt-0.5 shrink-0 cursor-pointer"
                                        >
                                          {subDone ? (
                                            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                          ) : (
                                            <Circle className="h-4 w-4 text-slate-400 hover:text-sky-600 dark:text-zinc-500 dark:hover:text-sky-300" />
                                          )}
                                        </button>
                                        <div className="min-w-0 flex-1 text-xs leading-relaxed">
                                          <span className="mr-1.5 font-mono font-semibold text-sky-700 dark:text-sky-300">
                                            {i + 1}.
                                          </span>
                                          <span
                                            className={
                                              subDone
                                                ? 'line-through text-slate-400 dark:text-zinc-500'
                                                : 'font-medium text-slate-800 dark:text-zinc-100'
                                            }
                                          >
                                            <WikiLinkedText text={sub.title} onOpenWiki={onOpenWiki} />
                                          </span>
                                        </div>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => toggleExpandSubStep(sub.id)}
                                        aria-label={subOpen ? 'Ẩn hướng dẫn chi tiết' : 'Xem hướng dẫn chi tiết'}
                                        className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                                      >
                                        <span>{sub.details.length} ý</span>
                                        <ChevronDown
                                          className={`h-3.5 w-3.5 transition-transform ${subOpen ? 'rotate-180' : ''}`}
                                        />
                                      </button>
                                    </div>
                                    {subOpen && (
                                      <ul className="list-disc space-y-1 border-t border-slate-200/70 px-3 py-2.5 pl-10 text-xs leading-relaxed text-slate-600 dark:border-white/10 dark:text-zinc-300">
                                        {sub.details.map((detail, dIdx) => (
                                          <li key={dIdx}>
                                            <WikiLinkedText text={detail} onOpenWiki={onOpenWiki} />
                                          </li>
                                        ))}
                                      </ul>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  );
                })}
              </div>
            )}
          </LiquidGlassCard>
        ))}
      </div>
    </div>
  );
}
