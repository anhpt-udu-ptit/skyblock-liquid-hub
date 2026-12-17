import { useMemo, useState } from 'react';
import {
  Award,
  Coins,
  Cookie,
  Cpu,
  HelpCircle,
  Sparkles,
  Swords,
  TrendingUp,
} from 'lucide-react';
import { formatCoins, type BazaarProduct } from '../lib/hypixelApi';
import { LiquidGlassCard } from '../components/liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from '../components/liquid-glass/LiquidGlassButton';
import { LiquidGlassBadge } from '../components/liquid-glass/LiquidGlassBadge';
import { CustomSelect } from '../components/liquid-glass/CustomSelect';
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
  { value: 1.0, label: 'New Player (1.0x • 4,800 Bits)' },
  { value: 1.1, label: 'Settler (1.1x • 5,280 Bits)' },
  { value: 1.2, label: 'Citizen (1.2x • 5,760 Bits)' },
  { value: 1.3, label: 'Contributor (1.3x • 6,240 Bits)' },
  { value: 1.4, label: 'Philanthropist (1.4x • 6,720 Bits)' },
  { value: 1.6, label: 'Patron (1.6x • 7,680 Bits)' },
  { value: 1.8, label: 'Famous Player (1.8x • 8,640 Bits)' },
  { value: 2.0, label: 'Ambassador (2.0x • 9,600 Bits)' },
];

const BITS_SHOP_ITEMS = [
  { name: 'God Potion', bazaarId: 'GOD_POTION_2', bitsCost: 1500 },
  { name: 'Kismet Feather', bazaarId: 'KISMET_FEATHER', bitsCost: 1350 },
  { name: 'Kat Flower', bazaarId: 'KAT_FLOWER', bitsCost: 500 },
  { name: 'Heat Core', bazaarId: 'HEAT_CORE', bitsCost: 3000 },
];

const MINION_PRESETS = [
  { id: 'slime', name: 'Slime Minion (Corrupt Soil + Hopper)', actionTimeSec: 12, npcPriceEach: 30, itemsPerHarvest: 2 },
  { id: 'snow', name: 'Snow Minion (Diamond Spreading)', actionTimeSec: 6.5, npcPriceEach: 2.5, itemsPerHarvest: 4 },
  { id: 'clay', name: 'Clay Minion (Diamond Spreading)', actionTimeSec: 16, npcPriceEach: 4, itemsPerHarvest: 4 },
  { id: 'redstone', name: 'Redstone Minion (Bazaar)', actionTimeSec: 13, bazaarId: 'ENCHANTED_REDSTONE', npcPriceEach: 160, itemsPerHarvest: 4.5 },
  { id: 'lapis', name: 'Lapis Minion (Bazaar)', actionTimeSec: 13, bazaarId: 'ENCHANTED_LAPIS_LAZULI', npcPriceEach: 160, itemsPerHarvest: 6 },
  { id: 'cobble', name: 'Cobblestone Minion (Bazaar)', actionTimeSec: 7, bazaarId: 'ENCHANTED_COBBLESTONE', npcPriceEach: 160, itemsPerHarvest: 1 },
];

const MINION_FUELS = [
  { value: 1.0, label: 'Không dùng Fuel (+0%)' },
  { value: 1.2, label: 'Enchanted Charcoal (+20%)' },
  { value: 1.25, label: 'Enchanted Lava Bucket (+25%)' },
  { value: 1.3, label: 'Magma Bucket (+30%)' },
  { value: 1.35, label: 'Plasma Bucket (+35%)' },
  { value: 1.9, label: 'Foul Flesh (+90% • 5h)' },
];

