import { useMemo, useState } from 'react';
import { Coins, Cookie, Cpu, HelpCircle, Sparkles, TrendingUp } from 'lucide-react';
import { formatCoins, type BazaarProduct } from '../lib/hypixelApi';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { WikiAssetIcon } from '../components/WikiAssetIcon';
import type { SyncedPlayerProfile } from '../lib/playerApi';
import type { AssetMap } from '../lib/assetMap';
import type { WikiDrawerTarget } from '../components/liquid-glass/WikiLiveDrawer';

interface CalculatorsViewProps {
  bazaar: Record<string, BazaarProduct>;
  assetMap: AssetMap;
  syncedProfile: SyncedPlayerProfile | null;
  onOpenWiki: (target: WikiDrawerTarget) => void;
}

const FAME_RANKS = [
  { label: 'New Player (1.0x • 4,800 Bits)', mult: 1.0 },
  { label: 'Settler (1.1x • 5,280 Bits)', mult: 1.1 },
  { label: 'Citizen (1.2x • 5,760 Bits)', mult: 1.2 },
  { label: 'Contributor (1.3x • 6,240 Bits)', mult: 1.3 },
  { label: 'Philanthropist (1.4x • 6,720 Bits)', mult: 1.4 },
  { label: 'Patron (1.6x • 7,680 Bits)', mult: 1.6 },
  { label: 'Famous Player (1.8x • 8,640 Bits)', mult: 1.8 },
  { label: 'Ambassador (2.0x • 9,600 Bits)', mult: 2.0 },
];

interface MinionPreset {
  id: string;
  name: string;
  actionTimeSec: number;
  baseItemName: string;
  bazaarId?: string;
  npcPriceEach: number;
  itemsPerHarvest: number;
}

const MINION_PRESETS: MinionPreset[] = [
  {
    id: 'slime',
    name: 'Slime Minion XI (Corrupt Soil + Hopper)',
    actionTimeSec: 12,
    baseItemName: 'Slimeball + Sulphur (NPC/Hopper)',
    npcPriceEach: 30,
    itemsPerHarvest: 2,
  },
  {
    id: 'snow',
    name: 'Snow Minion XI (Diamond Spreading)',
    actionTimeSec: 6.5,
    baseItemName: 'Snowball + Diamond',
    npcPriceEach: 2.5,
    itemsPerHarvest: 4,
  },
  {
    id: 'clay',
    name: 'Clay Minion XI (Diamond Spreading)',
    actionTimeSec: 16,
    baseItemName: 'Clay Ball',
    npcPriceEach: 4,
    itemsPerHarvest: 4,
  },
  {
    id: 'redstone',
    name: 'Redstone Minion XI (Bazaar)',
    actionTimeSec: 13,
    baseItemName: 'Enchanted Redstone',
    bazaarId: 'ENCHANTED_REDSTONE',
    npcPriceEach: 160,
    itemsPerHarvest: 4.5,
  },
  {
    id: 'lapis',
    name: 'Lapis Minion XI (Bazaar)',
    actionTimeSec: 13,
    baseItemName: 'Enchanted Lapis',
    bazaarId: 'ENCHANTED_LAPIS_LAZULI',
    npcPriceEach: 160,
    itemsPerHarvest: 6,
  },
  {
    id: 'cobble',
    name: 'Cobblestone Minion XI (Bazaar)',
    actionTimeSec: 7,
    baseItemName: 'Enchanted Cobblestone',
    bazaarId: 'ENCHANTED_COBBLESTONE',
    npcPriceEach: 160,
    itemsPerHarvest: 1,
  },
];

const POWER_STONES = [
  {
    goal: 'Early Game F2P (One-shot Zealot)',
    recommendedMp: 180,
    stoneName: 'Silky (Luxurious Spool) hoặc Bloody',
    bazaarId: 'LUXURIOUS_SPOOL',
    reason: 'Tăng mạnh Crit Damage rất rẻ (Luxurious Spool rơi từ Arachne).',
  },
  {
    goal: 'Dungeon Berserker / Archer (Juju / Terminator)',
    recommendedMp: 550,
    stoneName: 'Itchy (Furball) hoặc Fortuitous',
    bazaarId: 'FURBALL',
    reason: 'Cân bằng Attack Speed + Crit Chance/Damage cho cung & kiếm.',
  },
  {
    goal: 'Dungeon Mage / Hyperion',
    recommendedMp: 700,
    stoneName: 'Sighted (Ender Monocle) hoặc Bizarre',
    bazaarId: 'ENDER_MONOCLE',
    reason: 'Sighted cực rẻ trên Bazaar và tăng lượng lớn Intelligence.',
  },
  {
    goal: 'Slayer / Melee DPS',
    recommendedMp: 600,
    stoneName: 'Hurtful (Magma Urchin) hoặc Bloody',
    bazaarId: 'BEATING_HEART',
    reason: 'Tối đa hóa DPS cận chiến cùng Tuning Points Attack Speed.',
  },
];

