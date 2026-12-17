import { useEffect, useState } from 'react';
import { Award, BookOpen, Calendar, ExternalLink, Search, Sparkles } from 'lucide-react';
import { FEATURE_GUIDES } from '../data/eventsAndFeatures';
import { SKILL_GUIDES, STAT_GUIDES } from '../data/skillsAndStats';
import { formatCountdown, getUpcomingEvents } from '../lib/skyblockTime';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { CustomSelect } from '../components/liquid-glass/CustomSelect';
import { WikiAssetIcon } from '../components/WikiAssetIcon';
import type { AssetMap } from '../lib/assetMap';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';

interface EventsAndGuidesViewProps {
  assetMap: AssetMap;
  onOpenWiki: (target: WikiDrawerTarget) => void;
}

export function EventsAndGuidesView({ assetMap, onOpenWiki }: EventsAndGuidesViewProps) {
  const [subTab, setSubTab] = useState<'events' | 'features' | 'skills'>('events');
  const [now, setNow] = useState(Date.now());
  const [query, setQuery] = useState('');
  const [eventFilter, setEventFilter] = useState<'ALL' | 'active' | '24h'>('ALL');
  const [featureCat, setFeatureCat] = useState<string>('ALL');

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const q = query.trim().toLowerCase();

  const events = getUpcomingEvents(now).filter((ev) => {
    if (eventFilter === 'active' && ev.status !== 'active') return false;
    if (eventFilter === '24h' && ev.status !== 'active' && ev.startsInMs > 86_400_000) return false;
    if (q && !ev.name.toLowerCase().includes(q) && !ev.shortDesc.toLowerCase().includes(q)) return false;
    return true;
  });

  const guides = FEATURE_GUIDES.filter((g) => {
    if (featureCat !== 'ALL' && g.category !== featureCat) return false;
    if (q && !g.title.toLowerCase().includes(q) && !g.summary.toLowerCase().includes(q)) return false;
    return true;
  });

  const skills = SKILL_GUIDES.filter(
    (s) => !q || s.name.toLowerCase().includes(q) || s.earlyMethod.toLowerCase().includes(q) || s.midLateMethod.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-5">
      <LiquidGlassCard variant="elevated" className="p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Sự Kiện, Chỉ Dẫn Tính Năng & Cách Nâng Skills
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-300">
              Lịch sự kiện real-time, hướng dẫn tính năng F2P và cách cày 12 Skills + 10 Chỉ số.
            </p>
          </div>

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
              <span>Skills & Chỉ Số</span>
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
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-8">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm sự kiện, kỹ năng, chỉ số hoặc tính năng..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/30 dark:text-white dark:placeholder-zinc-400"
            />
          </div>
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
        </div>
      </LiquidGlassCard>

      {subTab === 'events' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {events.map((ev) => (
            <LiquidGlassCard key={ev.id} className="flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <WikiAssetIcon assetMap={assetMap} name={ev.wikiTitle} size="md" />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{ev.name}</h3>
                        {ev.status === 'active' && <LiquidGlassBadge label="ĐANG DIỄN RA" tone="F2P" />}
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">{ev.shortDesc}</p>
                    </div>
                  </div>
                  <div className="text-right font-mono text-sm font-bold text-sky-700 dark:text-cyan-300">
                    {ev.status === 'active'
                      ? `Còn ${formatCountdown(ev.endsInMs)}`
                      : formatCountdown(ev.startsInMs)}
                  </div>
                </div>

                <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200">
                  <Sparkles className="mr-1 inline h-3.5 w-3.5" />
                  <strong>Chiến thuật F2P:</strong> {ev.f2pTip}
                </div>
              </div>

              <div className="mt-3 flex justify-end">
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
          ))}
        </div>
      )}

      {subTab === 'skills' && (
        <div className="space-y-6">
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
                    <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-zinc-300">
                      <div><strong className="text-slate-900 dark:text-white">• Đầu game:</strong> {s.earlyMethod}</div>
                      <div><strong className="text-slate-900 dark:text-white">• Giữa/Cuối:</strong> {s.midLateMethod}</div>
                    </div>
                  </div>
                  <div className="mt-3 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-[11px] text-sky-800 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-200">
                    🛡️ Đồ khuyên dùng: {s.bestGear}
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
                      <li key={i}>• {step}</li>
                    ))}
                  </ul>
                </LiquidGlassCard>
              ))}
            </div>
          </div>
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
                    <span>{s}</span>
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
