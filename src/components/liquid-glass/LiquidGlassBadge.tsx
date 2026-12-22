interface LiquidGlassBadgeProps {
  label: string;
  tone?: 'COMMON' | 'UNCOMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'MYTHIC' | 'DIVINE' | 'SPECIAL' | 'F2P' | 'INFO';
  className?: string;
}

const TONE_MAP: Record<NonNullable<LiquidGlassBadgeProps['tone']>, string> = {
  COMMON: 'bg-slate-100 text-slate-800 border-slate-300/80 dark:bg-slate-500/20 dark:text-slate-200 dark:border-slate-400/35',
  UNCOMMON: 'bg-emerald-50 text-emerald-800 border-emerald-300/80 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/40',
  RARE: 'bg-sky-50 text-sky-800 border-sky-300/80 dark:bg-sky-500/20 dark:text-sky-200 dark:border-sky-400/40',
  EPIC: 'bg-purple-50 text-purple-800 border-purple-300/80 dark:bg-purple-500/20 dark:text-purple-200 dark:border-purple-400/40',
  LEGENDARY: 'bg-amber-50 text-amber-900 border-amber-300/90 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/45',
  MYTHIC: 'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-300/80 dark:bg-fuchsia-500/20 dark:text-fuchsia-200 dark:border-fuchsia-400/40',
  DIVINE: 'bg-cyan-50 text-cyan-900 border-cyan-300/90 dark:bg-cyan-500/20 dark:text-cyan-200 dark:border-cyan-400/45',
  SPECIAL: 'bg-rose-50 text-rose-800 border-rose-300/80 dark:bg-rose-500/20 dark:text-rose-200 dark:border-rose-400/45',
  F2P: 'bg-emerald-100/80 text-emerald-900 border-emerald-300 dark:bg-emerald-500/25 dark:text-emerald-100 dark:border-emerald-400/50',
  INFO: 'bg-slate-100 text-slate-800 border-slate-300/80 dark:bg-slate-700/60 dark:text-slate-100 dark:border-slate-500/40',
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
