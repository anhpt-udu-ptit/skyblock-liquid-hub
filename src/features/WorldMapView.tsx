import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Circle,
  Copy,
  ExternalLink,
  Layers,
  MapPin,
  Navigation,
  RotateCcw,
  Search,
  Skull,
  Sparkles,
  UserCheck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ISLANDS, type IslandNode } from '../data/islands';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { WikiAssetIcon } from '../components/WikiAssetIcon';
import type { AssetMap } from '../lib/assetMap';
import type { FairySoulEntry } from '../lib/fairySouls';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';

export interface IslandMapMeta {
  url: string;
  fileTitle: string;
  width: number;
  height: number;
}

const SKILL_COLORS: Record<IslandNode['skillFocus'], string> = {
  General: '#0284c7',
  Farming: '#16a34a',
  Mining: '#64748b',
  Combat: '#dc2626',
  Foraging: '#059669',
  Fishing: '#2563eb',
  Rift: '#9333ea',
};

function parseCoordsXZ(coordsStr: string): { x: number; z: number } | null {
  const nums = coordsStr.match(/-?\d+/g);
  if (!nums || nums.length < 3) return null;
  const x = Number(nums[0]);
  const z = Number(nums[2]);
  if (Number.isNaN(x) || Number.isNaN(z)) return null;
  return { x, z };
}

interface WorldMapViewProps {
  assetMap: AssetMap;
  islandMaps: Record<string, IslandMapMeta>;
  fairySouls: FairySoulEntry[];
  collectedFairySouls: Set<string>;
  onToggleFairySoul: (id: string) => void;
  onOpenWiki: (target: WikiDrawerTarget) => void;
}

