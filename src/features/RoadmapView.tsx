import { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Download, ExternalLink, RotateCcw, Sparkles } from 'lucide-react';
import { ROADMAP_STAGES, ROADMAP_STEPS } from '../data/roadmap';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { WikiAssetIcon } from '../components/WikiAssetIcon';
import type { SyncedPlayerProfile } from '../lib/playerApi';
import type { AssetMap } from '../lib/assetMap';
import type { TabId } from '../components/liquid-glass/LiquidGlassNavbar';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';

interface RoadmapViewProps {
  completedIds: Set<string>;
  assetMap: AssetMap;
  syncedProfile: SyncedPlayerProfile | null;
  onToggleStep: (id: string) => void;
  onResetProgress: () => void;
  onImportProgress: (ids: string[]) => void;
  onNavigateTab: (tab: TabId) => void;
  onOpenWiki: (target: WikiDrawerTarget) => void;
}

export function RoadmapView({
  completedIds,
  assetMap,
  syncedProfile,
  onToggleStep,
  onResetProgress,
  onImportProgress,
  onNavigateTab,
  onOpenWiki,
}: RoadmapViewProps) {
  const [onlyF2P, setOnlyF2P] = useState(false);
  const [hideCompleted, setHideCompleted] = useState(false);

  const totalPct = Math.round((completedIds.size / ROADMAP_STEPS.length) * 100);

  const filteredByStage = useMemo(() => {
    return ROADMAP_STAGES.map((stage) => {
      const allInStage = ROADMAP_STEPS.filter((s) => s.stage === stage);
      const doneInStage = allInStage.filter((s) => completedIds.has(s.id)).length;
      const items = allInStage.filter((s) => {
        if (onlyF2P && !s.f2pPriority) return false;
        if (hideCompleted && completedIds.has(s.id)) return false;
        return true;
      });
      return { stage, allCount: allInStage.length, doneCount: doneInStage, items };
    });
  }, [completedIds, onlyF2P, hideCompleted]);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(Array.from(completedIds), null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'skyblock-f2p-roadmap.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) onImportProgress(parsed.map(String));
      } catch {
        // ignore invalid file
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
              Roadmap Nâng Cấp 0 → Endgame (F2P)
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-zinc-300">
              Tiến độ tự động lưu trên trình duyệt ({completedIds.size}/
              {ROADMAP_STEPS.length} mốc • {totalPct}%).
              {syncedProfile && (
                <span className="ml-2 font-semibold text-sky-700 dark:text-sky-300">
                  • Tài khoản {syncedProfile.username}: SkyBlock Lv.{syncedProfile.skyblockLevel}
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {syncedProfile && (
              <LiquidGlassButton size="sm" variant="primary" onClick={handleAutoSyncFromProfile}>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Tự đánh dấu theo Profile</span>
              </LiquidGlassButton>
            )}
            <LiquidGlassButton
              size="sm"
              variant={onlyF2P ? 'accent' : 'secondary'}
              active={onlyF2P}
              onClick={() => setOnlyF2P((v) => !v)}
            >
              <span>Ưu tiên F2P</span>
            </LiquidGlassButton>
            <LiquidGlassButton
              size="sm"
              variant={hideCompleted ? 'primary' : 'secondary'}
              active={hideCompleted}
              onClick={() => setHideCompleted((v) => !v)}
            >
              <span>Ẩn đã xong</span>
            </LiquidGlassButton>
            <LiquidGlassButton size="sm" variant="ghost" onClick={handleExport}>
              <Download className="h-3.5 w-3.5" />
              <span>Xuất JSON</span>
            </LiquidGlassButton>
            <LiquidGlassButton size="sm" variant="ghost" onClick={handleImport}>
              <span>Nhập JSON</span>
            </LiquidGlassButton>
            <LiquidGlassButton size="sm" variant="ghost" onClick={onResetProgress}>
              <RotateCcw className="h-3.5 w-3.5" />
            </LiquidGlassButton>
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
                  return (
                    <div
                      key={step.id}
                      className={`rounded-xl border p-4 transition-all ${
                        done
                          ? 'border-emerald-300 bg-emerald-50/70 opacity-85 dark:border-emerald-400/25 dark:bg-emerald-500/[0.06]'
                          : 'border-slate-200 bg-slate-50/70 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <button
                          onClick={() => onToggleStep(step.id)}
                          className="flex items-start gap-3 text-left"
                        >
                          {done ? (
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-400 hover:text-sky-600 dark:text-zinc-400 dark:hover:text-sky-300" />
                          )}
                          {step.wikiTitle && (
                            <WikiAssetIcon assetMap={assetMap} name={step.wikiTitle} size="sm" rounded="lg" />
                          )}
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`font-semibold ${
                                  done ? 'line-through text-slate-400 dark:text-zinc-400' : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                {step.title}
                              </span>
                              {step.f2pPriority && (
                                <LiquidGlassBadge label="F2P Crucial" tone="F2P" />
                              )}
                            </div>
                            <p className="mt-1 text-sm text-slate-600 dark:text-zinc-300">{step.description}</p>
                            <p className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800 dark:border-transparent dark:bg-black/30 dark:text-emerald-200/90">
                              💡 Mẹo F2P: {step.f2pTip}
                            </p>
                          </div>
                        </button>

                        <div className="flex shrink-0 flex-col gap-1.5">
                          {step.wikiTitle && (
                            <LiquidGlassButton
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                onOpenWiki({ title: step.wikiTitle!, category: 'Guide' })
                              }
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
