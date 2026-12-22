import React from 'react';

interface LiquidGlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'interactive';
}

export function LiquidGlassCard({
  children,
  variant = 'default',
  className = '',
  ...rest
}: LiquidGlassCardProps) {
  const variantStyles =
    variant === 'elevated'
      ? 'm3-surface-2 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
      : variant === 'interactive'
      ? 'm3-surface-interactive'
      : 'm3-surface-1';

  return (
    <div
      className={`relative overflow-hidden rounded-2xl ${variantStyles} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
