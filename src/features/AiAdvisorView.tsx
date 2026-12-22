import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  Check,
  ChevronDown,
  MessageSquare,
  RefreshCw,
  Search,
  Sparkles,
  Target,
  ThumbsUp,
  Zap,
} from 'lucide-react';
import type { BazaarProduct, ElectionData } from '../lib/hypixelApi';
import type { SyncedPlayerProfile } from '../lib/playerApi';
import type { NavTarget } from '../lib/navigation';
import {
  advisorStateFromProfile,
  analyzePlayerUpgrades,
  answerUpgradeQuestion,
  STAGE_PRESETS,
  synthesizeDirectAiAnswer,
  type AdvisorPlayerState,
  type UpgradeFocusGoal,
} from '../lib/aiUpgradeAdvisor';
import {
  autoDetectCompletedAdvisorRecs,
  loadAdvisorLearningState,
  recordAdvisorFeedback,
  recordAdvisorQuery,
  recordProfileVelocitySnapshot,
  resetAdvisorLearningState,
  saveAdvisorLearningState,
  type AdvisorLearningState,
} from '../lib/aiSelfLearning';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { WikiLinkedText } from '../components/WikiLinkedText';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';

interface AiAdvisorViewProps {
  syncedProfile: SyncedPlayerProfile | null;
  election: ElectionData | null;
  bazaar: Record<string, BazaarProduct>;
  onNavigateTab: (target: NavTarget) => void;
  onOpenWiki: (target: WikiDrawerTarget) => void;
}

const FOCUS_GOALS: Array<{ id: UpgradeFocusGoal; label: string }> = [
  { id: 'balanced', label: 'Toàn diện' },
  { id: 'combat_dungeon', label: 'Combat & Dungeon' },
  { id: 'money', label: 'Kiếm Tiền' },
  { id: 'skyblock_xp', label: 'SkyBlock XP' },
];

const QUICK_PROMPTS = [
  'Cách kiếm tiền nhanh nhất',
  'Redstone Collection',
  'Tăng MP rẻ',
  'Cày Powder',
  'Combat 24',
  'Minion Slots',
  'SkyBlock XP',
  'Alchemy 50',
];

