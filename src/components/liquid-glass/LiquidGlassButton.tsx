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
    'bg-sky-600 border-sky-600 text-white hover:bg-sky-700 dark:bg-sky-500/25 dark:border-sky-400/45 dark:text-sky-100 dark:hover:bg-sky-500/35 shadow-sm',
  secondary:
    'bg-white border-slate-200 text-slate-800 hover:bg-slate-50 hover:border-slate-300 dark:bg-white/[0.07] dark:border-white/15 dark:text-zinc-100 dark:hover:bg-white/[0.12] shadow-xs',
  ghost:
    'bg-transparent border-transparent text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 dark:bg-white/[0.03] dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/[0.08] dark:hover:text-white',
  accent:
    'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500/25 dark:border-emerald-400/45 dark:text-emerald-100 dark:hover:bg-emerald-500/35 shadow-sm',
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
      whileHover={{ scale: 1.015 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 450, damping: 28 }}
      className={`group relative inline-flex items-center justify-center overflow-hidden border font-medium transition-colors duration-150 select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed liquid-glass-btn-lens ${
        VARIANT_CLASSES[variant]
      } ${SIZE_CLASSES[size]} ${
        active
          ? 'ring-2 ring-sky-500/30 border-sky-600 dark:border-sky-300/60 dark:bg-sky-500/25'
          : ''
      } ${className}`}
      {...rest}
    >
      <span className="relative z-10 inline-flex items-center gap-[inherit] leading-none">{children}</span>
    </motion.button>
  );
}