const POWER_STONES = [
  {
    goal: 'Early Game F2P (One-shot Zealot)',
    recommendedMp: 180,
    stoneName: 'Silky (Luxurious Spool) hoặc Bloody',
    bazaarId: 'LUXURIOUS_SPOOL',
    tuningTip: 'Dồn Tuning Points vào Speed & Crit Damage.',
    reason: 'Tăng mạnh Crit Damage rất rẻ (Luxurious Spool rơi từ Arachne).',
  },
  {
    goal: 'Dungeon Berserker / Archer (Juju / Terminator)',
    recommendedMp: 550,
    stoneName: 'Itchy (Furball) hoặc Fortuitous',
    bazaarId: 'FURBALL',
    tuningTip: 'Dồn Tuning Points vào Attack Speed (đạt 82%+) rồi tới Crit Damage.',
    reason: 'Cân bằng Attack Speed + Crit Chance/Damage cho cung & kiếm.',
  },
  {
    goal: 'Dungeon Mage / Hyperion',
    recommendedMp: 700,
    stoneName: 'Sighted (Ender Monocle) hoặc Bizarre',
    bazaarId: 'ENDER_MONOCLE',
    tuningTip: 'Dồn Tuning Points vào Intelligence hoặc Speed.',
    reason: 'Sighted cực rẻ trên Bazaar và tăng lượng lớn Intelligence.',
  },
  {
    goal: 'Slayer / Melee DPS',
    recommendedMp: 600,
    stoneName: 'Hurtful (Magma Urchin) hoặc Bloody',
    bazaarId: 'BEATING_HEART',
    tuningTip: 'Cân bằng Strength ≈ Crit Damage tỷ lệ 1:1.',
    reason: 'Tối đa hóa DPS cận chiến cùng Tuning Points Attack Speed.',
  },
];

// Cumulative XP table approx for Lv 1..60
function getXpForLevel(lv: number): number {
  const table = [
    0, 50, 175, 375, 675, 1175, 1925, 2925, 4425, 6425, 9925,
    14925, 22425, 32425, 47425, 67425, 97425, 147425, 222425, 322425, 522425,
    822425, 1222425, 1722425, 2322425, 3022425, 3822425, 4722425, 5722425, 6822425, 8022425,
    9322425, 10722425, 12222425, 13822425, 15522425, 17322425, 19222425, 21222425, 23322425, 25522425,
    27822425, 30222425, 32722425, 35322425, 38072425, 40972425, 44072425, 47472425, 51172425, 55172425,
    59472425, 64072425, 68972425, 74172425, 79672425, 85472425, 91572425, 97972425, 104672425, 111672425,
  ];
  const clamped = Math.max(0, Math.min(60, Math.round(lv)));
  return table[clamped] ?? 0;
}