export function CalculatorsView({ bazaar, assetMap, syncedProfile, onOpenWiki }: CalculatorsViewProps) {
  const [subTab, setSubTab] = useState<'flip' | 'cookie' | 'minion' | 'mp'>('flip');

  // 1. Bazaar Flipper state
  const [budget, setBudget] = useState<number>(1_000_000);
  const [minVolume, setMinVolume] = useState<number>(50_000);

  // 2. Cookie ROI state
  const [fameMult, setFameMult] = useState<number>(1.0);

  // 3. Minion Planner state
  const [minionId, setMinionId] = useState<string>('slime');
  const [minionSlots, setMinionSlots] = useState<number>(16);
  const [useLavaBucket, setUseLavaBucket] = useState<boolean>(true);
  const [useDiamondSpread, setUseDiamondSpread] = useState<boolean>(true);

  // 4. MP Recommender state
  const [currentMp, setCurrentMp] = useState<number>(150);

  // Bazaar Flip computations (1.25% tax)
  const flipCandidates = useMemo(() => {
    const taxRate = 0.0125;
    return Object.values(bazaar)
      .filter(
        (p) =>
          p.sellPrice > 10 &&
          p.buyPrice > p.sellPrice &&
          p.buyVolume >= minVolume &&
          p.sellVolume >= minVolume
      )
      .map((p) => {
        const unitCost = p.sellPrice * 1.001; // buy order slightly above insta-sell
        const unitRevenue = p.buyPrice * (1 - taxRate);
        const profitPerUnit = unitRevenue - unitCost;
        const maxQty = Math.floor(budget / unitCost);
        const totalProfit = profitPerUnit * Math.min(maxQty, 71680);
        const roiPct = (profitPerUnit / unitCost) * 100;
        return {
          ...p,
          profitPerUnit,
          maxQty,
          totalProfit,
          roiPct,
        };
      })
      .filter((x) => x.profitPerUnit > 0 && x.roiPct >= 1 && x.roiPct <= 300)
      .sort((a, b) => b.totalProfit - a.totalProfit)
      .slice(0, 20);
  }, [bazaar, budget, minVolume]);

  // Cookie ROI computations
  const cookieProd = bazaar['BOOSTER_COOKIE'];
  const godPotProd = bazaar['GOD_POTION_2'];
  const kismetProd = bazaar['KISMET_FEATHER'];
  const bitsEarned = Math.round(4800 * fameMult);
  const cookieBuyPrice = cookieProd?.buyPrice ?? 0;
  const coinsPerBitBreakEven = cookieBuyPrice > 0 ? cookieBuyPrice / bitsEarned : 0;
  const godPotValuePerBit = godPotProd ? godPotProd.sellPrice / 1500 : 0;
  const kismetValuePerBit = kismetProd ? kismetProd.sellPrice / 1350 : 0;
  const bestValuePerBit = Math.max(godPotValuePerBit, kismetValuePerBit);
  const netCookieProfit = bestValuePerBit * bitsEarned - cookieBuyPrice;

  // Minion computations
  const selectedMinion = MINION_PRESETS.find((m) => m.id === minionId) ?? MINION_PRESETS[0];
  const speedMultiplier = useLavaBucket ? 1.25 : 1.0;
  const effectiveActionSec = selectedMinion.actionTimeSec / speedMultiplier;
  // 2 actions = 1 harvest (place + break)
  const harvestsPerHour = 3600 / (effectiveActionSec * 2);
  let coinPerItem = selectedMinion.npcPriceEach;
  if (selectedMinion.bazaarId && bazaar[selectedMinion.bazaarId]) {
    coinPerItem = bazaar[selectedMinion.bazaarId].sellPrice / 160;
  }
  const diamondBonusPerHour = useDiamondSpread ? harvestsPerHour * selectedMinion.itemsPerHarvest * 0.1 * 8 : 0;
  const perMinionHour = harvestsPerHour * selectedMinion.itemsPerHarvest * coinPerItem + diamondBonusPerHour;
  const totalDayCoins = perMinionHour * 24 * minionSlots;
  const totalWeekCoins = totalDayCoins * 7;

  return (
    <div className="space-y-5">
      <LiquidGlassCard variant="elevated" className="p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Bộ Công Cụ Tính Toán F2P (Live API)
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-300">
              Tính lãi Bazaar Flip, hòa vốn Booster Cookie, thu nhập Minion và tối ưu Magical Power.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <LiquidGlassButton
              size="sm"
              variant={subTab === 'flip' ? 'primary' : 'secondary'}
              active={subTab === 'flip'}
              onClick={() => setSubTab('flip')}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Bazaar Flipper</span>
            </LiquidGlassButton>
            <LiquidGlassButton
              size="sm"
              variant={subTab === 'cookie' ? 'primary' : 'secondary'}
              active={subTab === 'cookie'}
              onClick={() => setSubTab('cookie')}
            >
              <Cookie className="h-3.5 w-3.5" />
              <span>Cookie ROI</span>
            </LiquidGlassButton>
            <LiquidGlassButton
              size="sm"
              variant={subTab === 'minion' ? 'primary' : 'secondary'}
              active={subTab === 'minion'}
              onClick={() => setSubTab('minion')}
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>Minion Profit</span>
            </LiquidGlassButton>
            <LiquidGlassButton
              size="sm"
              variant={subTab === 'mp' ? 'primary' : 'secondary'}
              active={subTab === 'mp'}
              onClick={() => setSubTab('mp')}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Magical Power</span>
            </LiquidGlassButton>
          </div>
        </div>
      </LiquidGlassCard>

      {subTab === 'flip' && (
        <div className="space-y-4">
          <LiquidGlassCard className="p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
              <HelpCircle className="h-4 w-4" /> Giải thích nhanh cho người mới (Bazaar Flipping)
            </div>
            <div className="grid grid-cols-1 gap-2 text-xs text-slate-600 dark:text-zinc-300 sm:grid-cols-2 lg:grid-cols-3">
              <div><strong className="text-slate-900 dark:text-white">• Đặt mua (Buy Order):</strong> Đặt giá chờ mua rẻ từ người bán nhanh.</div>
              <div><strong className="text-slate-900 dark:text-white">• Đặt bán (Sell Offer):</strong> Treo giá bán cao cho người cần mua gấp.</div>
              <div><strong className="text-slate-900 dark:text-white">• Chênh lệch (Margin):</strong> Tiền lời trên 1 món (= Giá bán - Giá mua).</div>
              <div><strong className="text-slate-900 dark:text-white">• Thanh khoản (Volume):</strong> Lượng mua/bán trong ngày. Volume cao = khớp lệnh nhanh, không kẹt tiền.</div>
              <div><strong className="text-slate-900 dark:text-white">• ROI %:</strong> Tỷ lệ % lãi trên vốn (VD: bỏ 1M lời 100k = +10%).</div>
              <div><strong className="text-slate-900 dark:text-white">• Thuế 1.25%:</strong> Phí sàn Bazaar tự trừ khi bạn bán hàng.</div>
            </div>
          </LiquidGlassCard>

          <LiquidGlassCard className="p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                    Ngân sách hiện có (Coins)
                  </label>
                  {syncedProfile && (
                    <button
                      onClick={() =>
                        setBudget(Math.max(1000, Math.round(syncedProfile.purse + syncedProfile.bankBalance)))
                      }
                      className="text-[11px] font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
                    >
                      Dùng Purse+Bank ({formatCoins(syncedProfile.purse + syncedProfile.bankBalance)})
                    </button>
                  )}
                </div>
                <input
                  type="number"
                  min={10000}
                  step={100000}
                  value={budget}
                  onChange={(e) => setBudget(Math.max(1000, Number(e.target.value) || 0))}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Thanh khoản tối thiểu (Volume)
                </label>
                <select
                  value={minVolume}
                  onChange={(e) => setMinVolume(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none dark:border-white/15 dark:bg-[#141821] dark:text-white"
                >
                  <option value={10000}>10,000+ (Rộng)</option>
                  <option value={50000}>50,000+ (Khuyên dùng)</option>
                  <option value={250000}>250,000+ (Khớp lệnh cực nhanh)</option>
                </select>
              </div>
            </div>
          </LiquidGlassCard>

          <LiquidGlassCard className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400">
                  <tr>
                    <th className="px-4 py-3">Sản phẩm</th>
                    <th className="px-4 py-3 text-right">Đặt mua (Buy Order)</th>
                    <th className="px-4 py-3 text-right">Đặt bán (Sell Offer)</th>
                    <th className="px-4 py-3 text-right">ROI %</th>
                    <th className="px-4 py-3 text-right">Lãi dự kiến (đã trừ 1.25% thuế)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {flipCandidates.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() =>
                        onOpenWiki({ title: item.id.replace(/_/g, ' '), itemId: item.id })
                      }
                      className="cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.05]"
                    >
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900 dark:text-white">
                        <div className="flex items-center gap-2.5">
                          <WikiAssetIcon
                            assetMap={assetMap}
                            name={item.id.replace(/_/g, ' ')}
                            size="xs"
                            rounded="md"
                          />
                          <span>{item.id}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-600 dark:text-zinc-300">
                        {formatCoins(item.sellPrice)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sky-700 dark:text-sky-300">
                        {formatCoins(item.buyPrice)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-amber-700 dark:text-amber-300">
                        +{item.roiPct.toFixed(1)}%
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-emerald-700 dark:text-emerald-300">
                        +{formatCoins(item.totalProfit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </LiquidGlassCard>
        </div>
      )}

      {subTab === 'cookie' && (
        <LiquidGlassCard className="p-6 space-y-5">
          <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 dark:border-sky-400/25 dark:bg-sky-500/10">
            <div className="flex items-center gap-2 text-sm font-bold text-sky-800 dark:text-sky-200">
              <HelpCircle className="h-4 w-4" /> Cookie ROI là gì? (Dành cho tài khoản Free)
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-zinc-300">
              <strong>ROI</strong> (Return on Investment) là <strong>tỷ lệ hoàn vốn</strong>. Khi bạn bỏ coin trên Bazaar mua 1 <strong>Booster Cookie</strong> để ăn (dùng trong 4 ngày), bạn sẽ nhận được điểm <strong>Bits</strong> theo thời gian. Sau đó bạn mang Bits đến gặp <strong>Elizabeth</strong> (ở Hub) đổi ra vật phẩm như <em>God Potion</em> hoặc <em>Kismet Feather</em> rồi bán ngược lại lấy coin.
            </p>
            <ul className="mt-2 space-y-1 text-xs text-slate-700 dark:text-zinc-300">
              <li>• <strong>Fame Rank:</strong> Cấp càng cao (tăng dần khi bạn tiêu Bits), mỗi Cookie sẽ nhả ra càng nhiều Bits hơn.</li>
              <li>• <strong>Mốc hòa vốn / 1 Bit:</strong> Giá mỗi Bit bạn cần bán được để thu hồi đủ tiền mua Cookie.</li>
              <li>• <strong>Lãi/Lỗ ròng:</strong> Số tiền thực sự còn lại (hoặc tốn thêm) sau khi đổi hết Bits ra coin — <em>chưa tính</em> việc bạn được miễn phí buff +25% Skill XP, +15 Magic Find và không bị mất tiền khi chết!</li>
            </ul>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Chọn Fame Rank hiện tại của bạn
            </label>
            <select
              value={fameMult}
              onChange={(e) => setFameMult(Number(e.target.value))}
              className="mt-1.5 w-full max-w-md rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none dark:border-white/15 dark:bg-[#141821] dark:text-white"
            >
              {FAME_RANKS.map((r) => (
                <option key={r.label} value={r.mult}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Giá Booster Cookie (Bazaar)</div>
              <div className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white">
                {cookieBuyPrice ? `${formatCoins(cookieBuyPrice)} coins` : 'Đang tải...'}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-zinc-400">Nhận được: {bitsEarned.toLocaleString()} Bits</div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Mốc hòa vốn / 1 Bit</div>
              <div className="mt-1 font-mono text-xl font-bold text-sky-700 dark:text-sky-300">
                {formatCoins(coinsPerBitBreakEven)} coins/Bit
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                God Potion đổi được ~{formatCoins(godPotValuePerBit)}/Bit
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Lãi/Lỗ ròng khi đổi Bits</div>
              <div
                className={`mt-1 font-mono text-xl font-bold ${
                  netCookieProfit >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'
                }`}
              >
                {cookieBuyPrice
                  ? `${netCookieProfit >= 0 ? '+' : ''}${formatCoins(netCookieProfit)} coins`
                  : '—'}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                (Chưa tính giá trị Skill XP & Magic Find miễn phí)
              </div>
            </div>
          </div>
        </LiquidGlassCard>
      )}

      {subTab === 'minion' && (
        <LiquidGlassCard className="p-6 space-y-5">
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300">
            💡 <strong>Minion</strong> là đệ tử đặt trên Private Island giúp bạn tự động đào/farm tài nguyên 24/7 ngay cả khi tắt máy. Bảng dưới tính thu nhập thực tế dựa trên giá Bazaar & NPC hiện tại.
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Loại Minion</label>
              <select
                value={minionId}
                onChange={(e) => setMinionId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none dark:border-white/15 dark:bg-[#141821] dark:text-white"
              >
                {MINION_PRESETS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Số Minion Slots: {minionSlots}
              </label>
              <input
                type="range"
                min={5}
                max={31}
                value={minionSlots}
                onChange={(e) => setMinionSlots(Number(e.target.value))}
                className="mt-3 w-full accent-sky-600 dark:accent-sky-400"
              />
            </div>
            <div className="flex flex-col justify-center gap-2 text-sm text-slate-700 dark:text-zinc-200">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useLavaBucket}
                  onChange={(e) => setUseLavaBucket(e.target.checked)}
                  className="accent-sky-600 dark:accent-sky-400"
                />
                <span>Enchanted Lava Bucket (+25%)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useDiamondSpread}
                  onChange={(e) => setUseDiamondSpread(e.target.checked)}
                  className="accent-sky-600 dark:accent-sky-400"
                />
                <span>Diamond Spreading</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Thu nhập mỗi giờ</div>
              <div className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white">
                {formatCoins(perMinionHour * minionSlots)} coins
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-400/25 dark:bg-emerald-500/10">
              <div className="text-xs text-emerald-700 dark:text-emerald-200">Thu nhập 1 Ngày (24h)</div>
              <div className="mt-1 font-mono text-xl font-bold text-emerald-700 dark:text-emerald-300">
                {formatCoins(totalDayCoins)} coins
              </div>
            </div>
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 dark:border-sky-400/25 dark:bg-sky-500/10">
              <div className="text-xs text-sky-700 dark:text-sky-200">Thu nhập 1 Tuần (7 ngày)</div>
              <div className="mt-1 font-mono text-xl font-bold text-sky-700 dark:text-sky-300">
                {formatCoins(totalWeekCoins)} coins
              </div>
            </div>
          </div>
        </LiquidGlassCard>
      )}

      {subTab === 'mp' && (
        <div className="space-y-4">
          <LiquidGlassCard className="p-5">
            <p className="mb-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300">
              💡 <strong>Magical Power (MP)</strong> là tổng điểm sức mạnh nhận được từ các phụ kiện (Talisman/Ring/Artifact) trong túi Accessory Bag. MP càng cao thì các chỉ số Crit Damage, Strength, Intelligence từ <strong>Maxwell (Hub)</strong> cộng vào càng lớn!
            </p>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Magical Power (MP) hiện tại của bạn: <strong className="text-sky-700 dark:text-sky-300">{currentMp} MP</strong>
              </label>
              {syncedProfile && (
                <button
                  onClick={() => setCurrentMp(syncedProfile.magicalPower)}
                  className="text-[11px] font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
                >
                  Dùng MP thật ({syncedProfile.magicalPower} MP)
                </button>
              )}
            </div>
            <input
              type="range"
              min={0}
              max={1400}
              step={10}
              value={currentMp}
              onChange={(e) => setCurrentMp(Number(e.target.value))}
              className="mt-3 w-full accent-sky-600 dark:accent-sky-400"
            />
          </LiquidGlassCard>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {POWER_STONES.map((ps) => {
              const bz = bazaar[ps.bazaarId];
              const reached = currentMp >= ps.recommendedMp;
              return (
                <LiquidGlassCard key={ps.goal} className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">{ps.goal}</h3>
                    <LiquidGlassBadge
                      label={reached ? 'Đủ MP' : `Mục tiêu ${ps.recommendedMp} MP`}
                      tone={reached ? 'F2P' : 'INFO'}
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-2.5 text-sm text-sky-700 dark:text-sky-300">
                    <WikiAssetIcon
                      assetMap={assetMap}
                      name={ps.bazaarId.replace(/_/g, ' ')}
                      size="xs"
                      rounded="md"
                    />
                    <Coins className="h-4 w-4" />
                    <span>{ps.stoneName}</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-zinc-300">{ps.reason}</p>
                  {bz && (
                    <p className="mt-2 font-mono text-xs text-amber-700 dark:text-amber-300">
                      Giá 1 Stone trên Bazaar: {formatCoins(bz.buyPrice)} coins (cần 9 cái)
                    </p>
                  )}
                </LiquidGlassCard>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
