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
import { ISLAND_CHAPTER_GUIDES } from '../data/islandChapters';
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
const CHAPTER_STORAGE_KEY = 'skyblock_liquid_hub_chapters_v1';
const ALL_STEP_IDS = new Set(QUESTLINES.flatMap((q) => q.steps.map((s) => s.id)));
const ALL_CHAPTER_TASK_IDS = new Set(
  ISLAND_CHAPTER_GUIDES.flatMap((isl) => isl.chapters.flatMap((ch) => ch.tasks.map((t) => t.id)))
);

export function QuestsView({ assetMap, onOpenWiki }: QuestsViewProps) {
  const [mode, setMode] = useState<'quests' | 'chapters'>('quests');
  const [selectedId, setSelectedId] = useState<string>(QUESTLINES[0].id);
  const [query, setQuery] = useState('');
  const [islandFilter, setIslandFilter] = useState<string>('ALL');
  const [questTypeFilter, setQuestTypeFilter] = useState<'ALL' | QuestType>('ALL');
  const [selectedChapterIslandId, setSelectedChapterIslandId] = useState<string>('moonglade-marsh');
  const [selectedChapterNum, setSelectedChapterNum] = useState<number | 'ALL'>('ALL');
  const [chapterQuery, setChapterQuery] = useState('');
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

  const [completedChapterTasks, setCompletedChapterTasks] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(CHAPTER_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return new Set(parsed.map(String).filter((id) => ALL_CHAPTER_TASK_IDS.has(id)));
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

  useEffect(() => {
    try {
      localStorage.setItem(CHAPTER_STORAGE_KEY, JSON.stringify(Array.from(completedChapterTasks)));
    } catch {
      // ignore storage errors
    }
  }, [completedChapterTasks]);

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

  const totalChapterTasks = ALL_CHAPTER_TASK_IDS.size;
  const totalChapterDone = useMemo(
    () => Array.from(completedChapterTasks).filter((id) => ALL_CHAPTER_TASK_IDS.has(id)).length,
    [completedChapterTasks]
  );
  const totalChapterPct =
    totalChapterTasks > 0 ? Math.min(100, Math.round((totalChapterDone / totalChapterTasks) * 100)) : 0;

  const normalizedChapterQuery = chapterQuery.trim().toLowerCase();

  const chapterMatchCountsByIsland = useMemo(() => {
    const counts = new Map<string, number>();
    for (const isl of ISLAND_CHAPTER_GUIDES) {
      let c = 0;
      const islMatches =
        !normalizedChapterQuery ||
        isl.islandName.toLowerCase().includes(normalizedChapterQuery) ||
        isl.npcName.toLowerCase().includes(normalizedChapterQuery);
      for (const ch of isl.chapters) {
        const chMatches =
          ch.label.toLowerCase().includes(normalizedChapterQuery) ||
          ch.subtitle.toLowerCase().includes(normalizedChapterQuery);
        for (const t of ch.tasks) {
          if (
            !normalizedChapterQuery ||
            islMatches ||
            chMatches ||
            t.name.toLowerCase().includes(normalizedChapterQuery) ||
            t.howToComplete.toLowerCase().includes(normalizedChapterQuery) ||
            t.reward.toLowerCase().includes(normalizedChapterQuery)
          ) {
            c += 1;
          }
        }
      }
      counts.set(isl.id, c);
    }
    return counts;
  }, [normalizedChapterQuery]);

  const selectedChapterIsland = useMemo(
    () =>
      ISLAND_CHAPTER_GUIDES.find((i) => i.id === selectedChapterIslandId) ??
      ISLAND_CHAPTER_GUIDES[0],
    [selectedChapterIslandId]
  );

  const visibleChapters = useMemo(() => {
    const q = normalizedChapterQuery;
    const islMatches =
      !q ||
      selectedChapterIsland.islandName.toLowerCase().includes(q) ||
      selectedChapterIsland.npcName.toLowerCase().includes(q);
    return selectedChapterIsland.chapters
      .filter((ch) => selectedChapterNum === 'ALL' || ch.chapterNumber === selectedChapterNum)
      .map((ch) => {
        const chMatches =
          ch.label.toLowerCase().includes(q) || ch.subtitle.toLowerCase().includes(q);
        const tasks = !q || islMatches || chMatches
          ? ch.tasks
          : ch.tasks.filter(
              (t) =>
                t.name.toLowerCase().includes(q) ||
                t.howToComplete.toLowerCase().includes(q) ||
                t.reward.toLowerCase().includes(q)
            );
        return { ...ch, tasks };
      })
      .filter((ch) => ch.tasks.length > 0);
  }, [selectedChapterIsland, selectedChapterNum, normalizedChapterQuery]);

  const otherMatchingIslands = useMemo(() => {
    if (!normalizedChapterQuery) return [];
    return ISLAND_CHAPTER_GUIDES.filter(
      (isl) =>
        isl.id !== selectedChapterIsland.id && (chapterMatchCountsByIsland.get(isl.id) ?? 0) > 0
    );
  }, [normalizedChapterQuery, selectedChapterIsland.id, chapterMatchCountsByIsland]);

  const toggleChapterTask = (taskId: string) => {
    setCompletedChapterTasks((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  };

  const toggleWholeChapter = (taskIds: string[]) => {
    const allDone = taskIds.every((id) => completedChapterTasks.has(id));
    setCompletedChapterTasks((prev) => {
      const next = new Set(prev);
      for (const id of taskIds) {
        if (allDone) next.delete(id);
        else next.add(id);
      }
      return next;
    });
  };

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
              <span>
                {mode === 'quests'
                  ? 'Chuỗi Nhiệm Vụ Hypixel SkyBlock'
                  : 'Chapters Đảo (/chapters)'}
              </span>
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-zinc-300">
              {mode === 'quests'
                ? `${QUESTLINES.length} chuỗi nhiệm vụ cốt lõi kèm NPC, tọa độ chính xác và phần thưởng • Đã xong ${totalDone}/${totalSteps} bước (${totalPct}%).`
                : `${ISLAND_CHAPTER_GUIDES.length} đảo • ${totalChapterTasks} nhiệm vụ in-game giữ nguyên tên tiếng Anh để tra nhanh • Đã xong ${totalChapterDone}/${totalChapterTasks} mục (${totalChapterPct}%).`}
            </p>
          </div>
          <LiquidGlassButton
            size="sm"
            variant="ghost"
            onClick={() =>
              mode === 'quests'
                ? setCompletedSteps(new Set())
                : setCompletedChapterTasks(new Set())
            }
            title={
              mode === 'quests'
                ? 'Đặt lại toàn bộ tiến độ nhiệm vụ'
                : 'Đặt lại toàn bộ tiến độ Chapters'
            }
            aria-label={
              mode === 'quests'
                ? 'Đặt lại toàn bộ tiến độ nhiệm vụ'
                : 'Đặt lại toàn bộ tiến độ Chapters'
            }
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Đặt lại tiến độ</span>
          </LiquidGlassButton>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="ui-segmented inline-flex p-1">
            <button
              type="button"
              onClick={() => setMode('quests')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                mode === 'quests'
                  ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              Chuỗi Nhiệm Vụ ({QUESTLINES.length})
            </button>
            <button
              type="button"
              onClick={() => setMode('chapters')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                mode === 'chapters'
                  ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              Chapters Đảo (/chapters • {totalChapterTasks} mục)
            </button>
          </div>
        </div>

        {mode === 'quests' ? (
          <>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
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
          </>
        ) : (
          <>
            <div className="relative mt-3">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-400" />
              <input
                value={chapterQuery}
                onChange={(e) => setChapterQuery(e.target.value)}
                placeholder="Tìm đúng tên nhiệm vụ in-game trên cả 7 đảo (vd: Lushlilac Bonbon, Hina, Salt, Bayou, Lotus, Golemheart)..."
                className="ui-input h-10 w-full rounded-xl pl-10 pr-4 text-sm"
              />
            </div>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${totalChapterPct}%` }}
              />
            </div>
          </>
        )}
      </LiquidGlassCard>

      {mode === 'chapters' ? (
        <div className="space-y-5">
          {/* 7 Islands selector */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {ISLAND_CHAPTER_GUIDES.map((isl) => {
              const allIds = isl.chapters.flatMap((c) => c.tasks.map((t) => t.id));
              const doneCount = allIds.filter((id) => completedChapterTasks.has(id)).length;
              const pct = allIds.length > 0 ? Math.round((doneCount / allIds.length) * 100) : 0;
              const matchCount = chapterMatchCountsByIsland.get(isl.id) ?? 0;
              const active = isl.id === selectedChapterIsland.id;
              return (
                <button
                  key={isl.id}
                  type="button"
                  onClick={() => {
                    setSelectedChapterIslandId(isl.id);
                    setSelectedChapterNum('ALL');
                  }}
                  className={`flex flex-col gap-2 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-sky-500 bg-sky-50 text-slate-900 dark:border-sky-400/70 dark:bg-sky-500/20 dark:text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300 dark:border-white/10 dark:bg-[#141821]/70 dark:text-zinc-300 dark:hover:border-white/25'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <WikiAssetIcon assetMap={assetMap} name={isl.iconName} size="sm" rounded="lg" />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold">{isl.islandName}</div>
                        <div className="truncate text-[11px] text-slate-500 dark:text-slate-300">
                          {isl.npcName}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                      {doneCount}/{allIds.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-sky-100/80 px-1.5 py-0.5 text-[10px] font-semibold text-sky-800 dark:bg-sky-500/20 dark:text-sky-200">
                      {isl.skillCategory}
                    </span>
                    {normalizedChapterQuery && matchCount > 0 && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/25 dark:text-amber-200">
                        {matchCount} khớp
                      </span>
                    )}
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected island info & Chapter filter pills */}
          <LiquidGlassCard variant="elevated" className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-white/10">
              <div className="flex items-start gap-3">
                <WikiAssetIcon assetMap={assetMap} name={selectedChapterIsland.iconName} size="lg" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <LiquidGlassBadge label={selectedChapterIsland.skillCategory} tone="RARE" />
                    <LiquidGlassBadge label={selectedChapterIsland.npcName} tone="INFO" />
                    <LiquidGlassBadge label={selectedChapterIsland.totalTasksNote} tone="F2P" />
                  </div>
                  <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {selectedChapterIsland.islandName}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-zinc-300">
                    {selectedChapterIsland.locationHint} • <strong>Thưởng cuối:</strong>{' '}
                    {selectedChapterIsland.finalReward}
                  </p>
                </div>
              </div>
              <LiquidGlassButton
                size="sm"
                variant="secondary"
                onClick={() =>
                  onOpenWiki({ title: selectedChapterIsland.wikiTitle, category: 'Location' })
                }
              >
                <span>Wiki</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </LiquidGlassButton>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedChapterNum('ALL')}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  selectedChapterNum === 'ALL'
                    ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-sky-400 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-200'
                }`}
              >
                Tất cả Chapters ({selectedChapterIsland.chapters.length})
              </button>
              {selectedChapterIsland.chapters.map((ch) => {
                const chDone = ch.tasks.every((t) => completedChapterTasks.has(t.id));
                const active = selectedChapterNum === ch.chapterNumber;
                return (
                  <button
                    key={ch.chapterNumber}
                    type="button"
                    onClick={() => setSelectedChapterNum(ch.chapterNumber)}
                    className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      active
                        ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-sky-400 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-200'
                    }`}
                  >
                    {chDone && (
                      <CheckCircle2
                        className={`h-3.5 w-3.5 ${
                          active ? 'text-white dark:text-slate-950' : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      />
                    )}
                    <span>{ch.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-5">
              {visibleChapters.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center dark:border-white/15 dark:bg-white/[0.03]">
                  <div className="font-semibold text-sm text-slate-800 dark:text-zinc-100">
                    Không có mục nào khớp &ldquo;{chapterQuery}&rdquo; trong{' '}
                    {selectedChapterIsland.islandName}.
                  </div>
                  {otherMatchingIslands.length > 0 ? (
                    <div className="mt-3 space-y-2">
                      <p className="text-xs text-slate-600 dark:text-zinc-300">
                        Tìm thấy kết quả ở các đảo khác — bấm để chuyển nhanh:
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        {otherMatchingIslands.map((isl) => (
                          <button
                            key={isl.id}
                            type="button"
                            onClick={() => {
                              setSelectedChapterIslandId(isl.id);
                              setSelectedChapterNum('ALL');
                            }}
                            className="rounded-xl border border-sky-400 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100 dark:border-sky-400/50 dark:bg-sky-500/20 dark:text-sky-200 cursor-pointer"
                          >
                            {isl.islandName} ({chapterMatchCountsByIsland.get(isl.id)} mục)
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">
                      Thử từ khóa khác ngắn hơn (vd: Bonbon, Salt, Shard, Lapis, Golemheart).
                    </p>
                  )}
                </div>
              ) : (
                visibleChapters.map((ch) => {
                  const fullCh = selectedChapterIsland.chapters.find(
                    (c) => c.chapterNumber === ch.chapterNumber
                  )!;
                  const fullTaskIds = fullCh.tasks.map((t) => t.id);
                  const chDoneCount = fullTaskIds.filter((id) =>
                    completedChapterTasks.has(id)
                  ).length;
                  const chAllDone = chDoneCount === fullTaskIds.length;
                  return (
                    <div
                      key={`${selectedChapterIsland.id}-${ch.chapterNumber}`}
                      className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-white/[0.03]"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-3 dark:border-white/10">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                              {ch.label}
                            </h3>
                            <span className="rounded-lg bg-slate-200/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:bg-white/10 dark:text-zinc-200">
                              {chDoneCount}/{fullTaskIds.length}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-600 dark:text-zinc-300">
                            {ch.subtitle}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {ch.completionRewards.map((rw, rIdx) => (
                              <span
                                key={rIdx}
                                className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-200"
                              >
                                {rw}
                              </span>
                            ))}
                          </div>
                        </div>
                        <LiquidGlassButton
                          size="sm"
                          variant={chAllDone ? 'accent' : 'primary'}
                          onClick={() => toggleWholeChapter(fullTaskIds)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>
                            {chAllDone ? 'Bỏ đánh dấu Chapter' : 'Đánh dấu xong cả Chapter'}
                          </span>
                        </LiquidGlassButton>
                      </div>

                      <div className="mt-3 space-y-2">
                        {ch.tasks.map((task) => {
                          const done = completedChapterTasks.has(task.id);
                          return (
                            <div
                              key={task.id}
                              className={`flex flex-wrap items-start justify-between gap-3 rounded-xl border p-3 transition-all ${
                                done
                                  ? 'border-emerald-300 bg-emerald-50/70 opacity-85 dark:border-emerald-400/25 dark:bg-emerald-500/[0.06]'
                                  : 'border-slate-200 bg-white hover:border-sky-300 dark:border-white/10 dark:bg-[#0e1523]/70 dark:hover:border-white/25'
                              }`}
                            >
                              <div className="flex flex-1 items-start gap-2.5 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => toggleChapterTask(task.id)}
                                  aria-label={
                                    done
                                      ? `Bỏ đánh dấu ${task.name}`
                                      : `Hoàn thành ${task.name}`
                                  }
                                  className="mt-0.5 shrink-0 cursor-pointer"
                                >
                                  {done ? (
                                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                                  ) : (
                                    <Circle className="h-5 w-5 text-slate-400 hover:text-sky-600 dark:text-zinc-400 dark:hover:text-sky-300" />
                                  )}
                                </button>
                                <div className="min-w-0 flex-1">
                                  <button
                                    type="button"
                                    onClick={() => toggleChapterTask(task.id)}
                                    className={`text-left text-sm font-bold cursor-pointer hover:text-sky-700 dark:hover:text-sky-300 ${
                                      done
                                        ? 'line-through text-slate-400 dark:text-zinc-400'
                                        : 'text-slate-900 dark:text-white'
                                    }`}
                                  >
                                    {task.name}
                                  </button>
                                  <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-zinc-300">
                                    <WikiLinkedText text={task.howToComplete} onOpenWiki={onOpenWiki} />
                                  </p>
                                </div>
                              </div>
                              <div className="flex shrink-0 items-center gap-1.5">
                                <span className="rounded-lg border border-sky-200 bg-sky-50 px-2 py-1 text-[11px] font-semibold text-sky-800 dark:border-sky-400/25 dark:bg-sky-500/15 dark:text-sky-200">
                                  {task.reward}
                                </span>
                                {task.wikiTitle && (
                                  <LiquidGlassButton
                                    size="sm"
                                    variant="ghost"
                                    onClick={() =>
                                      onOpenWiki({ title: task.wikiTitle!, category: 'Quest' })
                                    }
                                    aria-label={`Mở Wiki ${task.wikiTitle}`}
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  </LiquidGlassButton>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </LiquidGlassCard>
        </div>
      ) : (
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
      )}
    </div>
  );
}
