interface LiquidGlassBadgeProps {
  label: string;
  tone?: 'COMMON' | 'UNCOMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'MYTHIC' | 'DIVINE' | 'SPECIAL' | 'F2P' | 'INFO';
  className?: string;
}

const TONE_MAP: Record<NonNullable<LiquidGlassBadgeProps['tone']>, string> = {
  COMMON: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-400/15 dark:text-slate-200 dark:border-slate-300/30',
  UNCOMMON: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-400/15 dark:text-emerald-300 dark:border-emerald-300/35',
  RARE: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-400/15 dark:text-sky-300 dark:border-sky-300/35',
  EPIC: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-400/15 dark:text-purple-300 dark:border-purple-300/35',
  LEGENDARY: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-300/40',
  MYTHIC: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200 dark:bg-fuchsia-400/15 dark:text-fuchsia-300 dark:border-fuchsia-300/40',
  DIVINE: 'bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-400/20 dark:text-cyan-200 dark:border-cyan-300/50',
  SPECIAL: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-400/20 dark:text-rose-300 dark:border-rose-300/45',
  F2P: 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/45',
  INFO: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-white/10 dark:text-slate-200 dark:border-white/20',
};

export function LiquidGlassBadge({ label, tone = 'INFO', className = '' }: LiquidGlassBadgeProps) {
  const style = TONE_MAP[tone] ?? TONE_MAP.INFO;
  return (
    <span
      className={`inline-flex shrink-0 whitespace-nowrap items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${style} ${className}`}
    >
      {label}
    </span>
  );
}
