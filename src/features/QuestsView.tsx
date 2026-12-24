import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  ExternalLink,
  MapPin,
  RotateCcw,
  ScrollText,
  Search,
  Sparkles,
} from 'lucide-react';
import { QUESTLINES, type QuestType } from '../data/quests';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { CustomSelect } from '../components/liquid-glass/CustomSelect';
import { WikiAssetIcon } from '../components/WikiAssetIcon';
import { WikiLinkedText } from '../components/WikiLinkedText';
import type { AssetMap } from '../lib/assetMap';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';

interface QuestsViewProps {
  assetMap: AssetMap;
  onOpenWiki: (target: WikiDrawerTarget) => void;
}

const QUEST_STORAGE_KEY = 'skyblock_liquid_hub_quests_v1';
const ALL_STEP_IDS = new Set(QUESTLINES.flatMap((q) => q.steps.map((s) => s.id)));

export function QuestsView({ assetMap, onOpenWiki }: QuestsViewProps) {
  const [selectedId, setSelectedId] = useState<string>(QUESTLINES[0].id);
  const [query, setQuery] = useState('');
  const [islandFilter, setIslandFilter] = useState<string>('ALL');
  const [questTypeFilter, setQuestTypeFilter] = useState<'ALL' | QuestType>('ALL');
  const [copiedCoords, setCopiedCoords] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const [completedSteps, setCompletedSteps] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(QUEST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return new Set(parsed.map(String).filter((id) => ALL_STEP_IDS.has(id)));
        }
      }
    } catch {
      // ignore storage errors
    }
    return new Set();
  });

  useEffect(() => {
    try {
      localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(Array.from(completedSteps)));
    } catch {
      // ignore storage errors
    }
  }, [completedSteps]);

  const islandOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const q of QUESTLINES) {
      map.set(q.islandId, q.islandName);
    }
    return [
      { value: 'ALL', label: 'Mọi đảo' },
      ...Array.from(map.entries()).map(([value, label]) => ({ value, label })),
    ];
  }, []);

  const filteredQuestlines = useMemo(() => {
    const q = query.trim().toLowerCase();
    return QUESTLINES.filter((ql) => {
      if (questTypeFilter !== 'ALL' && ql.questType !== questTypeFilter) return false;
      if (islandFilter !== 'ALL' && ql.islandId !== islandFilter) return false;
      if (!q) return true;
      return (
        ql.title.toLowerCase().includes(q) ||
        ql.summary.toLowerCase().includes(q) ||
        ql.startNpc.toLowerCase().includes(q) ||
        ql.finalReward.toLowerCase().includes(q) ||
        ql.unlockCondition.toLowerCase().includes(q) ||
        ql.steps.some(
          (st) =>
            st.title.toLowerCase().includes(q) ||
            st.npc.toLowerCase().includes(q) ||
            st.objective.toLowerCase().includes(q) ||
            (st.subSteps?.some((sub) => sub.toLowerCase().includes(q)) ?? false)
        )
      );
    });
  }, [query, islandFilter, questTypeFilter]);

  const mainCount = useMemo(
    () => QUESTLINES.filter((q) => q.questType === 'Nhiệm Vụ Chính').length,
    []
  );
  const sideCount = QUESTLINES.length - mainCount;

  const selected = useMemo(
    () =>
      filteredQuestlines.find((q) => q.id === selectedId) ??
      filteredQuestlines[0] ??
      QUESTLINES[0],
    [filteredQuestlines, selectedId]
  );

  const totalSteps = ALL_STEP_IDS.size;
  const totalDone = useMemo(
    () => Array.from(completedSteps).filter((id) => ALL_STEP_IDS.has(id)).length,
    [completedSteps]
  );
  const totalPct = totalSteps > 0 ? Math.min(100, Math.round((totalDone / totalSteps) * 100)) : 0;

  const toggleStep = (stepId: string) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(stepId)) next.delete(stepId);
      else next.add(stepId);
      return next;
    });
  };

  const toggleWholeQuestline = (questlineId: string) => {
    const ql = QUESTLINES.find((q) => q.id === questlineId);
    if (!ql) return;
    const allDone = ql.steps.every((s) => completedSteps.has(s.id));
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      for (const s of ql.steps) {
        if (allDone) next.delete(s.id);
        else next.add(s.id);
      }
      return next;
    });
  };

  const copyText = (text: string) => {
    Promise.resolve(navigator.clipboard?.writeText(text)).catch(() => {});
    setCopiedCoords(text);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedCoords(null);
      copyTimerRef.current = null;
    }, 1500);
  };

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const selectedDoneCount = selected.steps.filter((s) => completedSteps.has(s.id)).length;
  const selectedAllDone = selectedDoneCount === selected.steps.length;

  return (
    <div className="space-y-5">
      <LiquidGlassCard variant="elevated" className="p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h1 className="flex items-center gap-2.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
              <ScrollText className="h-6 w-6 text-sky-600 dark:text-sky-400" />
              <span>Chuỗi Nhiệm Vụ Hypixel SkyBlock</span>
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-zinc-300">
              {QUESTLINES.length} chuỗi nhiệm vụ cốt lõi kèm NPC, tọa độ chính xác và phần thưởng • Đã xong{' '}
              {totalDone}/{totalSteps} bước ({totalPct}%).
            </p>
          </div>
          <LiquidGlassButton
            size="sm"
            variant="ghost"
            onClick={() => setCompletedSteps(new Set())}
            title="Đặt lại toàn bộ tiến độ nhiệm vụ"
            aria-label="Đặt lại toàn bộ tiến độ nhiệm vụ"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Đặt lại tiến độ</span>
          </LiquidGlassButton>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'ALL', label: `Tất cả (${QUESTLINES.length})` },
              { id: 'Nhiệm Vụ Chính', label: `Nhiệm Vụ Chính (${mainCount})` },
              { id: 'Nhiệm Vụ Phụ', label: `Nhiệm Vụ Phụ (${sideCount})` },
            ] as const
          ).map((f) => {
            const active = questTypeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setQuestTypeFilter(f.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-sky-400 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-200'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-8">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm chuỗi nhiệm vụ, NPC, bước làm (vd: Romero, Elle, Lotus, Dustgrain, Race)..."
              className="ui-input h-10 w-full rounded-xl pl-10 pr-4 text-sm"
            />
          </div>
          <div className="sm:col-span-4">
            <CustomSelect value={islandFilter} onChange={setIslandFilter} options={islandOptions} />
          </div>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${totalPct}%` }}
          />
        </div>
      </LiquidGlassCard>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Questlines List */}
        <div className="max-h-[640px] space-y-2.5 overflow-y-auto pr-1 lg:col-span-4">
          {filteredQuestlines.length === 0 ? (
            <LiquidGlassCard className="p-5 text-center text-sm text-slate-500 dark:text-zinc-400">
              Không tìm thấy chuỗi nhiệm vụ nào khớp bộ lọc.
            </LiquidGlassCard>
          ) : (
            filteredQuestlines.map((ql) => {
              const active = ql.id === selected.id;
              const doneCount = ql.steps.filter((s) => completedSteps.has(s.id)).length;
              const isComplete = doneCount === ql.steps.length;
              return (
                <button
                  key={ql.id}
                  type="button"
                  onClick={() => setSelectedId(ql.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-sky-500 bg-sky-50 text-slate-900 dark:border-sky-400/60 dark:bg-sky-500/20 dark:text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300 dark:border-white/10 dark:bg-[#141821]/70 dark:text-zinc-300 dark:hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <WikiAssetIcon assetMap={assetMap} name={ql.wikiTitle} size="sm" rounded="lg" />
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-sm">{ql.title}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9.5px] font-bold ${
                            ql.questType === 'Nhiệm Vụ Chính'
                              ? 'bg-sky-100 text-sky-800 dark:bg-sky-500/25 dark:text-sky-200'
                              : 'bg-purple-100 text-purple-800 dark:bg-purple-500/25 dark:text-purple-200'
                          }`}
                        >
                          {ql.questType === 'Nhiệm Vụ Chính' ? 'Chính' : 'Phụ'}
                        </span>
                        <span>{ql.islandName}</span>
                        <span>•</span>
                        <span>{ql.difficulty}</span>
                      </div>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-lg px-2 py-0.5 font-mono text-[11px] font-semibold ${
                      isComplete
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-zinc-300'
                    }`}
                  >
                    {doneCount}/{ql.steps.length}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Questline Detail & Steps Timeline */}
        <LiquidGlassCard variant="elevated" className="p-6 lg:col-span-8">
          {filteredQuestlines.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-2">
              <ScrollText className="h-8 w-8 text-slate-400 dark:text-zinc-500" />
              <div className="font-display text-lg font-bold text-slate-800 dark:text-zinc-100">
                Không tìm thấy chuỗi nhiệm vụ phù hợp
              </div>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Thử đổi từ khóa tìm kiếm hoặc chọn bộ lọc &ldquo;Mọi đảo&rdquo;.
              </p>
            </div>
          ) : (
          <>
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-white/10">
            <div className="flex items-start gap-3.5">
              <WikiAssetIcon assetMap={assetMap} name={selected.wikiTitle} size="lg" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <LiquidGlassBadge
                    label={selected.questType}
                    tone={selected.questType === 'Nhiệm Vụ Chính' ? 'RARE' : 'EPIC'}
                  />
                  <LiquidGlassBadge label={selected.islandName} tone="INFO" />
                  <LiquidGlassBadge label={selected.category} tone="F2P" />
                  <LiquidGlassBadge
                    label={selected.difficulty}
                    tone={
                      selected.difficulty.includes('Dễ')
                        ? 'COMMON'
                        : selected.difficulty.includes('Trung')
                        ? 'LEGENDARY'
                        : 'SPECIAL'
                    }
                  />
                </div>
                <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {selected.title}
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <LiquidGlassButton
                size="sm"
                variant={selectedAllDone ? 'accent' : 'primary'}
                onClick={() => toggleWholeQuestline(selected.id)}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{selectedAllDone ? 'Bỏ đánh dấu chuỗi' : 'Đánh dấu xong hết'}</span>
              </LiquidGlassButton>
              <LiquidGlassButton
                size="sm"
                variant="secondary"
                onClick={() => onOpenWiki({ title: selected.wikiTitle, category: 'Quest' })}
              >
                <span>Wiki</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </LiquidGlassButton>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
            {selected.summary}
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-white/10 dark:bg-white/[0.04]">
              <div className="min-w-0">
                <div className="text-slate-500 dark:text-zinc-400">NPC Bắt đầu</div>
                <div className="truncate font-semibold text-slate-900 dark:text-white">{selected.startNpc}</div>
              </div>
              <button
                type="button"
                onClick={() => copyText(selected.startCoords)}
                title="Sao chép tọa độ bắt đầu"
                className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-black/40 dark:text-zinc-200 cursor-pointer"
              >
                <MapPin className="h-3 w-3 text-sky-600 dark:text-sky-300" />
                <span>{selected.startCoords}</span>
                {copiedCoords === selected.startCoords ? (
                  <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3 text-slate-400 dark:text-zinc-400" />
                )}
              </button>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs dark:border-emerald-400/25 dark:bg-emerald-500/10">
              <div className="flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                <Award className="h-3.5 w-3.5" /> Phần thưởng cuối chuỗi
              </div>
              <div className="mt-0.5 font-semibold text-emerald-900 dark:text-emerald-100">
                {selected.finalReward}
              </div>
            </div>
          </div>

          <div className="mt-2.5 rounded-xl border border-sky-200/80 bg-sky-50/70 px-3.5 py-2 text-xs text-sky-900 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-200">
            <strong>Điều kiện mở khóa:</strong> {selected.unlockCondition}
          </div>

          <div className="mt-5 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Các bước thực hiện ({selectedDoneCount}/{selected.steps.length})
            </div>

            {selected.steps.map((step, idx) => {
              const done = completedSteps.has(step.id);
              return (
                <div
                  key={step.id}
                  className={`rounded-2xl border p-4 transition-all ${
                    done
                      ? 'border-emerald-300 bg-emerald-50/70 opacity-85 dark:border-emerald-400/25 dark:bg-emerald-500/[0.06]'
                      : 'border-slate-200 bg-slate-50/70 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/20'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-1 items-start gap-3 text-left min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleStep(step.id)}
                        aria-label={done ? `Bỏ đánh dấu bước ${idx + 1}` : `Hoàn thành bước ${idx + 1}`}
                        className="mt-0.5 shrink-0 cursor-pointer"
                      >
                        {done ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Circle className="h-5 w-5 text-slate-400 hover:text-sky-600 dark:text-zinc-400 dark:hover:text-sky-300" />
                        )}
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-sky-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                            Bước {idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleStep(step.id)}
                            className={`text-left font-semibold text-sm cursor-pointer hover:text-sky-700 dark:hover:text-sky-300 ${
                              done
                                ? 'line-through text-slate-400 dark:text-zinc-400'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {step.title}
                          </button>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-zinc-300">
                          <WikiLinkedText text={step.objective} onOpenWiki={onOpenWiki} />
                        </p>
                        {step.subSteps && step.subSteps.length > 0 && (
                          <ol className="mt-2.5 list-decimal space-y-1.5 rounded-xl border border-slate-200/80 bg-white/90 py-2.5 pl-7 pr-3 text-xs leading-relaxed text-slate-700 dark:border-white/10 dark:bg-black/25 dark:text-slate-200">
                            {step.subSteps.map((sub, sIdx) => (
                              <li key={sIdx}>
                                <WikiLinkedText text={sub} onOpenWiki={onOpenWiki} />
                              </li>
                            ))}
                          </ol>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => copyText(step.coords)}
                        title="Sao chép tọa độ"
                        className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-black/40 dark:text-zinc-200 cursor-pointer"
                      >
                        <MapPin className="h-3 w-3 text-sky-600 dark:text-sky-300" />
                        <span>{step.npc}: {step.coords}</span>
                        {copiedCoords === step.coords ? (
                          <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3 text-slate-400 dark:text-zinc-400" />
                        )}
                      </button>
                      {step.wikiTitle && (
                        <LiquidGlassButton
                          size="sm"
                          variant="ghost"
                          onClick={() => onOpenWiki({ title: step.wikiTitle!, category: 'Quest' })}
                          aria-label={`Mở Wiki ${step.wikiTitle}`}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </LiquidGlassButton>
                      )}
                    </div>
                  </div>

                  {(step.requirement || step.reward || step.tip) && (
                    <div className="mt-3 ml-8 space-y-1.5 text-xs">
                      {step.requirement && (
                        <div className="text-amber-800 dark:text-amber-300">
                          <strong>Yêu cầu:</strong> <WikiLinkedText text={step.requirement} onOpenWiki={onOpenWiki} />
                        </div>
                      )}
                      {step.reward && (
                        <div className="text-emerald-700 dark:text-emerald-300">
                          <strong>Phần thưởng:</strong> <WikiLinkedText text={step.reward} onOpenWiki={onOpenWiki} />
                        </div>
                      )}
                      {step.tip && (
                        <div className="flex items-start gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-sky-800 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-200">
                          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <WikiLinkedText text={step.tip} onOpenWiki={onOpenWiki} />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          </>
          )}
        </LiquidGlassCard>
      </div>
    </div>
  );
}
