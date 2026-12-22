import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

interface LiquidGlassButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
}

const VARIANT_CLASSES: Record<NonNullable<LiquidGlassButtonProps['variant']>, string> = {
  primary:
    'bg-sky-600 border-sky-600 text-white hover:bg-sky-700 hover:border-sky-700 dark:bg-sky-500 dark:border-sky-400 dark:text-slate-950 dark:hover:bg-sky-400 shadow-sm',
  secondary:
    'bg-white border-slate-300/90 text-slate-800 hover:bg-slate-50 hover:border-sky-400/80 dark:bg-slate-800/85 dark:border-slate-600/70 dark:text-slate-100 dark:hover:bg-slate-700/90 dark:hover:border-sky-400/60 shadow-xs',
  ghost:
    'bg-transparent border-transparent text-slate-700 hover:bg-slate-900/6 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white',
  accent:
    'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700 hover:border-emerald-700 dark:bg-emerald-500 dark:border-emerald-400 dark:text-slate-950 dark:hover:bg-emerald-400 shadow-sm',
};

const SIZE_CLASSES: Record<NonNullable<LiquidGlassButtonProps['size']>, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-xl gap-1.5',
  md: 'px-4 py-2 text-sm rounded-2xl gap-2',
  lg: 'px-6 py-3 text-base rounded-2xl gap-2.5',
};

export function LiquidGlassButton({
  children,
  variant = 'secondary',
  size = 'md',
  active = false,
  className = '',
  ...rest
}: LiquidGlassButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.1 }}
      className={`group relative inline-flex items-center justify-center overflow-hidden border font-semibold transition-colors duration-150 select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed liquid-glass-btn-lens ${
        VARIANT_CLASSES[variant]
      } ${SIZE_CLASSES[size]} ${
        active
          ? 'ring-2 ring-sky-500/30 border-sky-600 dark:border-sky-300/80 dark:ring-sky-400/35'
          : ''
      } ${className}`}
      {...rest}
    >
      <span className="relative z-10 inline-flex items-center gap-[inherit] leading-none">{children}</span>
    </motion.button>
  );
}
