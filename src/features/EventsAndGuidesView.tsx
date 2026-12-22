import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Backpack,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  Gift,
  Layers,
  MapPin,
  Rocket,
  Search,
  Sparkles,
} from 'lucide-react';
import { EVENT_DETAIL_GUIDES, FEATURE_GUIDES } from '../data/eventsAndFeatures';
import { SKILL_GLOBAL_TIPS, SKILL_GUIDES, STAT_GUIDES } from '../data/skillsAndStats';
import {
  COLLECTION_SPEED_GUIDES,
  CORE_UPGRADE_GUIDES,
  type CollectionCategory,
  type CollectionPriority,
} from '../data/fastUpgradeGuides';
import { formatCountdown, getUpcomingEvents } from '../lib/skyblockTime';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { CustomSelect } from '../components/liquid-glass/CustomSelect';
import { WikiAssetIcon } from '../components/WikiAssetIcon';
import { WikiLinkedText } from '../components/WikiLinkedText';
import type { AssetMap } from '../lib/assetMap';
import type { NavTarget } from '../lib/navigation';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';

interface EventsAndGuidesViewProps {
  assetMap: AssetMap;
  onOpenWiki: (target: WikiDrawerTarget) => void;
  onNavigateTab?: (target: NavTarget) => void;
  forcedSubTab?: 'events' | 'skills' | 'collections' | 'upgrades';
  onSwitchSubTab?: (tab: 'events' | 'skills' | 'collections' | 'upgrades') => void;
}

