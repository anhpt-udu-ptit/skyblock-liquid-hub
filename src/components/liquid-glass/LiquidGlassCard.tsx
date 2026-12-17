import React from 'react';

interface LiquidGlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'interactive';
}

/**
 * Content Layer Card following Google Material Design 3 Tonal Elevation
 * (flat solid surfaces, clear border hierarchy, zero glass clutter on content).
 */
export function LiquidGlassCard({
  children,
  variant = 'default',
  className = '',
  ...rest
}: LiquidGlassCardProps) {
  const variantStyles =
    variant === 'elevated'
      ? 'm3-surface-2 shadow-[0_10px_28px_rgba(0,0,0,0.4)]'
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
