import { useMemo, useState } from 'react';
import { Gavel, HelpCircle, Loader2, RefreshCw, Search, TrendingUp } from 'lucide-react';
import {
  fetchLiveBinAuctions,
  formatCoins,
  type AuctionItem,
  type BazaarProduct,
  type LiveItemMeta,
} from '../lib/hypixelApi';
import { formatBazaarDisplayName, isActiveBazaarProduct } from '../lib/bazaarFlip';
import { checkBazaarItemEligibility, levelsFromProfile } from '../lib/itemRequirements';
import type { SyncedPlayerProfile } from '../lib/playerApi';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { CustomSelect } from '../components/liquid-glass/CustomSelect';
import { WikiAssetIcon } from '../components/WikiAssetIcon';
import type { AssetMap } from '../lib/assetMap';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';

interface MarketViewProps {
  bazaar: Record<string, BazaarProduct>;
  bazaarUpdatedAt?: number | null;
  liveItems?: Map<string, LiveItemMeta>;
  syncedProfile?: SyncedPlayerProfile | null;
  assetMap: AssetMap;
  onRefreshBazaar: () => Promise<void>;
  onOpenWiki: (target: WikiDrawerTarget) => void;
}

const F2P_WATCHLIST = [
  'BOOSTER_COOKIE',
  'RECOMBOBULATOR_3000',
  'SUMMONING_EYE',
  'SUPER_COMPACTOR_3000',
  'PERSONAL_COMPACTOR_4000',
  'ENCHANTED_LAVA_BUCKET',
  'REFINED_MITHRIL',
  'REFINED_TITANIUM',
  'STOCK_OF_STONKS',
  'CATALYST',
];