export function EventsAndGuidesView({
  assetMap,
  onOpenWiki,
  onNavigateTab,
  forcedSubTab,
  onSwitchSubTab,
}: EventsAndGuidesViewProps) {
  const [internalSubTab, setInternalSubTab] = useState<'events' | 'skills' | 'collections' | 'upgrades' | 'features'>('events');
  const [showFeaturesInUpgrades, setShowFeaturesInUpgrades] = useState(false);
  const subTab: 'events' | 'skills' | 'collections' | 'upgrades' | 'features' = forcedSubTab
    ? forcedSubTab === 'upgrades' && showFeaturesInUpgrades
      ? 'features'
      : forcedSubTab
    : internalSubTab;
  const setSubTab = (next: 'events' | 'skills' | 'collections' | 'upgrades' | 'features') => {
    if (forcedSubTab && onSwitchSubTab) {
      if (next === 'features') {
        setShowFeaturesInUpgrades(true);
        onSwitchSubTab('upgrades');
      } else {
        setShowFeaturesInUpgrades(false);
        onSwitchSubTab(next);
      }
    } else {
      setInternalSubTab(next);
    }
  };
  const [now, setNow] = useState(Date.now());
  const [query, setQuery] = useState('');
  const [eventFilter, setEventFilter] = useState<'ALL' | 'active' | '24h'>('ALL');
  const [featureCat, setFeatureCat] = useState<string>('ALL');
  const [colCategory, setColCategory] = useState<'ALL' | CollectionCategory>('ALL');
  const [colPriority, setColPriority] = useState<'ALL' | CollectionPriority>('ALL');
  const [expandedEventIds, setExpandedEventIds] = useState<Set<string>>(() => new Set());
  const [expandedSkillKeys, setExpandedSkillKeys] = useState<Set<string>>(() => new Set());
  const [expandedUpgradeIds, setExpandedUpgradeIds] = useState<Set<string>>(() => new Set(['magical-power', 'minion-slots']));
  const [copiedCoords, setCopiedCoords] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const toggleSkillRoadmap = (key: string) => {
    setExpandedSkillKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleUpgrade = (id: string) => {
    setExpandedUpgradeIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(id);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const toggleEventDetail = (id: string) => {
    setExpandedEventIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const copyCoords = (coords: string) => {
    Promise.resolve(navigator.clipboard?.writeText(coords)).catch(() => {});
    setCopiedCoords(coords);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedCoords(null);
      copyTimerRef.current = null;
    }, 1500);
  };

  const q = query.trim().toLowerCase();

  const events = getUpcomingEvents(now).filter((ev) => {
    if (eventFilter === 'active' && ev.status !== 'active') return false;
    if (eventFilter === '24h' && ev.status !== 'active' && ev.startsInMs > 86_400_000) return false;
    if (q) {
      const detail = EVENT_DETAIL_GUIDES[ev.id];
      const matchBasic = ev.name.toLowerCase().includes(q) || ev.shortDesc.toLowerCase().includes(q);
      const matchDetail =
        detail &&
        (detail.location.toLowerCase().includes(q) ||
          detail.prepGear.some((g) => g.toLowerCase().includes(q)) ||
          detail.steps.some((s) => s.toLowerCase().includes(q)) ||
          detail.rewards.some((r) => r.toLowerCase().includes(q)));
      if (!matchBasic && !matchDetail) return false;
    }
    return true;
  });

  const guides = FEATURE_GUIDES.filter((g) => {
    if (featureCat !== 'ALL' && g.category !== featureCat) return false;
    if (q && !g.title.toLowerCase().includes(q) && !g.summary.toLowerCase().includes(q)) return false;
    return true;
  });

  const skills = SKILL_GUIDES.filter(
    (s) =>
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.earlyMethod.toLowerCase().includes(q) ||
      s.midLateMethod.toLowerCase().includes(q) ||
      s.wisdomSources.toLowerCase().includes(q) ||
      s.xpPerHour.toLowerCase().includes(q) ||
      s.proTips.some((t) => t.toLowerCase().includes(q)) ||
      s.whereToGet.some((w) => w.item.toLowerCase().includes(q) || w.how.toLowerCase().includes(q))
  );

  const collections = COLLECTION_SPEED_GUIDES.filter((c) => {
    if (colCategory !== 'ALL' && c.category !== colCategory) return false;
    if (colPriority !== 'ALL' && c.priority !== colPriority) return false;
    if (
      q &&
      !c.name.toLowerCase().includes(q) &&
      !c.keyUnlocks.toLowerCase().includes(q) &&
      !c.fastestMethod.toLowerCase().includes(q) &&
      !c.minionSetup.toLowerCase().includes(q) &&
      !c.proTip.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  const upgrades = CORE_UPGRADE_GUIDES.filter(
    (u) =>
      !q ||
      u.title.toLowerCase().includes(q) ||
      u.summary.toLowerCase().includes(q) ||
      u.category.toLowerCase().includes(q) ||
      u.fastestSteps.some((st) => st.toLowerCase().includes(q)) ||
      u.proTips.some((tp) => tp.toLowerCase().includes(q))
  );

  return (
    <div className="space-y-5">
      <LiquidGlassCard variant="elevated" className="p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {forcedSubTab === 'skills'
                ? 'Cày Nhanh 12 Skills (Tối Ưu Wisdom)'
                : forcedSubTab === 'collections'
                ? '20 Collections Cốt Lõi Cần Mở Sớm'
                : forcedSubTab === 'upgrades'
                ? 'Hệ Thống Nâng Cấp & Cơ Chế SkyBlock'
                : 'Lịch Sự Kiện SkyBlock Live'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-300">
              {forcedSubTab === 'skills'
                ? 'Lộ trình từ Early → Late, XP/giờ và danh sách nguồn Wisdom tốt nhất cho từng kỹ năng.'
                : forcedSubTab === 'collections'
                ? 'Ưu tiên mở khóa thực chiến, setup Minion khuyên dùng và thời gian hoàn thành.'
                : forcedSubTab === 'upgrades'
                ? '8 trụ cột bắt buộc phải nâng nhanh nhất cùng cẩm nang toàn bộ cơ chế quan trọng.'
                : 'Đếm ngược trực tiếp, tọa độ, đồ cần chuẩn bị và mẹo tối đa phần thưởng từng sự kiện.'}
            </p>
          </div>

          {!forcedSubTab && (
            <div className="flex flex-wrap gap-2">
              <LiquidGlassButton
                size="sm"
                variant={subTab === 'events' ? 'primary' : 'secondary'}
                active={subTab === 'events'}
                onClick={() => setSubTab('events')}
              >
                <Calendar className="h-3.5 w-3.5" />
                <span>Lịch Sự Kiện</span>
              </LiquidGlassButton>
              <LiquidGlassButton
                size="sm"
                variant={subTab === 'skills' ? 'primary' : 'secondary'}
                active={subTab === 'skills'}
                onClick={() => setSubTab('skills')}
              >
                <Award className="h-3.5 w-3.5" />
                <span>Skills Cấp Tốc</span>
              </LiquidGlassButton>
              <LiquidGlassButton
                size="sm"
                variant={subTab === 'collections' ? 'primary' : 'secondary'}
                active={subTab === 'collections'}
                onClick={() => setSubTab('collections')}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Collections Tốc Độ</span>
              </LiquidGlassButton>
              <LiquidGlassButton
                size="sm"
                variant={subTab === 'upgrades' ? 'primary' : 'secondary'}
                active={subTab === 'upgrades'}
                onClick={() => setSubTab('upgrades')}
              >
                <Rocket className="h-3.5 w-3.5" />
                <span>Nâng Cấp Cấp Tốc</span>
              </LiquidGlassButton>
              <LiquidGlassButton
                size="sm"
                variant={subTab === 'features' ? 'primary' : 'secondary'}
                active={subTab === 'features'}
                onClick={() => setSubTab('features')}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Tính Năng</span>
              </LiquidGlassButton>
            </div>
          )}

          {forcedSubTab === 'upgrades' && (
            <div className="flex flex-wrap gap-2 shrink-0">
              <LiquidGlassButton
                size="sm"
                variant={!showFeaturesInUpgrades ? 'primary' : 'secondary'}
                active={!showFeaturesInUpgrades}
                onClick={() => setShowFeaturesInUpgrades(false)}
              >
                <Rocket className="h-3.5 w-3.5" />
                <span>8 Trụ Cột Nâng Nhanh</span>
              </LiquidGlassButton>
              <LiquidGlassButton
                size="sm"
                variant={showFeaturesInUpgrades ? 'primary' : 'secondary'}
                active={showFeaturesInUpgrades}
                onClick={() => setShowFeaturesInUpgrades(true)}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Cẩm Nang Cơ Chế</span>
              </LiquidGlassButton>
            </div>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className={`relative ${subTab === 'collections' ? 'sm:col-span-6' : 'sm:col-span-8'}`}>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm sự kiện, kỹ năng, collection, MP, powder, minion, tính năng..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/30 dark:text-white dark:placeholder-zinc-400"
            />
          </div>
          {subTab === 'collections' && (
            <>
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
            </>
          )}
          {subTab !== 'collections' && (
            <div className="sm:col-span-4">
              {subTab === 'events' && (
                <CustomSelect
                  value={eventFilter}
                  onChange={setEventFilter}
                  options={[
                    { value: 'ALL', label: 'Tất cả sự kiện' },
                    { value: 'active', label: 'Đang diễn ra ngay' },
                    { value: '24h', label: 'Sắp diễn ra trong 24h' },
                  ]}
                />
              )}
              {subTab === 'features' && (
                <CustomSelect
                  value={featureCat}
                  onChange={setFeatureCat}
                  options={[
                    { value: 'ALL', label: 'Mọi danh mục' },
                    { value: 'F2P Survival', label: 'F2P Survival' },
                    { value: 'Core', label: 'Core' },
                    { value: 'Money', label: 'Kiếm tiền' },
                    { value: 'Combat', label: 'Combat' },
                    { value: 'Gathering', label: 'Gathering' },
                  ]}
                />
              )}
            </div>
          )}
        </div>
      </LiquidGlassCard>

      {subTab === 'events' && (
        events.length === 0 ? (
          <LiquidGlassCard className="p-6 text-center text-sm text-slate-500 dark:text-zinc-400">
            Không tìm thấy sự kiện nào khớp bộ lọc hiện tại.
          </LiquidGlassCard>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {events.map((ev) => {
              const detail = EVENT_DETAIL_GUIDES[ev.id];
              const isOpen = expandedEventIds.has(ev.id);
              return (
                <LiquidGlassCard key={ev.id} className="flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <WikiAssetIcon assetMap={assetMap} name={ev.wikiTitle} size="md" />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{ev.name}</h3>
                            {ev.status === 'active' && <LiquidGlassBadge label="ĐANG DIỄN RA" tone="F2P" />}
                          </div>
                          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">{ev.shortDesc}</p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right font-mono text-sm font-bold text-sky-700 dark:text-cyan-300">
                        {ev.status === 'active'
                          ? `Còn ${formatCountdown(ev.endsInMs)}`
                          : formatCountdown(ev.startsInMs)}
                      </div>
                    </div>

                    {detail && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-xs dark:border-white/10 dark:bg-white/[0.03]">
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-1.5 text-slate-700 dark:text-zinc-200">
                            <Clock className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                            <span>{detail.schedule}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-600 dark:text-zinc-300">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            <span className="truncate">{detail.location}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyCoords(detail.coords)}
                          title="Sao chép tọa độ"
                          className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-black/40 dark:text-zinc-200 cursor-pointer"
                        >
                          <span>{detail.coords}</span>
                          {copiedCoords === detail.coords ? (
                            <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Copy className="h-3 w-3 text-slate-400 dark:text-zinc-400" />
                          )}
                        </button>
                      </div>
                    )}

                    <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200">
                      <Sparkles className="mr-1 inline h-3.5 w-3.5" />
                      <strong>Chiến thuật sự kiện:</strong> {ev.f2pTip}
                    </div>

                    {detail && isOpen && (
                      <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-white p-4 text-xs dark:border-white/10 dark:bg-black/25">
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white">Yêu cầu: </span>
                          <span className="text-slate-700 dark:text-zinc-300">{detail.requirement}</span>
                        </div>

                        <div>
                          <div className="mb-1.5 flex items-center gap-1.5 font-bold text-sky-700 dark:text-sky-300">
                            <Backpack className="h-3.5 w-3.5" /> Chuẩn bị trước sự kiện
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {detail.prepGear.map((gear) => (
                              <span
                                key={gear}
                                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200"
                              >
                                {gear}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="mb-1.5 font-bold text-slate-900 dark:text-white">
                            Quy trình từng bước chi tiết
                          </div>
                          <ol className="list-decimal space-y-1.5 pl-4 leading-relaxed text-slate-700 dark:text-zinc-300">
                            {detail.steps.map((step, idx) => (
                              <li key={idx}>{step}</li>
                            ))}
                          </ol>
                        </div>

                        <div>
                          <div className="mb-1 flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
                            <Gift className="h-3.5 w-3.5" /> Phần thưởng nên ưu tiên
                          </div>
                          <ul className="space-y-1 text-slate-700 dark:text-zinc-300">
                            {detail.rewards.map((rw, idx) => (
                              <li key={idx}>• {rw}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-amber-900 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-200">
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-300" />
                          <span>
                            <strong>Lưu ý:</strong> {detail.mistakeToAvoid}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    {detail ? (
                      <LiquidGlassButton
                        size="sm"
                        variant={isOpen ? 'primary' : 'secondary'}
                        onClick={() => toggleEventDetail(ev.id)}
                      >
                        <span>{isOpen ? 'Thu gọn hướng dẫn' : 'Hướng dẫn chi tiết'}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                        />
                      </LiquidGlassButton>
                    ) : (
                      <span />
                    )}
                    <LiquidGlassButton
                      size="sm"
                      variant="ghost"
                      onClick={() => onOpenWiki({ title: ev.wikiTitle, category: 'Event' })}
                    >
                      <span>Đọc chi tiết Wiki</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </LiquidGlassButton>
                  </div>
                </LiquidGlassCard>
              );
            })}
          </div>
        )
      )}

      {subTab === 'skills' && (
        <div className="space-y-6">
          <LiquidGlassCard className="p-5">
            <h2 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-amber-800 dark:text-amber-300">
              <Sparkles className="h-4 w-4" /> Mẹo Vàng Tăng Tốc Mọi Skill (Skill Wisdom & Buffs)
            </h2>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
              {SKILL_GLOBAL_TIPS.map((tip) => (
                <div
                  key={tip.title}
                  className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs dark:border-amber-400/20 dark:bg-amber-500/[0.07]"
                >
                  <div className="font-bold text-slate-900 dark:text-white">{tip.title}</div>
                  <p className="mt-1 leading-relaxed text-slate-700 dark:text-zinc-300">
                    <WikiLinkedText text={tip.detail} onOpenWiki={onOpenWiki} />
                  </p>
                  <p className="mt-1.5 rounded-lg bg-white/80 px-2 py-1 text-[11px] text-amber-900 dark:bg-black/30 dark:text-amber-200">
                    📍 <strong>Nơi lấy:</strong> <WikiLinkedText text={tip.whereToGet} onOpenWiki={onOpenWiki} />
                  </p>
                </div>
              ))}
            </div>
          </LiquidGlassCard>

          <div>
            <h2 className="mb-3 font-display text-lg font-bold text-slate-900 dark:text-white">
              Cách Nâng Nhanh 12 Skills (0 → Max Level)
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {skills.map((s) => (
                <LiquidGlassCard key={s.key} className="flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">{s.name}</h3>
                      <LiquidGlassBadge label={`Max Lv.${s.maxLevel}`} tone="INFO" />
                    </div>
                    <p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      🎁 {s.statReward}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                      ⚡ Tốc độ: {s.xpPerHour}
                    </p>
                    <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-zinc-300">
                      <div><strong className="text-slate-900 dark:text-white">• Đầu game:</strong> <WikiLinkedText text={s.earlyMethod} onOpenWiki={onOpenWiki} /></div>
                      <div><strong className="text-slate-900 dark:text-white">• Giữa/Cuối:</strong> <WikiLinkedText text={s.midLateMethod} onOpenWiki={onOpenWiki} /></div>
                      <div><strong className="text-amber-700 dark:text-amber-300">• Wisdom / Buff:</strong> <WikiLinkedText text={s.wisdomSources} onOpenWiki={onOpenWiki} /></div>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {s.maxWisdomStack.map((ws) => (
                        <span
                          key={ws}
                          className="rounded-md border border-amber-200 bg-amber-50/70 px-1.5 py-0.5 text-[10px] font-medium text-amber-900 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-200"
                        >
                          {ws}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSkillRoadmap(s.key)}
                      className="mt-2.5 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-sky-400 hover:text-sky-700 dark:border-white/15 dark:bg-black/30 dark:text-zinc-200 cursor-pointer"
                    >
                      <span>{expandedSkillKeys.has(s.key) ? 'Ẩn lộ trình 3 chặng' : 'Xem lộ trình cấp tốc 0 → Max'}</span>
                      <ChevronDown className={`h-3.5 w-3.5 transition-transform ${expandedSkillKeys.has(s.key) ? 'rotate-180' : ''}`} />
                    </button>
                    {expandedSkillKeys.has(s.key) && (
                      <div className="mt-2 space-y-1.5 rounded-lg border border-sky-200 bg-sky-50/60 p-2.5 text-[11px] dark:border-sky-400/20 dark:bg-sky-500/[0.06]">
                        {s.stageRoadmap.map((st) => (
                          <div key={st.range} className="space-y-0.5">
                            <div className="font-bold text-sky-800 dark:text-sky-300">
                              {st.range}: <WikiLinkedText text={st.method} onOpenWiki={onOpenWiki} />
                            </div>
                            <div className="text-slate-600 dark:text-zinc-300">
                              <WikiLinkedText text={st.note} onOpenWiki={onOpenWiki} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {s.proTips.length > 0 && (
                      <ul className="mt-2.5 space-y-1 rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5 text-[11px] text-emerald-900 dark:border-emerald-400/20 dark:bg-emerald-500/[0.08] dark:text-emerald-200">
                        {s.proTips.map((tip, i) => (
                          <li key={i}>💡 <WikiLinkedText text={tip} onOpenWiki={onOpenWiki} /></li>
                        ))}
                      </ul>
                    )}
                    {s.whereToGet.length > 0 && (
                      <div className="mt-2.5 space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-[11px] dark:border-white/10 dark:bg-white/[0.03]">
                        <div className="font-bold text-slate-800 dark:text-zinc-100">📍 Nơi mua / kiếm nhanh:</div>
                        {s.whereToGet.map((src) => (
                          <div key={src.item} className="flex items-start justify-between gap-2 text-slate-600 dark:text-zinc-300">
                            <div>
                              <strong className="text-sky-700 dark:text-sky-300">{src.item}:</strong> <WikiLinkedText text={src.how} onOpenWiki={onOpenWiki} />
                            </div>
                            <button
                              type="button"
                              onClick={() => onOpenWiki({ title: src.wikiTitle })}
                              className="shrink-0 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-sky-700 hover:border-sky-400 dark:border-white/15 dark:bg-black/40 dark:text-sky-300 cursor-pointer"
                            >
                              Wiki
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="mt-3 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-[11px] text-sky-800 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-200">
                    🛡️ Đồ khuyên dùng: <WikiLinkedText text={s.bestGear} onOpenWiki={onOpenWiki} />
                  </div>
                </LiquidGlassCard>
              ))}
            </div>
          </div>

          <div>
            <h2 className="mb-3 font-display text-lg font-bold text-slate-900 dark:text-white">
              Cách Tăng Các Chỉ Số Cốt Lõi (Stats)
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {STAT_GUIDES.map((st) => (
                <LiquidGlassCard key={st.name} className="p-5">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">{st.name}</h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">{st.meaning}</p>
                  <ul className="mt-3 space-y-1.5 text-xs text-slate-700 dark:text-zinc-300">
                    {st.howToIncrease.map((step, i) => (
                      <li key={i}>• <WikiLinkedText text={step} onOpenWiki={onOpenWiki} /></li>
                    ))}
                  </ul>
                </LiquidGlassCard>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'collections' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-zinc-300">
            <span>Hiển thị <strong>{collections.length}</strong> / {COLLECTION_SPEED_GUIDES.length} Collections quan trọng nhất</span>
            <span className="text-amber-700 dark:text-amber-300 font-semibold">Ưu tiên Redstone → Cobble → Ender Pearl → String → Emerald → Mithril</span>
          </div>
          {collections.length === 0 ? (
            <LiquidGlassCard className="p-6 text-center text-sm text-slate-500 dark:text-zinc-400">
              Không tìm thấy Collection nào khớp bộ lọc.
            </LiquidGlassCard>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {collections.map((c) => {
                const prioTone = c.priority === 'Bắt buộc' ? 'SPECIAL' : c.priority === 'Rất quan trọng' ? 'LEGENDARY' : 'INFO';
                return (
                  <LiquidGlassCard key={c.id} className="flex flex-col justify-between p-4 sm:p-5 space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <LiquidGlassBadge label={c.priority} tone={prioTone} />
                            <LiquidGlassBadge label={c.category} tone="INFO" />
                          </div>
                          <h3 className="mt-1.5 font-display text-base font-bold text-slate-900 dark:text-white">
                            {c.name} <span className="font-mono text-xs font-normal text-slate-500 dark:text-zinc-400">({c.targetTier})</span>
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenWiki({ title: c.wikiTitle })}
                          className="shrink-0 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-sky-700 hover:border-sky-400 dark:border-white/15 dark:bg-black/30 dark:text-sky-300 cursor-pointer"
                        >
                          Wiki
                        </button>
                      </div>
                      <div className="space-y-1.5 text-xs text-slate-700 dark:text-zinc-300">
                        <div><strong className="text-emerald-700 dark:text-emerald-300">• Mở khóa:</strong> <WikiLinkedText text={c.keyUnlocks} onOpenWiki={onOpenWiki} /></div>
                        <div><strong className="text-slate-900 dark:text-white">• Cách nhanh nhất:</strong> <WikiLinkedText text={c.fastestMethod} onOpenWiki={onOpenWiki} /></div>
                        <div><strong className="text-sky-700 dark:text-sky-300">• Setup Minion:</strong> <WikiLinkedText text={c.minionSetup} onOpenWiki={onOpenWiki} /></div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400">⏱ Thời gian ước tính: <strong>{c.estTime}</strong></div>
                      </div>
                    </div>
                    <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-[11px] text-amber-900 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-200">
                      💡 <WikiLinkedText text={c.proTip} onOpenWiki={onOpenWiki} />
                    </div>
                  </LiquidGlassCard>
                );
              })}
            </div>
          )}
        </div>
      )}

      {subTab === 'upgrades' && (
        <div className="space-y-4">
          {upgrades.length === 0 ? (
            <LiquidGlassCard className="p-6 text-center text-sm text-slate-500 dark:text-zinc-400">
              Không tìm thấy hướng dẫn nâng cấp nào khớp từ khóa.
            </LiquidGlassCard>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {upgrades.map((u) => {
                const isOpen = expandedUpgradeIds.has(u.id);
                const prioTone = u.priority === 'S' ? 'SPECIAL' : u.priority === 'A' ? 'LEGENDARY' : 'INFO';
                return (
                  <LiquidGlassCard key={u.id} className="flex flex-col justify-between p-5 space-y-3">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <LiquidGlassBadge label={`Ưu tiên ${u.priority}`} tone={prioTone} />
                          <LiquidGlassBadge label={u.category} tone="INFO" />
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenWiki({ title: u.wikiTitle })}
                          className="text-[11px] font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
                        >
                          Wiki
                        </button>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        {u.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-zinc-300">
                        <WikiLinkedText text={u.summary} onOpenWiki={onOpenWiki} />
                      </p>
                      <div className="grid grid-cols-1 gap-1.5 rounded-xl border border-slate-200 bg-slate-50/80 p-2.5 text-[11px] sm:grid-cols-2 dark:border-white/10 dark:bg-white/[0.03]">
                        <div><strong className="text-slate-800 dark:text-zinc-100">Mốc mục tiêu:</strong> <span className="text-slate-600 dark:text-zinc-300">{u.quickTarget}</span></div>
                        <div><strong className="text-slate-800 dark:text-zinc-100">Chi phí / YC:</strong> <span className="text-slate-600 dark:text-zinc-300">{u.estCostOrReq}</span></div>
                      </div>

                      {isOpen && (
                        <div className="space-y-2.5 pt-1 text-xs">
                          <ol className="list-decimal space-y-1.5 pl-4 leading-relaxed text-slate-700 dark:text-zinc-200">
                            {u.fastestSteps.map((step, i) => (
                              <li key={i}><WikiLinkedText text={step} onOpenWiki={onOpenWiki} /></li>
                            ))}
                          </ol>
                          {u.proTips.length > 0 && (
                            <ul className="space-y-1 rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5 text-[11px] text-emerald-900 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200">
                              {u.proTips.map((tp, i) => (
                                <li key={i}>💡 <WikiLinkedText text={tp} onOpenWiki={onOpenWiki} /></li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <LiquidGlassButton
                        size="sm"
                        variant={isOpen ? 'primary' : 'secondary'}
                        onClick={() => toggleUpgrade(u.id)}
                      >
                        <span>{isOpen ? 'Thu gọn' : 'Xem các bước chi tiết'}</span>
                        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </LiquidGlassButton>
                      {u.quickJumpTab && onNavigateTab && (
                        <LiquidGlassButton
                          size="sm"
                          variant="ghost"
                          onClick={() => onNavigateTab(u.quickJumpTab!)}
                        >
                          <span>Đi tới công cụ</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </LiquidGlassButton>
                      )}
                    </div>
                  </LiquidGlassCard>
                );
              })}
            </div>
          )}
        </div>
      )}

      {subTab === 'features' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {guides.map((g) => (
            <LiquidGlassCard key={g.id} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <WikiAssetIcon assetMap={assetMap} name={g.wikiTitle} size="sm" rounded="lg" />
                  <div>
                    <LiquidGlassBadge label={g.category} tone="INFO" />
                    <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900 dark:text-white">{g.title}</h3>
                  </div>
                </div>
                <LiquidGlassButton
                  size="sm"
                  variant="ghost"
                  onClick={() => onOpenWiki({ title: g.wikiTitle })}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </LiquidGlassButton>
              </div>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{g.summary}</p>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {g.steps.map((s, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="font-mono font-semibold text-sky-700 dark:text-cyan-300">{idx + 1}.</span>
                    <span><WikiLinkedText text={s} onOpenWiki={onOpenWiki} /></span>
                  </li>
                ))}
              </ul>
            </LiquidGlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
