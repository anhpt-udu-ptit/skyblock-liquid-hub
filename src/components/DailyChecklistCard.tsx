import { useEffect, useState } from 'react';
import { CalendarCheck2, CheckCircle2, ChevronDown, Circle, RotateCcw } from 'lucide-react';
import { LiquidGlassCard } from './liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from './liquid-glass/LiquidGlassButton';
import { WikiLinkedText } from './WikiLinkedText';
import type { WikiDrawerTarget } from './liquid-glass/WikiLiveDrawer';

interface DailyTask {
  id: string;
  label: string;
  reward: string;
  timeEstimate: string;
  location: string;
  steps: string[];
}

const DAILY_TASKS: DailyTask[] = [
  {
    id: 'commissions',
    label: '4 Daily Mining Commissions (Dwarven Mines / Crystal Hollows)',
    reward: 'Bonus HOTM XP cực lớn',
    timeEstimate: '~10–15 phút',
    location: 'Dwarven Mines (King: 129, 196, 195)',
    steps: [
      'Vào Dwarven Mines nói chuyện King hoặc dùng Royal Pigeon (nếu có) để xem 4 nhiệm vụ đầu ngày.',
      'Ưu tiên làm nhiệm vụ đào Mithril / Titanium trước để hoàn thành nhanh.',
      'Hoàn thành đủ 4 cái đầu ngày sẽ được +900 HOTM XP mỗi nhiệm vụ (tổng ~3,600 XP/ngày).',
    ],
  },
  {
    id: 'fetchur-puzzler',
    label: 'Fetchur (83, 224, -118) & Puzzler (181, 195, 135)',
    reward: '20k coins + 2,000 Mithril Powder miễn phí',
    timeEstimate: '~2 phút',
    location: 'Dwarven Mines (Ramparts Quarry & Royal Palace)',
    steps: [
      'Gặp Fetchur đọc gợi ý món đồ cần nộp hôm nay (vd: 50 Red Wool, 20 Yellow Stained Glass...), mua nhanh từ NPC/Bazaar rồi nộp.',
      'Chạy sang Puzzler ở cung điện, nhìn mũi tên (▲▼◀▶) dưới sàn để tìm đúng 1 block cần đập bằng Pickaxe.',
      'Nhận ngay 20,000 coins + 2,000 Mithril Powder miễn phí mỗi 24 giờ.',
    ],
  },
  {
    id: 'experimentation',
    label: 'Experimentation Table (Private Island)',
    reward: 'Enchanting XP + T6/T7 Enchanted Books',
    timeEstimate: '~3 phút',
    location: 'Private Island (Craft bằng 1 Enchanting Table + 8 Exp Bottle)',
    steps: [
      'Mở Experimentation Table → chơi 2 minigame phụ (Chronomatron & Ultrasequencer) để tích lượt tìm cặp.',
      'Vào Superpairs lật các cặp giống nhau để lấy Enchanting XP cực khủng và sách hiếm (Growth VI, Giant Killer VII...).',
      'Nếu đang đeo Guardian Pet, lượng Enchanting XP nhận được sẽ tăng thêm rất nhiều.',
    ],
  },
  {
    id: 'minions-forge',
    label: 'Thu hoạch Minions & kiểm tra The Forge',
    reward: 'Thu nhập thụ động 24/7',
    timeEstimate: '~3 phút',
    location: 'Private Island & Dwarven Forge (0, 148, -69)',
    steps: [
      'Thu toàn bộ Enchanted items trong Minion (hoặc tiền trong Enchanted Hopper) rồi bán lên Bazaar.',
      'Vào Dwarven Forge nhận sản phẩm đã đúc xong (Refined Mithril/Titanium) và đặt lượt đúc mới để không lãng phí thời gian.',
    ],
  },
  {
    id: 'chocolate-factory',
    label: 'Mở /cf (Chocolate Factory)',
    reward: 'Nâng cấp Rabbits & SkyBlock XP',
    timeEstimate: '~1 phút',
    location: 'Gõ lệnh /cf ở bất kỳ đâu',
    steps: [
      'Gõ /cf để nhận Chocolate tích lũy khi offline.',
      'Dùng Chocolate nâng cấp các Rabbit Employees (ưu tiên từ dưới lên trên hoặc con rẻ nhất tăng nhiều Chocolate/s).',
      'Vào mùa Spring nhớ tìm trứng Hoppity’s Hunt để mở khóa Rabbit hiếm.',
    ],
  },
  {
    id: 'rift-free',
    label: 'Vào Rift Dimension miễn phí (Wizard Tower — mỗi 4h)',
    reward: 'Motes + Vampire Slayer kiếm coin',
    timeEstimate: '~10–20 phút',
    location: 'Hub Island — Wizard Tower (44, 122, 72)',
    steps: [
      'Lên tầng trên cùng của Wizard Tower, bấm vào cổng Dimensional Infusion (miễn phí mỗi 4 tiếng, không tốn Exp Bottle).',
      'Làm nhiệm vụ lấy Timecharms & Enigma Souls nếu chưa xong, hoặc farm Vampire Slayer / Exportable Carrots kiếm tiền.',
    ],
  },
  {
    id: 'elizabeth-upgrade',
    label: 'Kiểm tra Elizabeth Account Upgrades (Hub)',
    reward: 'Mở Accessory Bag / Minion Slots miễn phí',
    timeEstimate: '~30 giây',
    location: 'Community Center (2, 72, -104)',
    steps: [
      'Đến gặp Elizabeth ở Community Center → chọn Account & Profile Upgrades.',
      'Nếu nâng cấp cũ đã xong (sau vài ngày chờ), bấm nhận và đặt nâng cấp miễn phí tiếp theo ngay.',
    ],
  },
];

