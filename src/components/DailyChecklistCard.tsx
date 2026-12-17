import { useEffect, useState } from 'react';
import { CalendarCheck2, CheckCircle2, Circle, RotateCcw } from 'lucide-react';
import { LiquidGlassCard } from './liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from './liquid-glass/LiquidGlassButton';

interface DailyTask {
  id: string;
  label: string;
  reward: string;
}

const DAILY_TASKS: DailyTask[] = [
  {
    id: 'commissions',
    label: '4 Daily Mining Commissions (Dwarven Mines / Crystal Hollows)',
    reward: 'Bonus HOTM XP cực lớn',
  },
  {
    id: 'fetchur-puzzler',
    label: 'Fetchur (83, 224, -118) & Puzzler (181, 195, 135)',
    reward: '20k coins + 2,000 Mithril Powder miễn phí',
  },
  {
    id: 'experimentation',
    label: 'Experimentation Table (Private Island)',
    reward: 'Enchanting XP + T6/T7 Enchanted Books',
  },
  {
    id: 'minions-forge',
    label: 'Thu hoạch Minions & kiểm tra The Forge',
    reward: 'Thu nhập thụ động 24/7',
  },
  {
    id: 'chocolate-factory',
    label: 'Mở /cf (Chocolate Factory)',
    reward: 'Nâng cấp Rabbits & SkyBlock XP',
  },
  {
    id: 'rift-free',
    label: 'Vào Rift Dimension miễn phí (Wizard Tower — mỗi 4h)',
    reward: 'Motes + Vampire Slayer kiếm coin',
  },
  {
    id: 'elizabeth-upgrade',
    label: 'Kiểm tra Elizabeth Account Upgrades (Hub)',
    reward: 'Mở Accessory Bag / Minion Slots miễn phí',
  },
];

const STORAGE_KEY = 'skyblock_daily_f2p_v1';

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function DailyChecklistCard() {
  const [checked, setChecked] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.date === getTodayKey() && Array.isArray(parsed.ids)) {
          return parsed.ids;
        }
      }
    } catch {
      // ignore
    }
    return [];
  });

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

  return (
    <LiquidGlassCard className="p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
            <CalendarCheck2 className="h-5 w-5 text-sky-600 dark:text-sky-400" /> Việc Hằng Ngày Cho F2P
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Tự động làm mới mỗi ngày ({getTodayKey()}) • {checked.length}/{DAILY_TASKS.length} hoàn thành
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

      <div className="space-y-2">
        {DAILY_TASKS.map((task) => {
          const done = checked.includes(task.id);
          return (
            <button
              key={task.id}
              onClick={() => toggle(task.id)}
              className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                done
                  ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-400/25 dark:bg-emerald-500/10 opacity-80'
                  : 'border-slate-200 bg-slate-50/70 hover:border-sky-300 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/25'
              }`}
            >
              {done ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-zinc-400" />
              )}
              <div className="min-w-0 flex-1">
                <div
                  className={`text-xs font-medium sm:text-sm ${
                    done ? 'line-through text-slate-400 dark:text-zinc-400' : 'text-slate-800 dark:text-white'
                  }`}
                >
                  {task.label}
                </div>
                <div className="mt-0.5 text-[11px] text-emerald-700 dark:text-emerald-300">{task.reward}</div>
              </div>
            </button>
          );
        })}
      </div>
    </LiquidGlassCard>
  );
}