export function MarketView({
  bazaar,
  bazaarUpdatedAt,
  liveItems,
  syncedProfile,
  assetMap,
  onRefreshBazaar,
  onOpenWiki,
}: MarketViewProps) {
  const [tab, setTab] = useState<'bazaar' | 'ah'>('bazaar');
  const [query, setQuery] = useState('');
  const [onlyWatchlist, setOnlyWatchlist] = useState(false);
  const [onlyEligible, setOnlyEligible] = useState(false);
  const playerLevels = useMemo(() => levelsFromProfile(syncedProfile), [syncedProfile]);
  const [bzSort, setBzSort] = useState<'volume' | 'margin' | 'buyDesc' | 'buyAsc'>('volume');
  const [ahTierFilter, setAhTierFilter] = useState<string>('ALL');
  const [ahCatFilter, setAhCatFilter] = useState<string>('ALL');
  const [ahSort, setAhSort] = useState<'priceAsc' | 'priceDesc' | 'tierDesc'>('priceAsc');
  const [refreshing, setRefreshing] = useState(false);

  const [ahItems, setAhItems] = useState<AuctionItem[]>([]);
  const [ahTotal, setAhTotal] = useState(0);
  const [ahLoading, setAhLoading] = useState(false);
  const [ahError, setAhError] = useState<string | null>(null);

  const activeBzCount = useMemo(
    () => Object.values(bazaar).filter((p) => isActiveBazaarProduct(p, liveItems)).length,
    [bazaar, liveItems]
  );

  const bzList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Object.values(bazaar)
      .filter((p) => isActiveBazaarProduct(p, liveItems))
      .map((p) => ({
        ...p,
        displayName: formatBazaarDisplayName(p.id, liveItems),
      }))
      .filter((p) => {
        if (onlyWatchlist && !F2P_WATCHLIST.includes(p.id)) return false;
        if (onlyEligible && !checkBazaarItemEligibility(p.id, liveItems?.get(p.id), playerLevels).eligible) {
          return false;
        }
        if (!q) return true;
        return p.displayName.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        if (bzSort === 'margin') return b.margin - a.margin;
        if (bzSort === 'buyDesc') return b.buyPrice - a.buyPrice;
        if (bzSort === 'buyAsc') return a.buyPrice - b.buyPrice;
        return b.buyVolume - a.buyVolume;
      })
      .slice(0, 60);
  }, [bazaar, liveItems, query, onlyWatchlist, onlyEligible, playerLevels, bzSort]);

  const filteredAh = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tierOrder: Record<string, number> = {
      COMMON: 1,
      UNCOMMON: 2,
      RARE: 3,
      EPIC: 4,
      LEGENDARY: 5,
      MYTHIC: 6,
      DIVINE: 7,
      SPECIAL: 8,
    };
    return ahItems
      .filter((a) => {
        if (ahTierFilter !== 'ALL' && a.tier !== ahTierFilter) return false;
        if (ahCatFilter !== 'ALL' && a.category !== ahCatFilter) return false;
        if (!q) return true;
        return a.itemName.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        if (ahSort === 'priceDesc') return b.startingBid - a.startingBid;
        if (ahSort === 'tierDesc') {
          const td = (tierOrder[b.tier] || 0) - (tierOrder[a.tier] || 0);
          return td !== 0 ? td : a.startingBid - b.startingBid;
        }
        return a.startingBid - b.startingBid;
      })
      .slice(0, 60);
  }, [ahItems, query, ahTierFilter, ahCatFilter, ahSort]);

  const handleRefreshBz = async () => {
    setRefreshing(true);
    try {
      await onRefreshBazaar();
    } finally {
      setRefreshing(false);
    }
  };

  const handleScanAh = async () => {
    setAhLoading(true);
    setAhError(null);
    try {
      const res = await fetchLiveBinAuctions(5);
      setAhItems(res.items);
      setAhTotal(res.totalAuctions);
    } catch (err: any) {
      setAhError(err.message || 'Không tải được dữ liệu Auction House');
    } finally {
      setAhLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <LiquidGlassCard variant="elevated" className="p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Thị Trường Hypixel Live (Bazaar & Auction House)
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-300">
              Dữ liệu kéo trực tiếp từ Hypixel Public API v2 •{' '}
              <strong className="text-slate-900 dark:text-white">{activeBzCount}</strong> sản phẩm đang hoạt động
              {bazaarUpdatedAt
                ? ` • Cập nhật ${new Date(bazaarUpdatedAt).toLocaleTimeString('vi-VN', { hour12: false })}`
                : ''}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <LiquidGlassButton
              size="sm"
              variant={tab === 'bazaar' ? 'primary' : 'secondary'}
              active={tab === 'bazaar'}
              onClick={() => setTab('bazaar')}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Bazaar Live</span>
            </LiquidGlassButton>
            <LiquidGlassButton
              size="sm"
              variant={tab === 'ah' ? 'primary' : 'secondary'}
              active={tab === 'ah'}
              onClick={() => {
                setTab('ah');
                if (ahItems.length === 0) handleScanAh();
              }}
            >
              <Gavel className="h-3.5 w-3.5" />
              <span>Đấu giá Auction House (Mua ngay BIN)</span>
            </LiquidGlassButton>
          </div>
        </div>

        {/* Aligned Filters Row */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className={`relative ${tab === 'bazaar' ? 'sm:col-span-6' : 'sm:col-span-4'}`}>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                tab === 'bazaar'
                  ? 'Tìm Product ID trên Bazaar (vd: BOOSTER_COOKIE, ENCHANTED_MITHRIL)...'
                  : 'Tìm tên vật phẩm BIN trên Auction House...'
              }
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/30 dark:text-white dark:placeholder-slate-400"
            />
          </div>

          {tab === 'bazaar' ? (
            <>
              <div className="sm:col-span-3">
                <CustomSelect
                  value={bzSort}
                  onChange={setBzSort}
                  options={[
                    { value: 'volume', label: 'Volume cao nhất' },
                    { value: 'margin', label: 'Chênh lệch (Margin) lớn nhất' },
                    { value: 'buyDesc', label: 'Giá cao → thấp' },
                    { value: 'buyAsc', label: 'Giá thấp → cao' },
                  ]}
                />
              </div>
              <div className="flex items-center gap-2 sm:col-span-3">
                <LiquidGlassButton
                  size="md"
                  className="h-11 flex-1 whitespace-nowrap"
                  variant={onlyWatchlist ? 'accent' : 'secondary'}
                  active={onlyWatchlist}
                  onClick={() => setOnlyWatchlist((v) => !v)}
                >
                  <span>Đồ thiết yếu</span>
                </LiquidGlassButton>
                <LiquidGlassButton
                  size="md"
                  className="h-11 whitespace-nowrap"
                  variant={onlyEligible ? 'primary' : 'secondary'}
                  active={onlyEligible}
                  onClick={() => setOnlyEligible((v) => !v)}
                  title="Chỉ hiện vật phẩm đủ cấp độ mua theo hồ sơ / mức mặc định"
                >
                  <span>Đủ cấp</span>
                </LiquidGlassButton>
                <LiquidGlassButton
                  size="md"
                  className="h-11"
                  variant="secondary"
                  onClick={handleRefreshBz}
                  title="Làm mới giá Bazaar"
                >
                  <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                </LiquidGlassButton>
              </div>
            </>
          ) : (
            <>
              <div className="sm:col-span-2">
                <CustomSelect
                  value={ahTierFilter}
                  onChange={setAhTierFilter}
                  options={[
                    { value: 'ALL', label: 'Mọi độ hiếm' },
                    { value: 'COMMON', label: 'COMMON' },
                    { value: 'UNCOMMON', label: 'UNCOMMON' },
                    { value: 'RARE', label: 'RARE' },
                    { value: 'EPIC', label: 'EPIC' },
                    { value: 'LEGENDARY', label: 'LEGENDARY' },
                    { value: 'MYTHIC', label: 'MYTHIC' },
                  ]}
                />
              </div>
              <div className="sm:col-span-2">
                <CustomSelect
                  value={ahCatFilter}
                  onChange={setAhCatFilter}
                  options={[
                    { value: 'ALL', label: 'Mọi loại' },
                    { value: 'weapon', label: 'Vũ khí' },
                    { value: 'armor', label: 'Giáp' },
                    { value: 'accessories', label: 'Phụ kiện' },
                    { value: 'misc', label: 'Khác / Pet' },
                  ]}
                />
              </div>
              <div className="sm:col-span-2">
                <CustomSelect
                  value={ahSort}
                  onChange={setAhSort}
                  options={[
                    { value: 'priceAsc', label: 'Giá thấp → cao' },
                    { value: 'priceDesc', label: 'Giá cao → thấp' },
                    { value: 'tierDesc', label: 'Độ hiếm cao nhất' },
                  ]}
                />
              </div>
              <div className="sm:col-span-2">
                <LiquidGlassButton
                  size="md"
                  className="h-11 w-full"
                  variant="primary"
                  onClick={handleScanAh}
                >
                  {ahLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  <span>Quét BIN</span>
                </LiquidGlassButton>
              </div>
            </>
          )}
        </div>
      </LiquidGlassCard>

      {tab === 'bazaar' && (
        <div className="space-y-4">
          <LiquidGlassCard className="p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
              <HelpCircle className="h-4 w-4" /> Giải thích các cột giá Bazaar (Dễ hiểu)
            </div>
            <div className="grid grid-cols-1 gap-2 text-xs text-slate-600 dark:text-zinc-300 sm:grid-cols-2">
              <div><strong className="text-emerald-700 dark:text-emerald-300">• Mua Ngay (Insta-Buy):</strong> Giá bạn trả để mua liền lập tức (không cần chờ).</div>
              <div><strong className="text-sky-700 dark:text-cyan-300">• Bán Ngay (Insta-Sell):</strong> Số tiền bạn nhận liền nếu bán xả hàng ngay lập tức.</div>
              <div><strong className="text-amber-700 dark:text-amber-300">• Chênh lệch (Margin):</strong> Khoảng cách giữa giá Mua Ngay và Bán Ngay. Margin càng lớn thì lật kèo (Flip) càng lời.</div>
              <div><strong className="text-slate-900 dark:text-white">• Volume Mua:</strong> Tổng số lượng món hàng đang được người chơi đặt mua. Volume cao nghĩa là món đó cực kỳ dễ bán!</div>
            </div>
          </LiquidGlassCard>

          <LiquidGlassCard className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 text-left align-middle whitespace-nowrap">Sản phẩm</th>
                    <th className="px-4 py-3 text-right align-middle whitespace-nowrap">Mua Ngay (Insta-Buy)</th>
                    <th className="px-4 py-3 text-right align-middle whitespace-nowrap">Bán Ngay (Insta-Sell)</th>
                    <th className="px-4 py-3 text-right align-middle whitespace-nowrap">Chênh lệch (Margin)</th>
                    <th className="px-4 py-3 text-right align-middle whitespace-nowrap">Lượt mua vào (7d)</th>
                    <th className="px-4 py-3 text-right align-middle whitespace-nowrap">Lượt bán ra (7d)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {bzList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500 dark:text-zinc-400">
                        Không có sản phẩm Bazaar nào khớp bộ lọc hiện tại.
                      </td>
                    </tr>
                  ) : (
                    bzList.map((p) => (
                      <tr
                        key={p.id}
                        onClick={() =>
                          onOpenWiki({
                            title: p.displayName,
                            itemId: p.id,
                          })
                        }
                        className="cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.06]"
                      >
                        <td className="px-4 py-3 align-middle text-xs font-semibold text-slate-900 dark:text-white">
                          <div className="flex items-center gap-2.5">
                            <WikiAssetIcon
                              assetMap={assetMap}
                              name={p.displayName}
                              size="xs"
                              rounded="md"
                            />
                            <div className="min-w-0">
                              <div className="truncate">{p.displayName}</div>
                              <div className="truncate font-mono text-[10px] font-normal text-slate-400 dark:text-zinc-500">
                                {p.id}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right align-middle whitespace-nowrap font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
                          {formatCoins(p.buyPrice)}
                        </td>
                        <td className="px-4 py-3 text-right align-middle whitespace-nowrap font-mono tabular-nums text-sky-700 dark:text-cyan-300">
                          {formatCoins(p.sellPrice)}
                        </td>
                        <td className="px-4 py-3 text-right align-middle whitespace-nowrap font-mono tabular-nums text-amber-700 dark:text-amber-300">
                          {formatCoins(p.margin)}
                        </td>
                        <td className="px-4 py-3 text-right align-middle whitespace-nowrap font-mono tabular-nums text-xs">
                          <div className="text-emerald-700 dark:text-emerald-300">
                            {formatCoins(p.buyMovingWeek)}
                          </div>
                          <div className="text-[10px] text-slate-400 dark:text-zinc-500">
                            {p.buyOrders.toLocaleString('en-US')} lệnh
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right align-middle whitespace-nowrap font-mono tabular-nums text-xs">
                          <div className="text-sky-700 dark:text-sky-300">
                            {formatCoins(p.sellMovingWeek)}
                          </div>
                          <div className="text-[10px] text-slate-400 dark:text-zinc-500">
                            {p.sellOrders.toLocaleString('en-US')} lệnh
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </LiquidGlassCard>
        </div>
      )}

      {tab === 'ah' && (
        <div className="space-y-3">
          {ahTotal > 0 && (
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Đang hiển thị {filteredAh.length} phiên BIN từ 5 trang đầu (Tổng thị trường:{' '}
              {ahTotal.toLocaleString()} auctions).
            </p>
          )}
          {ahError && <p className="text-sm text-rose-600 dark:text-rose-300">{ahError}</p>}
          {!ahLoading && !ahError && filteredAh.length === 0 ? (
            <LiquidGlassCard className="p-6 text-center text-sm text-slate-500 dark:text-zinc-400">
              Không có phiên BIN nào khớp bộ lọc hiện tại. Bấm &quot;Quét BIN&quot; để tải dữ liệu mới.
            </LiquidGlassCard>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAh.map((a) => (
              <LiquidGlassCard
                key={a.uuid}
                variant="interactive"
                onClick={() => onOpenWiki({ title: a.itemName, tier: a.tier })}
                className="cursor-pointer p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <WikiAssetIcon assetMap={assetMap} name={a.itemName} size="sm" rounded="lg" />
                    <h3 className="truncate font-semibold text-slate-900 dark:text-white">{a.itemName}</h3>
                  </div>
                  <LiquidGlassBadge label={a.tier} tone={(a.tier as any) || 'COMMON'} />
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs uppercase text-slate-500 dark:text-slate-400">{a.category}</span>
                  <span className="font-mono text-sm font-bold text-amber-700 dark:text-amber-300">
                    {formatCoins(a.startingBid)} coins
                  </span>
                </div>
                </LiquidGlassCard>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