export function WorldMapView({
  assetMap,
  islandMaps,
  fairySouls,
  collectedFairySouls,
  onToggleFairySoul,
  onOpenWiki,
}: WorldMapViewProps) {
  const [selectedId, setSelectedId] = useState<string>('hub');
  const [viewMode, setViewMode] = useState<'real' | 'network'>('real');
  const [detailTab, setDetailTab] = useState<'npcs' | 'zones' | 'mobs' | 'souls'>('npcs');
  const [showNpcPins, setShowNpcPins] = useState(true);
  const [showZonePins, setShowZonePins] = useState(true);
  const [showSoulPins, setShowSoulPins] = useState(false);
  const [filterSkill, setFilterSkill] = useState<string>('ALL');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const mapViewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  useEffect(() => {
    const el = mapViewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      setZoom((prev) => Math.max(0.7, Math.min(4.0, Number((prev * factor).toFixed(2)))));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [viewMode]);

  const [copiedCoords, setCopiedCoords] = useState<string | null>(null);
  const [mapQuery, setMapQuery] = useState('');
  const [highlightedName, setHighlightedName] = useState<string | null>(null);

  const selectedIsland = useMemo(
    () => ISLANDS.find((i) => i.id === selectedId) ?? ISLANDS[0],
    [selectedId]
  );

  const currentMapMeta = islandMaps[selectedIsland.id];
  const publicMapMeta = islandMaps['public-islands'];

  const visibleIslands = useMemo(() => {
    if (filterSkill === 'ALL') return ISLANDS;
    return ISLANDS.filter((i) => i.skillFocus === filterSkill || i.id === 'hub');
  }, [filterSkill]);

  const islandSouls = useMemo(
    () => fairySouls.filter((s) => s.islandId === selectedIsland.id),
    [fairySouls, selectedIsland.id]
  );

  const islandSoulsDone = useMemo(
    () => islandSouls.filter((s) => collectedFairySouls.has(s.id)).length,
    [islandSouls, collectedFairySouls]
  );

  const mapPins = useMemo(() => {
    const cal = selectedIsland.mapCalibration;
    const bounds = selectedIsland.mapBounds;
    if (!cal && !bounds) return [];
    const pins: Array<{
      id: string;
      kind: 'npc' | 'zone' | 'soul';
      label: string;
      coords: string;
      xPct: number;
      yPct: number;
      done?: boolean;
    }> = [];

    const toPct = (x: number, z: number) => {
      if (cal) {
        return {
          xPct: Math.max(2, Math.min(98, cal.anchorXPct + ((x - cal.anchorX) / cal.blocksPerWidth) * 100)),
          yPct: Math.max(2, Math.min(98, cal.anchorYPct + ((z - cal.anchorZ) / cal.blocksPerHeight) * 100)),
        };
      }
      return {
        xPct: Math.max(4, Math.min(96, ((x - bounds!.minX) / (bounds!.maxX - bounds!.minX)) * 100)),
        yPct: Math.max(4, Math.min(96, ((z - bounds!.minZ) / (bounds!.maxZ - bounds!.minZ)) * 100)),
      };
    };

    if (showNpcPins) {
      for (const npc of selectedIsland.npcs) {
        const xz = parseCoordsXZ(npc.coords);
        if (!xz) continue;
        const { xPct, yPct } = toPct(xz.x, xz.z);
        pins.push({ id: `npc-${npc.name}`, kind: 'npc', label: npc.name, coords: npc.coords, xPct, yPct });
      }
    }
    if (showZonePins) {
      for (const zone of selectedIsland.zones) {
        const xz = parseCoordsXZ(zone.coords);
        if (!xz) continue;
        const { xPct, yPct } = toPct(xz.x, xz.z);
        pins.push({ id: `zone-${zone.name}`, kind: 'zone', label: zone.name, coords: zone.coords, xPct, yPct });
      }
    }
    if (showSoulPins) {
      for (const soul of islandSouls) {
        if (soul.x == null || soul.z == null) continue;
        const { xPct, yPct } = toPct(soul.x, soul.z);
        pins.push({
          id: `soul-${soul.id}`,
          kind: 'soul',
          label: `Soul #${soul.number}`,
          coords: soul.coords,
          xPct,
          yPct,
          done: collectedFairySouls.has(soul.id),
        });
      }
    }
    return pins;
  }, [selectedIsland, showNpcPins, showZonePins, showSoulPins, islandSouls, collectedFairySouls]);

  const quickSearchResults = useMemo(() => {
    const q = mapQuery.trim().toLowerCase();
    if (!q) return [];
    const hits: Array<{
      key: string;
      label: string;
      sub: string;
      islandId: string;
      tab: 'npcs' | 'zones';
    }> = [];

    for (const isl of ISLANDS) {
      for (const npc of isl.npcs) {
        if (
          npc.name.toLowerCase().includes(q) ||
          npc.role.toLowerCase().includes(q) ||
          npc.services.toLowerCase().includes(q)
        ) {
          hits.push({
            key: `npc-${isl.id}-${npc.name}`,
            label: npc.name,
            sub: `NPC tại ${isl.name} (${npc.coords})`,
            islandId: isl.id,
            tab: 'npcs',
          });
        }
      }
      for (const z of isl.zones) {
        if (z.name.toLowerCase().includes(q) || z.note.toLowerCase().includes(q)) {
          hits.push({
            key: `zone-${isl.id}-${z.name}`,
            label: z.name,
            sub: `Khu vực tại ${isl.name} (${z.coords})`,
            islandId: isl.id,
            tab: 'zones',
          });
        }
      }
    }
    return hits.slice(0, 10);
  }, [mapQuery]);

  const selectIsland = (id: string) => {
    setSelectedId(id);
    setHighlightedName(null);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const copyText = (text: string) => {
    Promise.resolve(navigator.clipboard?.writeText(text)).catch(() => {});
    setCopiedCoords(text);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedCoords(null);
      copyTimerRef.current = null;
    }, 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Bản Đồ Thực Tế & Danh Bạ NPC
          </h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400">
            Ảnh top-down thực tế từ Hypixel SkyBlock Wiki — kéo để di chuyển, cuộn/bấm để phóng to và xem tọa độ NPC.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LiquidGlassButton
            size="sm"
            variant={viewMode === 'real' ? 'primary' : 'secondary'}
            active={viewMode === 'real'}
            onClick={() => setViewMode('real')}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Bản đồ Đảo Thực Tế</span>
          </LiquidGlassButton>
          <LiquidGlassButton
            size="sm"
            variant={viewMode === 'network' ? 'primary' : 'secondary'}
            active={viewMode === 'network'}
            onClick={() => setViewMode('network')}
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>Sơ đồ 18 Đảo</span>
          </LiquidGlassButton>
        </div>
      </div>

      {/* Island Quick Switcher */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {ISLANDS.map((isl) => {
          const active = isl.id === selectedId;
          return (
            <button
              key={isl.id}
              onClick={() => selectIsland(isl.id)}
              className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-400 dark:bg-sky-500/25'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-sky-400 dark:border-white/10 dark:bg-[#11141c] dark:text-zinc-300'
              }`}
            >
              <span>{isl.name}</span>
              <span
                className={`rounded px-1 text-[10px] ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-zinc-400'
                }`}
              >
                {isl.npcs.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Direct NPC & Zone Search */}
      <div className="relative">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-400" />
          <input
            value={mapQuery}
            onChange={(e) => setMapQuery(e.target.value)}
            placeholder="Tìm NPC hoặc khu vực trên bản đồ (vd: Elizabeth, Maxwell, Maddox, Bubu, Sirius, Melody)..."
            className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 shadow-xs outline-none focus:border-sky-500 dark:border-white/15 dark:bg-[#11141c] dark:text-white dark:placeholder-zinc-400"
          />
        </div>

        {quickSearchResults.length > 0 && (
          <div className="liquid-glass-surface absolute inset-x-0 top-full z-30 mt-2 max-h-72 overflow-y-auto rounded-2xl p-2">
            {quickSearchResults.map((hit) => (
              <button
                key={hit.key}
                onClick={() => {
                  selectIsland(hit.islandId);
                  setDetailTab(hit.tab);
                  setHighlightedName(hit.label);
                  setMapQuery('');
                }}
                className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{hit.label}</div>
                  <div className="text-xs text-slate-500 dark:text-zinc-400">{hit.sub}</div>
                </div>
                <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] uppercase text-sky-700 dark:border-white/10 dark:bg-white/5 dark:text-sky-300">
                  {hit.tab === 'npcs' ? 'NPC' : 'Zone'}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Map Canvas */}
        <LiquidGlassCard className="relative min-h-[520px] overflow-hidden p-3 lg:col-span-7">
          {/* Controls Overlay */}
          <div className="pointer-events-none absolute inset-x-5 top-5 z-20 flex flex-wrap items-start justify-between gap-2">
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
              {viewMode === 'real' ? (
                <>
                  <LiquidGlassButton
                    size="sm"
                    variant={showNpcPins ? 'primary' : 'secondary'}
                    onClick={() => setShowNpcPins((v) => !v)}
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>Pin NPC</span>
                  </LiquidGlassButton>
                  <LiquidGlassButton
                    size="sm"
                    variant={showZonePins ? 'accent' : 'secondary'}
                    onClick={() => setShowZonePins((v) => !v)}
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Pin Khu vực</span>
                  </LiquidGlassButton>
                  <LiquidGlassButton
                    size="sm"
                    variant={showSoulPins ? 'primary' : 'secondary'}
                    onClick={() => setShowSoulPins((v) => !v)}
                  >
                    <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
                    <span>Fairy Souls ({islandSouls.length})</span>
                  </LiquidGlassButton>
                </>
              ) : (
                ['ALL', 'Combat', 'Mining', 'Farming', 'Foraging', 'Fishing', 'Rift'].map((skill) => (
                  <LiquidGlassButton
                    key={skill}
                    size="sm"
                    variant={filterSkill === skill ? 'primary' : 'secondary'}
                    onClick={() => setFilterSkill(skill)}
                  >
                    {skill === 'ALL' ? 'Tất cả' : skill}
                  </LiquidGlassButton>
                ))
              )}
            </div>

            <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
              <LiquidGlassButton
                size="sm"
                variant="secondary"
                onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(2))))}
                aria-label="Thu nhỏ bản đồ"
              >
                <ZoomOut className="h-4 w-4" />
              </LiquidGlassButton>
              <LiquidGlassButton
                size="sm"
                variant="secondary"
                onClick={() => setZoom((z) => Math.min(3.0, Number((z + 0.2).toFixed(2))))}
                aria-label="Phóng to bản đồ"
              >
                <ZoomIn className="h-4 w-4" />
              </LiquidGlassButton>
              <LiquidGlassButton
                size="sm"
                variant="secondary"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                title="Đặt lại góc nhìn"
                aria-label="Đặt lại góc nhìn bản đồ"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </LiquidGlassButton>
            </div>
          </div>

          {viewMode === 'real' ? (
            <div
              ref={mapViewportRef}
              onPointerDown={(e) => {
                dragRef.current = {
                  active: true,
                  startX: e.clientX,
                  startY: e.clientY,
                  origX: pan.x,
                  origY: pan.y,
                };
              }}
              onPointerMove={(e) => {
                if (!dragRef.current.active) return;
                setPan({
                  x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
                  y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
                });
              }}
              onPointerUp={() => {
                dragRef.current.active = false;
              }}
              onPointerLeave={() => {
                dragRef.current.active = false;
              }}
              className="relative flex h-[500px] w-full cursor-grab items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-900 active:cursor-grabbing dark:border-white/10"
            >
              {currentMapMeta ? (
                <div
                  className="relative select-none transition-transform duration-75"
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  }}
                >
                  <img
                    src={currentMapMeta.url}
                    alt={`Bản đồ ${selectedIsland.name}`}
                    draggable={false}
                    className="max-h-[480px] w-auto object-contain"
                  />

                  {/* Interactive Coordinate Pins */}
                  {mapPins.map((pin) => {
                    const isHi = highlightedName === pin.label;
                    return (
                      <button
                        key={pin.id}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          setHighlightedName(pin.label);
                          setDetailTab(
                            pin.kind === 'npc' ? 'npcs' : pin.kind === 'zone' ? 'zones' : 'souls'
                          );
                        }}
                        style={{ left: `${pin.xPct}%`, top: `${pin.yPct}%` }}
                        title={`${pin.label} (${pin.coords})`}
                        className={`group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform ${
                          isHi ? 'z-30 scale-125' : 'z-10 hover:z-20 hover:scale-110'
                        } ${pin.done ? 'opacity-45' : ''}`}
                      >
                        {pin.kind === 'soul' ? (
                          <div
                            className={`flex h-4 w-4 items-center justify-center rounded-full border border-white bg-fuchsia-600 text-[9px] font-bold text-white shadow-md ${
                              isHi ? 'ring-2 ring-amber-300 scale-125' : ''
                            }`}
                          >
                            ✦
                          </div>
                        ) : (
                          <div className="flex flex-col items-center">
                            <div
                              className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold shadow-md whitespace-nowrap ${
                                pin.kind === 'npc'
                                  ? 'border-white bg-sky-600 text-white'
                                  : 'border-white bg-emerald-600 text-white'
                              } ${isHi ? 'ring-2 ring-amber-300' : ''}`}
                            >
                              <span>{pin.label}</span>
                            </div>
                            <span
                              className={`mt-0.5 h-2 w-2 rounded-full border border-white shadow ${
                                pin.kind === 'npc' ? 'bg-sky-400' : 'bg-emerald-400'
                              }`}
                            />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center text-sm text-zinc-300">
                  Đảo <strong>{selectedIsland.name}</strong> chưa có bản đồ top-down trên Wiki. Hãy chuyển sang tab Sơ đồ 18 Đảo hoặc xem tọa độ ở bảng bên phải.
                </div>
              )}

              <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-black/65 px-2.5 py-1 text-[11px] text-white">
                {currentMapMeta ? `${currentMapMeta.fileTitle.replace('File:', '')} • Zoom ${Math.round(zoom * 100)}% • Lăn chuột để Zoom` : selectedIsland.name}
              </div>
            </div>
          ) : (
            <div className="relative h-[500px] w-full overflow-auto rounded-xl border border-slate-200 bg-slate-900 dark:border-white/10">
              <div
                className="relative h-full min-h-[480px] w-full origin-center transition-transform duration-200"
                style={{ transform: `scale(${zoom})` }}
              >
                {publicMapMeta && (
                  <img
                    src={publicMapMeta.url}
                    alt="Public Islands Map"
                    className="pointer-events-none absolute inset-0 h-full w-full object-contain opacity-30"
                  />
                )}
                <svg className="pointer-events-none absolute inset-0 h-full w-full">
                  {ISLANDS.map((island) =>
                    island.connections.map((targetId) => {
                      const target = ISLANDS.find((t) => t.id === targetId);
                      if (!target || island.id > target.id) return null;
                      const highlight = island.id === selectedId || target.id === selectedId;
                      return (
                        <line
                          key={`${island.id}-${target.id}`}
                          x1={`${island.mapX}%`}
                          y1={`${island.mapY}%`}
                          x2={`${target.mapX}%`}
                          y2={`${target.mapY}%`}
                          stroke={highlight ? '#38bdf8' : 'rgba(255,255,255,0.22)'}
                          strokeWidth={highlight ? 2.5 : 1.2}
                          strokeDasharray={highlight ? undefined : '4 4'}
                        />
                      );
                    })
                  )}
                </svg>

                {visibleIslands.map((island) => {
                  const isSelected = island.id === selectedId;
                  const color = SKILL_COLORS[island.skillFocus];
                  return (
                    <button
                      key={island.id}
                      onClick={() => selectIsland(island.id)}
                      style={{ left: `${island.mapX}%`, top: `${island.mapY}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all ${
                        isSelected ? 'z-20 scale-110' : 'z-10 hover:scale-105'
                      }`}
                    >
                      <div
                        className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold shadow-lg ${
                          isSelected
                            ? 'border-sky-300 bg-sky-600 text-white'
                            : 'border-white/25 bg-slate-900/90 text-white hover:border-white/50'
                        }`}
                      >
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                        <span className="whitespace-nowrap">{island.name}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </LiquidGlassCard>

        {/* Island Details Panel */}
        <LiquidGlassCard variant="elevated" className="flex flex-col p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <LiquidGlassBadge label={selectedIsland.skillFocus} tone="INFO" />
                <LiquidGlassBadge label={selectedIsland.requirement} tone="F2P" />
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
                {selectedIsland.name}
              </h2>
            </div>
            <LiquidGlassButton
              size="sm"
              variant="secondary"
              onClick={() => onOpenWiki({ title: selectedIsland.name, category: 'Location' })}
            >
              <span>Wiki</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </LiquidGlassButton>
          </div>

          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
            {selectedIsland.summary}
          </p>

          <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-400/25 dark:bg-emerald-500/10">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <Navigation className="h-3.5 w-3.5" /> Đường đi cho Tài khoản Free (Non-Rank)
            </div>
            <p className="mt-1 text-xs text-emerald-900 dark:text-zinc-200">{selectedIsland.f2pAccess}</p>
          </div>

          {/* Sub-tabs inside panel */}
          <div className="mt-4 flex flex-wrap gap-1.5 border-b border-slate-200 pb-3 dark:border-white/10">
            <LiquidGlassButton
              size="sm"
              variant={detailTab === 'npcs' ? 'primary' : 'ghost'}
              active={detailTab === 'npcs'}
              onClick={() => setDetailTab('npcs')}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>NPCs ({selectedIsland.npcs.length})</span>
            </LiquidGlassButton>
            <LiquidGlassButton
              size="sm"
              variant={detailTab === 'zones' ? 'primary' : 'ghost'}
              active={detailTab === 'zones'}
              onClick={() => setDetailTab('zones')}
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Khu vực ({selectedIsland.zones.length})</span>
            </LiquidGlassButton>
            <LiquidGlassButton
              size="sm"
              variant={detailTab === 'souls' ? 'primary' : 'ghost'}
              active={detailTab === 'souls'}
              onClick={() => setDetailTab('souls')}
            >
              <Sparkles className="h-3.5 w-3.5 text-fuchsia-500 dark:text-fuchsia-400" />
              <span>Fairy Souls ({islandSoulsDone}/{islandSouls.length})</span>
            </LiquidGlassButton>
            <LiquidGlassButton
              size="sm"
              variant={detailTab === 'mobs' ? 'primary' : 'ghost'}
              active={detailTab === 'mobs'}
              onClick={() => setDetailTab('mobs')}
            >
              <Skull className="h-3.5 w-3.5" />
              <span>Quái ({selectedIsland.keyMobs.length})</span>
            </LiquidGlassButton>
          </div>

          <div className="mt-3 max-h-[300px] space-y-2.5 overflow-y-auto pr-1">
            {detailTab === 'npcs' &&
              selectedIsland.npcs.map((npc) => {
                const isHit = highlightedName === npc.name;
                return (
                  <div
                    key={npc.name}
                    className={`rounded-xl border p-3 transition-colors ${
                      isHit
                        ? 'border-sky-500 bg-sky-50 dark:border-sky-400 dark:bg-sky-500/15'
                        : 'border-slate-200 bg-slate-50/70 dark:border-white/10 dark:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <WikiAssetIcon assetMap={assetMap} name={npc.wikiTitle} size="sm" rounded="lg" />
                        <div>
                          <button
                            onClick={() => onOpenWiki({ title: npc.wikiTitle, category: 'NPC' })}
                            className="font-semibold text-slate-900 hover:text-sky-600 dark:text-white dark:hover:text-sky-300"
                          >
                            {npc.name}
                          </button>
                          <div className="text-[11px] font-medium text-sky-700 dark:text-sky-300">{npc.role}</div>
                        </div>
                      </div>
                      <button
                        onClick={() => copyText(npc.coords)}
                        title="Sao chép tọa độ"
                        className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-black/40 dark:text-zinc-200"
                      >
                        <span>{npc.coords}</span>
                        {copiedCoords === npc.coords ? (
                          <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3 text-slate-400 dark:text-zinc-400" />
                        )}
                      </button>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-zinc-300">{npc.services}</p>
                    {npc.f2pNote && (
                      <p className="mt-1.5 text-[11px] text-emerald-700 dark:text-emerald-300">💡 {npc.f2pNote}</p>
                    )}
                  </div>
                );
              })}

            {detailTab === 'zones' &&
              selectedIsland.zones.map((zone) => {
                const isHit = highlightedName === zone.name;
                return (
                  <div
                    key={zone.name}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
                      isHit
                        ? 'border-sky-500 bg-sky-50 dark:border-sky-400 dark:bg-sky-500/15'
                        : 'border-slate-200 bg-slate-50/70 dark:border-white/10 dark:bg-white/[0.03]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-sm font-medium text-slate-900 dark:text-white">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-300" />
                        <span className="truncate">{zone.name}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">{zone.note}</p>
                    </div>
                    <button
                      onClick={() => copyText(zone.coords)}
                      className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-black/40 dark:text-zinc-200"
                    >
                      <span>{zone.coords}</span>
                      {copiedCoords === zone.coords ? (
                        <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3 text-slate-400 dark:text-zinc-400" />
                      )}
                    </button>
                  </div>
                );
              })}

            {detailTab === 'souls' &&
              (islandSouls.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Không có Fairy Soul cố định trên đảo này. Xem toàn bộ 293 Fairy Souls tại tab Kho Wiki → Fairy Souls.
                </p>
              ) : (
                islandSouls.map((soul) => {
                  const done = collectedFairySouls.has(soul.id);
                  const isHit = highlightedName === `Soul #${soul.number}`;
                  return (
                    <div
                      key={soul.id}
                      className={`rounded-xl border p-3 transition-colors ${
                        isHit
                          ? 'border-fuchsia-500 bg-fuchsia-50 dark:border-fuchsia-400 dark:bg-fuchsia-500/15'
                          : done
                          ? 'border-emerald-300 bg-emerald-50/70 opacity-80 dark:border-emerald-400/25 dark:bg-emerald-500/[0.06]'
                          : 'border-slate-200 bg-slate-50/70 dark:border-white/10 dark:bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleFairySoul(soul.id)}
                          className="flex flex-1 items-start gap-2.5 text-left cursor-pointer"
                        >
                          {done ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-fuchsia-500 dark:text-fuchsia-400" />
                          )}
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`text-xs font-bold ${
                                  done ? 'line-through text-slate-400 dark:text-zinc-400' : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                #{soul.number} • {soul.location}
                              </span>
                              {soul.walkable === 'No' && (
                                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                                  Cần AOTE/Pearl
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-slate-600 dark:text-zinc-300">{soul.description}</p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => copyText(soul.coords)}
                          title="Sao chép tọa độ"
                          className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] text-slate-700 hover:border-sky-400 dark:border-white/15 dark:bg-black/40 dark:text-zinc-200 cursor-pointer"
                        >
                          <span>{soul.coords}</span>
                          {copiedCoords === soul.coords ? (
                            <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Copy className="h-3 w-3 text-slate-400 dark:text-zinc-400" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })
              ))}

            {detailTab === 'mobs' &&
              (selectedIsland.keyMobs.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-zinc-400">Không có quái vật trên đảo này.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {selectedIsland.keyMobs.map((mob) => (
                    <button
                      key={mob}
                      onClick={() => onOpenWiki({ title: mob.split(' (')[0], category: 'Mob' })}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 hover:border-sky-400 dark:border-white/15 dark:bg-white/[0.04] dark:text-zinc-200"
                    >
                      <WikiAssetIcon assetMap={assetMap} name={mob.split(' (')[0]} size="xs" rounded="md" />
                      <span>{mob}</span>
                    </button>
                  ))}
                </div>
              ))}
          </div>
        </LiquidGlassCard>
      </div>
    </div>
  );
}