export function CalculatorsView({
  bazaar,
  assetMap,
  syncedProfile,
  onOpenWiki,
}: CalculatorsViewProps) {
  const [subTab, setSubTab] = useState<'flip' | 'cookie' | 'minion' | 'mp' | 'damage' | 'skillxp'>('flip');

  // 1. Bazaar Flipper
  const [budget, setBudget] = useState<number>(1_000_000);
  const [minVolume, setMinVolume] = useState<number>(50_000);
  const [flipSort, setFlipSort] = useState<'profit' | 'roi' | 'volume'>('profit');

  // 2. Cookie ROI
  const [fameMult, setFameMult] = useState<number>(1.0);

  // 3. Minion Planner
  const [minionId, setMinionId] = useState<string>('slime');
  const [minionTierMult, setMinionTierMult] = useState<number>(1.0);
  const [minionSlots, setMinionSlots] = useState<number>(16);
  const [fuelMult, setFuelMult] = useState<number>(1.25);
  const [useDiamondSpread, setUseDiamondSpread] = useState<boolean>(true);

  // 4. MP Recommender
  const [currentMp, setCurrentMp] = useState<number>(150);

  // 5. Damage Calculator
  const [weaponDmg, setWeaponDmg] = useState<number>(180);
  const [strength, setStrength] = useState<number>(350);
  const [critDmg, setCritDmg] = useState<number>(350);
  const [additiveBonus, setAdditiveBonus] = useState<number>(120);

  // 6. Skill XP Calculator
  const [skillStartLv, setSkillStartLv] = useState<number>(15);
  const [skillTargetLv, setSkillTargetLv] = useState<number>(40);
  const [xpPerHour, setXpPerHour] = useState<number>(500_000);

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
        const unitCost = p.sellPrice * 1.001;
        const unitRevenue = p.buyPrice * (1 - taxRate);
        const profitPerUnit = unitRevenue - unitCost;
        const maxQty = Math.floor(budget / unitCost);
        const totalProfit = profitPerUnit * Math.min(maxQty, 71680);
        const roiPct = (profitPerUnit / unitCost) * 100;
        return { ...p, profitPerUnit, maxQty, totalProfit, roiPct };
      })
      .filter((x) => x.profitPerUnit > 0 && x.roiPct >= 1 && x.roiPct <= 250)
      .sort((a, b) => {
        if (flipSort === 'roi') return b.roiPct - a.roiPct;
        if (flipSort === 'volume') return b.buyVolume - a.buyVolume;
        return b.totalProfit - a.totalProfit;
      })
      .slice(0, 24);
  }, [bazaar, budget, minVolume, flipSort]);

  // Cookie ROI
  const cookieProd = bazaar['BOOSTER_COOKIE'];
  const bitsEarned = Math.round(4800 * fameMult);
  const cookieBuyPrice = cookieProd?.buyPrice ?? 0;
  const coinsPerBitBreakEven = cookieBuyPrice > 0 ? cookieBuyPrice / bitsEarned : 0;

  const bitsBreakdown = BITS_SHOP_ITEMS.map((item) => {
    const prod = bazaar[item.bazaarId];
    const sellPrice = prod?.sellPrice ?? 0;
    const perBit = sellPrice > 0 ? sellPrice / item.bitsCost : 0;
    const estTotal = perBit * bitsEarned;
    return { ...item, sellPrice, perBit, estTotal, net: estTotal - cookieBuyPrice };
  }).sort((a, b) => b.perBit - a.perBit);

  const bestBitsItem = bitsBreakdown[0];
  const netCookieProfit = bestBitsItem ? bestBitsItem.net : 0;

  // Minion Profit
  const selectedMinion = MINION_PRESETS.find((m) => m.id === minionId) ?? MINION_PRESETS[0];
  const effectiveActionSec = (selectedMinion.actionTimeSec / minionTierMult) / fuelMult;
  const harvestsPerHour = 3600 / (effectiveActionSec * 2);
  let coinPerItem = selectedMinion.npcPriceEach;
  if (selectedMinion.bazaarId && bazaar[selectedMinion.bazaarId]) {
    coinPerItem = bazaar[selectedMinion.bazaarId].sellPrice / 160;
  }
  const diamondBonusPerHour = useDiamondSpread
    ? harvestsPerHour * selectedMinion.itemsPerHarvest * 0.1 * 8
    : 0;
  const perMinionHour =
    harvestsPerHour * selectedMinion.itemsPerHarvest * coinPerItem + diamondBonusPerHour;
  const totalDayCoins = perMinionHour * 24 * minionSlots;
  const totalWeekCoins = totalDayCoins * 7;

  // Damage Calc
  const normalDamage = (5 + weaponDmg) * (1 + strength / 100) * (1 + additiveBonus / 100);
  const critDamage = normalDamage * (1 + critDmg / 100);
  const strCdRatio = critDmg > 0 ? strength / critDmg : strength > 0 ? Infinity : 1;

  // Skill XP Calc
  const xpNeeded = Math.max(0, getXpForLevel(skillTargetLv) - getXpForLevel(skillStartLv));
  const hoursNeeded = xpPerHour > 0 ? xpNeeded / xpPerHour : 0;

  return (
    <div className="space-y-5">
      <LiquidGlassCard variant="elevated" className="p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Bộ Công Cụ Tính Toán F2P (6 Máy Tính)
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-300">
              Tính lãi Bazaar Flip, Cookie ROI, Minion, Magical Power, Sát Thương và Thời gian cày Skill XP.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'flip', label: 'Bazaar Flipper', icon: TrendingUp },
              { id: 'cookie', label: 'Cookie ROI', icon: Cookie },
              { id: 'minion', label: 'Minion Profit', icon: Cpu },
              { id: 'mp', label: 'Magical Power', icon: Sparkles },
              { id: 'damage', label: 'Sát Thương', icon: Swords },
              { id: 'skillxp', label: 'Skill XP', icon: Award },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <LiquidGlassButton
                  key={t.id}
                  size="sm"
                  variant={subTab === t.id ? 'primary' : 'secondary'}
                  active={subTab === t.id}
                  onClick={() => setSubTab(t.id as typeof subTab)}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </LiquidGlassButton>
              );
            })}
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
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <div className="flex min-h-[22px] items-center justify-between">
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
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
                />
              </div>

              <div>
                <div className="flex min-h-[22px] items-center">
                  <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                    Thanh khoản tối thiểu (Volume)
                  </label>
                </div>
                <CustomSelect
                  className="mt-1.5"
                  value={minVolume}
                  onChange={setMinVolume}
                  options={[
                    { value: 10000, label: '10,000+ (Rộng)' },
                    { value: 50000, label: '50,000+ (Khuyên dùng)' },
                    { value: 250000, label: '250,000+ (Khớp lệnh cực nhanh)' },
                  ]}
                />
              </div>

              <div>
                <div className="flex min-h-[22px] items-center">
                  <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                    Sắp xếp theo
                  </label>
                </div>
                <CustomSelect
                  className="mt-1.5"
                  value={flipSort}
                  onChange={setFlipSort}
                  options={[
                    { value: 'profit', label: 'Tổng lãi dự kiến cao nhất' },
                    { value: 'roi', label: 'Tỷ suất ROI % cao nhất' },
                    { value: 'volume', label: 'Volume giao dịch lớn nhất' },
                  ]}
                />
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
                  {flipCandidates.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500 dark:text-zinc-400">
                        Không có kèo Bazaar Flip phù hợp với ngân sách hoặc bộ lọc Volume hiện tại.
                      </td>
                    </tr>
                  ) : (
                    flipCandidates.map((item) => (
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
                    ))
                  )}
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

          <div className="max-w-md">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Chọn Fame Rank hiện tại của bạn
            </label>
            <CustomSelect
              className="mt-1.5"
              value={fameMult}
              onChange={setFameMult}
              options={FAME_RANKS}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Giá Booster Cookie (Bazaar)</div>
              <div className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white">
                {cookieBuyPrice ? `${formatCoins(cookieBuyPrice)} coins` : 'Đang tải...'}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                Nhận được: {bitsEarned.toLocaleString()} Bits
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Mốc hòa vốn / 1 Bit</div>
              <div className="mt-1 font-mono text-xl font-bold text-sky-700 dark:text-sky-300">
                {formatCoins(coinsPerBitBreakEven)} coins/Bit
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                Tốt nhất hiện tại: {bestBitsItem?.name} (~{formatCoins(bestBitsItem?.perBit)}/Bit)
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

          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              So sánh vật phẩm đổi Bits lời nhất (Elizabeth Shop)
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {bitsBreakdown.map((b) => (
                <div
                  key={b.bazaarId}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <div className="flex items-center gap-2">
                    <WikiAssetIcon assetMap={assetMap} name={b.name} size="xs" rounded="md" />
                    <span className="font-semibold text-sm text-slate-900 dark:text-white">{b.name}</span>
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-slate-500 dark:text-zinc-400">
                    <span>Giá Bits: {b.bitsCost}</span>
                    <span className="font-mono font-semibold text-sky-700 dark:text-sky-300">
                      {formatCoins(b.perBit)}/Bit
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </LiquidGlassCard>
      )}

      {subTab === 'minion' && (
        <LiquidGlassCard className="p-6 space-y-5">
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300">
            💡 <strong>Minion</strong> là đệ tử đặt trên Private Island giúp bạn tự động đào/farm tài nguyên 24/7 ngay cả khi tắt máy. Bảng dưới tính thu nhập thực tế dựa trên giá Bazaar & NPC hiện tại.
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div>
              <div className="flex min-h-[22px] items-center">
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Loại Minion</label>
              </div>
              <CustomSelect
                className="mt-1.5"
                value={minionId}
                onChange={setMinionId}
                options={MINION_PRESETS.map((m) => ({ value: m.id, label: m.name }))}
              />
            </div>
            <div>
              <div className="flex min-h-[22px] items-center">
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Cấp độ (Tier)</label>
              </div>
              <CustomSelect
                className="mt-1.5"
                value={minionTierMult}
                onChange={setMinionTierMult}
                options={[
                  { value: 0.78, label: 'Tier 7 (Rẻ đầu game)' },
                  { value: 0.9, label: 'Tier 9 (Tầm trung)' },
                  { value: 1.0, label: 'Tier 11 (Tiêu chuẩn)' },
                ]}
              />
            </div>
            <div>
              <div className="flex min-h-[22px] items-center">
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Nhiên liệu (Fuel)</label>
              </div>
              <CustomSelect
                className="mt-1.5"
                value={fuelMult}
                onChange={setFuelMult}
                options={MINION_FUELS}
              />
            </div>
            <div>
              <div className="flex min-h-[22px] items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Số Minion Slots: {minionSlots}
                </label>
              </div>
              <div className="mt-1.5 flex h-11 flex-col justify-center rounded-xl border border-slate-200 bg-slate-50 px-3 dark:border-white/15 dark:bg-white/[0.04]">
                <input
                  type="range"
                  min={5}
                  max={31}
                  value={minionSlots}
                  onChange={(e) => setMinionSlots(Number(e.target.value))}
                  className="w-full accent-sky-600 dark:accent-sky-400"
                />
              </div>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-zinc-200 cursor-pointer">
            <input
              type="checkbox"
              checked={useDiamondSpread}
              onChange={(e) => setUseDiamondSpread(e.target.checked)}
              className="accent-sky-600 dark:accent-sky-400"
            />
            <span>Gắn Diamond Spreading (+Kim cương phụ trợ)</span>
          </label>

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
                <LiquidGlassCard key={ps.goal} className="flex flex-col justify-between p-5">
                  <div>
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
                    <p className="mt-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      🎯 Tuning Points: {ps.tuningTip}
                    </p>
                  </div>
                  {bz && (
                    <p className="mt-3 border-t border-slate-200 pt-2 font-mono text-xs text-amber-700 dark:border-white/10 dark:text-amber-300">
                      Giá 1 Stone trên Bazaar: {formatCoins(bz.buyPrice)} coins (cần 9 cái)
                    </p>
                  )}
                </LiquidGlassCard>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'damage' && (
        <LiquidGlassCard className="p-6 space-y-5">
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300">
            ⚔️ <strong>Công thức Sát Thương chuẩn SkyBlock:</strong>{' '}
            <code className="font-mono">(5 + Weapon DMG) × (1 + Strength/100) × (1 + Crit DMG/100) × (1 + Enchant/Combat Bonus%)</code>. Để sát thương cao nhất, luôn giữ <strong>Strength ≈ Crit Damage</strong>!
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Weapon Damage</label>
              <input
                type="number"
                value={weaponDmg}
                onChange={(e) => setWeaponDmg(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Strength</label>
              <input
                type="number"
                value={strength}
                onChange={(e) => setStrength(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Crit Damage (%)</label>
              <input
                type="number"
                value={critDmg}
                onChange={(e) => setCritDmg(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Bonus Enchant + Combat (%)</label>
              <input
                type="number"
                value={additiveBonus}
                onChange={(e) => setAdditiveBonus(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Sát thương thường (Không Crit)</div>
              <div className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white">
                {Math.round(normalDamage).toLocaleString('en-US')}
              </div>
            </div>
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 dark:border-sky-400/25 dark:bg-sky-500/10">
              <div className="text-xs text-sky-700 dark:text-sky-200">Sát thương Chí mạng (Crit Hit)</div>
              <div className="mt-1 font-mono text-2xl font-bold text-sky-700 dark:text-sky-300">
                {Math.round(critDamage).toLocaleString('en-US')}
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-400/25 dark:bg-emerald-500/10">
              <div className="text-xs text-emerald-700 dark:text-emerald-200">Cân bằng Strength : Crit DMG</div>
              <div className="mt-1 font-mono text-base font-bold text-emerald-700 dark:text-emerald-300">
                {strCdRatio > 1.25
                  ? 'Thừa Strength → Nên tăng thêm Crit DMG'
                  : strCdRatio < 0.8
                  ? 'Thừa Crit DMG → Nên tăng thêm Strength'
                  : 'Cân bằng tốt (~1:1)'}
              </div>
            </div>
          </div>
        </LiquidGlassCard>
      )}

      {subTab === 'skillxp' && (
        <LiquidGlassCard className="p-6 space-y-5">
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300">
            📈 Tính chính xác lượng <strong>Skill XP</strong> còn thiếu và số giờ cần cày để lên cấp mục tiêu (áp dụng cho Combat, Mining, Farming, Fishing, Enchanting...).
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Level hiện tại (0–59)</label>
              <input
                type="number"
                min={0}
                max={59}
                value={skillStartLv}
                onChange={(e) => setSkillStartLv(Math.max(0, Math.min(59, Number(e.target.value) || 0)))}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Level mục tiêu (1–60)</label>
              <input
                type="number"
                min={1}
                max={60}
                value={skillTargetLv}
                onChange={(e) => setSkillTargetLv(Math.max(1, Math.min(60, Number(e.target.value) || 1)))}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Tốc độ cày (XP / giờ)</label>
              <input
                type="number"
                min={1000}
                step={50000}
                value={xpPerHour}
                onChange={(e) => setXpPerHour(Math.max(1000, Number(e.target.value) || 1000))}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/40 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Tổng Skill XP còn thiếu</div>
              <div className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white">
                {xpNeeded.toLocaleString('en-US')} XP
              </div>
            </div>
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 dark:border-sky-400/25 dark:bg-sky-500/10">
              <div className="text-xs text-sky-700 dark:text-sky-200">Thời gian dự kiến cần cày</div>
              <div className="mt-1 font-mono text-2xl font-bold text-sky-700 dark:text-sky-300">
                {hoursNeeded.toFixed(1)} giờ
              </div>
            </div>
          </div>
        </LiquidGlassCard>
      )}
    </div>
  );
}