const STORAGE_KEY = 'skyblock_daily_f2p_v1';
const VALID_DAILY_IDS = new Set(DAILY_TASKS.map((t) => t.id));

function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

interface DailyChecklistCardProps {
  onOpenWiki?: (target: WikiDrawerTarget) => void;
}

export function DailyChecklistCard({ onOpenWiki }: DailyChecklistCardProps = {}) {
  const [checked, setChecked] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.date === getTodayKey() && Array.isArray(parsed.ids)) {
          return parsed.ids.map(String).filter((id: string) => VALID_DAILY_IDS.has(id));
        }
      }
    } catch {
      // ignore
    }
    return [];
  });
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ date: getTodayKey(), ids: checked })
      );
    } catch {
      // ignore
    }
  }, [checked]);

  const toggle = (id: string) => {
    setChecked((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const pct = Math.round((checked.length / Math.max(1, DAILY_TASKS.length)) * 100);

  return (
    <LiquidGlassCard className="p-5 sm:p-6">
      <div className="mb-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              <CalendarCheck2 className="h-5 w-5 text-sky-600 dark:text-sky-400" /> Việc Hằng Ngày SkyBlock
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Làm mới mỗi ngày ({getTodayKey()}) • <strong className="font-mono text-emerald-700 dark:text-emerald-300">{checked.length}/{DAILY_TASKS.length}</strong> ({pct}%)
            </p>
          </div>
          <LiquidGlassButton
            size="sm"
            variant="ghost"
            onClick={() => setChecked([])}
            title="Đặt lại hôm nay"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </LiquidGlassButton>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="space-y-2">
        {DAILY_TASKS.map((task) => {
          const done = checked.includes(task.id);
          const isOpen = expandedId === task.id;
          return (
            <div
              key={task.id}
              className={`rounded-xl border transition-colors ${
                done
                  ? 'border-emerald-300 bg-emerald-50/80 dark:border-emerald-400/25 dark:bg-emerald-500/10'
                  : 'border-slate-200 bg-slate-50/70 dark:border-white/10 dark:bg-white/[0.03]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 p-3">
                <button
                  type="button"
                  onClick={() => toggle(task.id)}
                  className="flex flex-1 items-start gap-3 text-left cursor-pointer"
                >
                  {done ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-zinc-400" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs font-medium sm:text-sm ${
                        done
                          ? 'line-through text-slate-400 dark:text-zinc-400'
                          : 'text-slate-800 dark:text-white'
                      }`}
                    >
                      {task.label}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-medium text-emerald-700 dark:text-emerald-300">{task.reward}</span>
                      <span className="text-slate-500 dark:text-slate-400">• {task.timeEstimate}</span>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : task.id)}
                  className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:border-sky-400 hover:text-sky-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 cursor-pointer"
                >
                  <span>Cách làm</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
              </div>

              {isOpen && (
                <div className="border-t border-slate-200/80 px-4 py-3 text-xs text-slate-600 dark:border-white/10 dark:text-zinc-300">
                  <div className="mb-1.5 font-semibold text-sky-700 dark:text-sky-300">
                    📍 Vị trí: {task.location}
                  </div>
                  <ol className="list-decimal space-y-1 pl-4">
                    {task.steps.map((s, idx) => (
                      <li key={idx}>
                        {onOpenWiki ? <WikiLinkedText text={s} onOpenWiki={onOpenWiki} /> : s}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </LiquidGlassCard>
  );
}
