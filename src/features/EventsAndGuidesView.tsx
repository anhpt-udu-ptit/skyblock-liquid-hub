import { useEffect, useState } from 'react';
import { BookOpen, Calendar, ExternalLink, Sparkles } from 'lucide-react';
import { FEATURE_GUIDES } from '../data/eventsAndFeatures';
import { formatCountdown, getUpcomingEvents } from '../lib/skyblockTime';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { WikiAssetIcon } from '../components/WikiAssetIcon';
import type { AssetMap } from '../lib/assetMap';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';

interface EventsAndGuidesViewProps {
  assetMap: AssetMap;
  onOpenWiki: (target: WikiDrawerTarget) => void;
}

export function EventsAndGuidesView({ assetMap, onOpenWiki }: EventsAndGuidesViewProps) {
  const [subTab, setSubTab] = useState<'events' | 'features'>('events');
  const [now, setNow] = useState(Date.now());
  const [featureCat, setFeatureCat] = useState<string>('ALL');

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const events = getUpcomingEvents(now);
  const guides = FEATURE_GUIDES.filter(
    (g) => featureCat === 'ALL' || g.category === featureCat
  );

  return (
    <div className="space-y-5">
      <LiquidGlassCard variant="elevated" className="p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Sự Kiện Real-Time & Cẩm Nang Tính Năng
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-300">
              Theo dõi lịch sự kiện chính xác theo SkyBlock Epoch và hướng dẫn từng tính năng cho F2P.
            </p>
          </div>

          <div className="flex gap-2">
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
              variant={subTab === 'features' ? 'primary' : 'secondary'}
              active={subTab === 'features'}
              onClick={() => setSubTab('features')}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Chỉ Dẫn Tính Năng</span>
            </LiquidGlassButton>
          </div>
        </div>
      </LiquidGlassCard>

      {subTab === 'events' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {events.map((ev) => (
            <LiquidGlassCard key={ev.id} className="p-5">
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

      {subTab === 'features' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {['ALL', 'F2P Survival', 'Core', 'Money', 'Combat', 'Gathering'].map((cat) => (
              <LiquidGlassButton
                key={cat}
                size="sm"
                variant={featureCat === cat ? 'primary' : 'ghost'}
                active={featureCat === cat}
                onClick={() => setFeatureCat(cat)}
              >
                {cat === 'ALL' ? 'Tất cả' : cat}
              </LiquidGlassButton>
            ))}
          </div>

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
        </div>
      )}
    </div>
  );
}