export function AiAdvisorView({
  syncedProfile,
  election,
  bazaar,
  onNavigateTab,
  onOpenWiki,
}: AiAdvisorViewProps) {
  const [focusGoal, setFocusGoal] = useState<UpgradeFocusGoal>('balanced');
  const [manualState, setManualState] = useState<AdvisorPlayerState>(() =>
    advisorStateFromProfile(syncedProfile, 'balanced')
  );
  const [usingSynced, setUsingSynced] = useState<boolean>(Boolean(syncedProfile));
  const [advisorTab, setAdvisorTab] = useState<'diagnosis' | 'qa' | 'simulate'>('diagnosis');
  const [qaQuery, setQaQuery] = useState<string>('');
  const [expandedRecIds, setExpandedRecIds] = useState<Set<string>>(() => new Set());
  const [advisorBrain, setAdvisorBrain] = useState<AdvisorLearningState>(() =>
    loadAdvisorLearningState()
  );

  const [autoDetectedNotice, setAutoDetectedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (syncedProfile && usingSynced) {
      setManualState(advisorStateFromProfile(syncedProfile, focusGoal));
      setAdvisorBrain((prev) => {
        const velState = recordProfileVelocitySnapshot(prev, syncedProfile);
        const { nextState, newlyCompletedIds } = autoDetectCompletedAdvisorRecs(velState, syncedProfile);
        if (nextState !== prev) saveAdvisorLearningState(nextState);
        if (newlyCompletedIds.length > 0) {
          setAutoDetectedNotice(
            `AI tự phát hiện bạn đã hoàn thành ${newlyCompletedIds.length} mục tiêu mới từ hồ sơ thật!`
          );
        }
        return nextState;
      });
    }
  }, [syncedProfile, usingSynced, focusGoal]);

  const handleAdvisorFeedback = (
    recId: string,
    pillar: string | null,
    action: 'complete' | 'helpful' | 'dismiss' | 'restore'
  ) => {
    setAdvisorBrain((prev) => {
      const next = recordAdvisorFeedback(prev, recId, pillar, action);
      saveAdvisorLearningState(next);
      return next;
    });
  };

  const activeState: AdvisorPlayerState = useMemo(
    () => ({ ...manualState, focusGoal }),
    [manualState, focusGoal]
  );

  const analysis = useMemo(
    () =>
      analyzePlayerUpgrades(activeState, election, bazaar, {
        learning: advisorBrain,
        profile: usingSynced ? syncedProfile : null,
      }),
    [activeState, election, bazaar, advisorBrain, usingSynced, syncedProfile]
  );

  const directAnswer = useMemo(
    () => synthesizeDirectAiAnswer(qaQuery, activeState, analysis, bazaar),
    [qaQuery, activeState, analysis, bazaar]
  );

  const qaMatches = useMemo(
    () => answerUpgradeQuestion(qaQuery, activeState, analysis, { learning: advisorBrain }),
    [qaQuery, activeState, analysis, advisorBrain]
  );

  const toggleRec = (id: string) => {
    setExpandedRecIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const applyPreset = (presetId: string) => {
    const preset = STAGE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setUsingSynced(false);
    setManualState({ ...preset.state, focusGoal });
  };

  const priorityTone = (p: 'S' | 'A' | 'B') =>
    p === 'S' ? ('SPECIAL' as const) : p === 'A' ? ('LEGENDARY' as const) : ('INFO' as const);

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <LiquidGlassCard variant="elevated" className="p-5 space-y-4">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Brain className="h-6 w-6 text-sky-600 dark:text-sky-400" />
                <span>AI Cố Vấn Nâng Cấp Toàn Diện v3</span>
              </h1>
              {analysis.activeMayor && (
                <LiquidGlassBadge label={`Mayor: ${analysis.activeMayor}`} tone="LEGENDARY" />
              )}
              {syncedProfile && usingSynced && (
                <LiquidGlassBadge label={`Đã đồng bộ: ${syncedProfile.username}`} tone="F2P" />
              )}
            </div>
            <p className="text-sm text-slate-600 dark:text-zinc-300">
              Phân tích nút cổ chai trên toàn bộ Skills, Collections, Magical Power, Minion Slots, Slayers, HOTM &amp; SkyBlock XP để xếp hạng thứ tự nâng cấp tối ưu nhất.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {syncedProfile && !usingSynced && (
              <LiquidGlassButton
                size="sm"
                variant="primary"
                onClick={() => {
                  setUsingSynced(true);
                  setManualState(advisorStateFromProfile(syncedProfile, focusGoal));
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Dùng Hồ Sơ Thật</span>
              </LiquidGlassButton>
            )}
            {!syncedProfile && (
              <LiquidGlassButton
                size="sm"
                variant="primary"
                onClick={() => onNavigateTab('profile')}
              >
                <span>Đồng bộ IGN</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </LiquidGlassButton>
            )}
            <LiquidGlassButton
              size="sm"
              variant="secondary"
              onClick={() => onNavigateTab('skills')}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Kho Guide Cày Cấp</span>
            </LiquidGlassButton>
          </div>
        </div>

        {/* Online Self-Learning Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-violet-200/80 bg-violet-50/70 px-3 py-2 text-[11px] dark:border-violet-400/25 dark:bg-violet-500/10">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-violet-900 dark:text-violet-100">
            <span className="font-bold">AI Cố Vấn Tự Học v4</span>
            <span>Thế hệ <strong>#{analysis.brainSummary.generation}</strong></span>
            <span>Đã hoàn thành <strong>{analysis.brainSummary.completedCount}</strong> mục</span>
            <span>Ưu tiên đã học: <strong>{analysis.brainSummary.dominantPillarLabel}</strong></span>
            {analysis.brainSummary.coinsPerHourVelocity && (
              <span>Tốc độ thật: <strong>{(analysis.brainSummary.coinsPerHourVelocity / 1_000_000).toFixed(1)}M/h</strong></span>
            )}
          </div>
          {analysis.brainSummary.generation > 0 && (
            <button
              type="button"
              onClick={() => setAdvisorBrain(resetAdvisorLearningState())}
              className="rounded border border-violet-300 bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-violet-800 hover:bg-white dark:border-violet-400/30 dark:bg-black/30 dark:text-violet-200 cursor-pointer"
            >
              Reset học
            </button>
          )}
        </div>

        {autoDetectedNotice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-200">
            ✓ {autoDetectedNotice}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-white/10">
          <div className="flex flex-wrap gap-1.5">
            {FOCUS_GOALS.map((g) => (
              <LiquidGlassButton
                key={g.id}
                size="sm"
                variant={focusGoal === g.id ? 'primary' : 'secondary'}
                active={focusGoal === g.id}
                onClick={() => setFocusGoal(g.id)}
              >
                <Target className="h-3.5 w-3.5" />
                <span>{g.label}</span>
              </LiquidGlassButton>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-black/30">
            {[
              { id: 'diagnosis' as const, label: 'Chẩn Đoán & Đề Xuất' },
              { id: 'qa' as const, label: 'Hỏi Đáp AI' },
              { id: 'simulate' as const, label: 'Giả Lập Chỉ Số' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setAdvisorTab(t.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  advisorTab === t.id
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-zinc-300 dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </LiquidGlassCard>

      {advisorTab === 'diagnosis' && (
      <div className="space-y-2 rounded-2xl border border-sky-200/80 bg-sky-50/50 p-4 dark:border-sky-400/20 dark:bg-sky-500/5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-sky-900 dark:text-sky-200">
            <Zap className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <span>Lộ Trình Tự Động 3 Bước Liên Hoàn (Kết nối AI Flipping → Mục tiêu tài khoản)</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {analysis.autoActionPlan.map((step) => (
              <div
                key={step.stepNumber}
                className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200/90 bg-white p-3 dark:border-white/10 dark:bg-black/25"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wide text-sky-700 dark:text-sky-300">
                    <span>Bước {step.stepNumber} • {step.phaseLabel}</span>
                    <span className="font-mono text-slate-400">{step.estTime}</span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{step.title}</div>
                  <p className="text-[11px] leading-relaxed text-slate-600 dark:text-zinc-300">{step.detail}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab(step.targetTab)}
                  className="inline-flex w-fit items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sky-700 cursor-pointer"
                >
                  <span>{step.actionLabel}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
      </div>
      )}

      {advisorTab === 'simulate' && (
      <LiquidGlassCard className="p-5 space-y-4">
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
            Thử nhanh theo giai đoạn (mô phỏng)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {STAGE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-sky-400 hover:text-sky-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-sky-400/60 cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Editable quick stats */}
        <div className="grid grid-cols-2 gap-2.5 border-t border-slate-200 pt-3 sm:grid-cols-3 lg:grid-cols-6 dark:border-white/10">
          {[
            { label: 'SB Level', value: activeState.skyblockLevel, max: 500, onChange: (v: number) => { setUsingSynced(false); setManualState((s) => ({ ...s, skyblockLevel: v })); } },
            { label: 'Magical Power', value: activeState.magicalPower, max: 2000, onChange: (v: number) => { setUsingSynced(false); setManualState((s) => ({ ...s, magicalPower: v })); } },
            { label: 'Catacombs', value: activeState.catacombsLevel, max: 50, onChange: (v: number) => { setUsingSynced(false); setManualState((s) => ({ ...s, catacombsLevel: v })); } },
            { label: 'HOTM', value: activeState.hotmLevel, max: 10, onChange: (v: number) => { setUsingSynced(false); setManualState((s) => ({ ...s, hotmLevel: v })); } },
            { label: 'Minion Slots', value: activeState.uniqueMinions, max: 35, onChange: (v: number) => { setUsingSynced(false); setManualState((s) => ({ ...s, uniqueMinions: v })); } },
            { label: 'Fairy Souls', value: activeState.fairySouls, max: 293, onChange: (v: number) => { setUsingSynced(false); setManualState((s) => ({ ...s, fairySouls: v })); } },
          ].map((f) => (
            <label key={f.label} className="block text-[11px] text-slate-600 dark:text-zinc-400">
              <span className="font-semibold">{f.label}</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={f.max}
                value={f.value}
                onChange={(e) => {
                  const val = Math.max(0, Math.min(f.max, Math.floor(Number(e.target.value) || 0)));
                  f.onChange(val);
                }}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 font-mono text-xs text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
              />
            </label>
          ))}
        </div>
      </LiquidGlassCard>
      )}

      {/* Instant AI Q&A */}
      {advisorTab === 'qa' && (
      <LiquidGlassCard className="p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <span>Hỏi Nhanh AI Cố Vấn (Tức Thì • Theo Tình Trạng Tài Khoản)</span>
          </h2>
          <span className="text-[11px] text-slate-500 dark:text-zinc-400">
            Hỗ trợ gõ tiếng Việt có dấu / không dấu
          </span>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={qaQuery}
            onChange={(e) => setQaQuery(e.target.value)}
            onBlur={() => {
              if (qaQuery.trim().length >= 2) {
                setAdvisorBrain((prev) => {
                  const next = recordAdvisorQuery(prev, qaQuery);
                  if (next !== prev) saveAdvisorLearningState(next);
                  return next;
                });
              }
            }}
            placeholder="Ví dụ: làm sao kiếm tiền nhanh, hay chết trong dungeon, strength thêm bao nhiêu, cách nhận nhiều bit..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setQaQuery(chip)}
              className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-sky-400 hover:text-sky-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>

        {qaQuery.trim() && (
          <div className="space-y-2.5 pt-2">
            {directAnswer && (
              <div className="rounded-xl border border-violet-200 bg-violet-50/80 p-3 text-xs leading-relaxed text-violet-950 dark:border-violet-400/25 dark:bg-violet-500/10 dark:text-violet-100">
                <strong className="text-violet-700 dark:text-violet-300">✦ Trả lời tổng hợp cá nhân hóa:</strong>{' '}
                <WikiLinkedText text={directAnswer} onOpenWiki={onOpenWiki} />
              </div>
            )}
            {qaMatches.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400">
                Chưa tìm thấy hướng dẫn khớp “{qaQuery}”. Thử từ khóa ngắn hơn như: <strong>mp</strong>, <strong>combat</strong>, <strong>redstone</strong>, <strong>powder</strong>, <strong>minion</strong>, <strong>slayer</strong>, <strong>alchemy</strong>.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                {qaMatches.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-col justify-between rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs dark:border-sky-400/20 dark:bg-sky-500/[0.07]"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <LiquidGlassBadge label={m.sourceType} tone="INFO" />
                        {m.wikiTitle && (
                          <button
                            type="button"
                            onClick={() => onOpenWiki({ title: m.wikiTitle! })}
                            className="text-[11px] font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
                          >
                            Wiki
                          </button>
                        )}
                      </div>
                      <div className="font-bold text-slate-900 dark:text-white">{m.title}</div>
                      <div className="text-[11px] text-slate-600 dark:text-zinc-300">{m.subtitle}</div>
                      <ul className="space-y-1 pt-1 text-slate-700 dark:text-zinc-200">
                        {m.steps.map((st, idx) => (
                          <li key={idx}>• <WikiLinkedText text={st} onOpenWiki={onOpenWiki} /></li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      {m.quickJumpTab ? (
                        <button
                          type="button"
                          onClick={() => onNavigateTab(m.quickJumpTab!)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
                        >
                          <span>Mở công cụ liên quan</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      ) : <span />}
                      <button
                        type="button"
                        onClick={() => handleAdvisorFeedback(m.id, null, 'helpful')}
                        className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50/80 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-300 cursor-pointer"
                      >
                        <ThumbsUp className="h-2.5 w-2.5" />
                        <span>Hữu ích</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </LiquidGlassCard>
      )}

      {/* Pillar Health + Quick Wins */}
      {advisorTab === 'diagnosis' && (
      <>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <LiquidGlassCard className="p-5 lg:col-span-8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Chẩn Đoán Sức Khỏe 6 Trụ Cột
            </h2>
            <div className="font-mono text-sm font-bold text-sky-700 dark:text-sky-300">
              Tổng điểm: {analysis.overallScore}/100
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {analysis.pillars.map((p) => {
              const barColor =
                p.score >= 75
                  ? 'bg-emerald-500'
                  : p.score >= 45
                  ? 'bg-amber-500'
                  : 'bg-rose-500';
              return (
                <div
                  key={p.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-900 dark:text-white">{p.label}</span>
                    <span className="font-mono font-bold text-slate-700 dark:text-zinc-200">{p.score}%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all ${barColor}`}
                      style={{ width: `${p.score}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-zinc-400">
                    <span>{p.summary}</span>
                    <span className={p.score >= 75 ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : p.score >= 45 ? 'text-amber-600 dark:text-amber-400 font-semibold' : 'text-rose-600 dark:text-rose-400 font-semibold'}>
                      {p.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </LiquidGlassCard>

        <LiquidGlassCard className="p-5 lg:col-span-4 space-y-3">
          <div className="flex items-center gap-2 font-display text-base font-bold text-emerald-700 dark:text-emerald-300">
            <Zap className="h-4 w-4" />
            <span>Làm Ngay Trong 15 Phút</span>
          </div>
          <ol className="list-decimal space-y-2 pl-4 text-xs text-slate-700 dark:text-zinc-200">
            {analysis.quickWins.map((win, idx) => (
              <li key={idx}>{win}</li>
            ))}
          </ol>

          {analysis.bottlenecks.length > 0 && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-3 text-[11px] text-rose-900 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-200 space-y-1">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>Cảnh báo nút cổ chai</span>
              </div>
              {analysis.bottlenecks.map((b, i) => (
                <div key={i}>• {b}</div>
              ))}
            </div>
          )}
        </LiquidGlassCard>
      </div>

      {/* Prioritized Recommendations */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Thứ Tự Nâng Cấp Tối Ưu Nhất ({analysis.recommendations.length} đề xuất • Xếp theo ROI)
        </h2>
        <div className="space-y-3">
          {analysis.recommendations.map((rec, idx) => {
            const isOpen = expandedRecIds.has(rec.id);
            return (
              <LiquidGlassCard key={rec.id} className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-400 dark:text-zinc-500">
                        #{idx + 1}
                      </span>
                      <LiquidGlassBadge label={`Ưu tiên ${rec.priority}`} tone={priorityTone(rec.priority)} />
                      <LiquidGlassBadge label={`ROI ${rec.roiScore}/100`} tone="INFO" />
                      {rec.completedByUser && (
                        <LiquidGlassBadge label="✓ Đã hoàn thành" tone="F2P" />
                      )}
                      {rec.learnedBoost !== 0 && !rec.completedByUser && (
                        <LiquidGlassBadge
                          label={`AI học ${rec.learnedBoost > 0 ? '+' : ''}${rec.learnedBoost}`}
                          tone={rec.learnedBoost > 0 ? 'F2P' : 'EPIC'}
                        />
                      )}
                      {rec.mayorSynergy && (
                        <LiquidGlassBadge label={rec.mayorSynergy} tone="F2P" />
                      )}
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {rec.title}
                    </h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-zinc-300">
                      <span><strong>Hiện tại:</strong> {rec.currentLabel}</span>
                      <span><strong>Mục tiêu:</strong> {rec.targetLabel}</span>
                      <span><strong>Thời gian:</strong> {rec.estTime}</span>
                      <span><strong>Chi phí:</strong> {rec.estCost}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-1.5">
                    {!rec.completedByUser && !rec.dismissedByUser ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleAdvisorFeedback(rec.id, rec.pillar, 'complete')}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-300 cursor-pointer"
                        >
                          <Check className="h-3 w-3" />
                          <span>Đã xong</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdvisorFeedback(rec.id, rec.pillar, 'helpful')}
                          className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2 py-1 text-[11px] font-semibold text-sky-700 hover:bg-sky-100 dark:border-sky-400/25 dark:bg-sky-500/10 dark:text-sky-300 cursor-pointer"
                        >
                          <ThumbsUp className="h-3 w-3" />
                          <span>Chuẩn</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdvisorFeedback(rec.id, rec.pillar, 'dismiss')}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 cursor-pointer"
                        >
                          <span>Ẩn tạm</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAdvisorFeedback(rec.id, rec.pillar, 'restore')}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 cursor-pointer"
                      >
                        <span>Khôi phục</span>
                      </button>
                    )}
                    <LiquidGlassButton
                      size="sm"
                      variant={isOpen ? 'primary' : 'secondary'}
                      onClick={() => toggleRec(rec.id)}
                    >
                      <span>{isOpen ? 'Thu gọn' : 'Cách nhanh nhất'}</span>
                      <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </LiquidGlassButton>
                    {rec.quickJumpTab && (
                      <LiquidGlassButton
                        size="sm"
                        variant="ghost"
                        onClick={() => onNavigateTab(rec.quickJumpTab!)}
                      >
                        <span>Mở</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </LiquidGlassButton>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-700 dark:text-zinc-200">
                  <strong className="text-emerald-700 dark:text-emerald-300">Lợi ích:</strong> {rec.expectedGain} — <WikiLinkedText text={rec.whyNow} onOpenWiki={onOpenWiki} />
                </p>

                {isOpen && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs dark:border-white/10 dark:bg-black/25 space-y-1.5">
                    <div className="font-bold text-slate-900 dark:text-white">
                      Các bước thực hiện nhanh nhất:
                    </div>
                    <ol className="list-decimal space-y-1.5 pl-4 text-slate-700 dark:text-zinc-200">
                      {rec.fastestSteps.map((step, i) => (
                        <li key={i}><WikiLinkedText text={step} onOpenWiki={onOpenWiki} /></li>
                      ))}
                    </ol>
                  </div>
                )}
              </LiquidGlassCard>
            );
          })}
        </div>
      </div>
      </>
      )}
    </div>
  );
}
