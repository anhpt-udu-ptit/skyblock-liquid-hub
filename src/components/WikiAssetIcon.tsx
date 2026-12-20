import { useEffect, useState } from 'react';
import { resolveAssetUrl, type AssetMap } from '../lib/assetMap';

interface WikiAssetIconProps {
  assetMap: AssetMap;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  rounded?: 'md' | 'lg' | 'xl' | 'full';
}

const SIZE_MAP: Record<NonNullable<WikiAssetIconProps['size']>, string> = {
  xs: 'h-6 w-6 p-0.5 text-[9px]',
  sm: 'h-8 w-8 p-1 text-[10px]',
  md: 'h-10 w-10 p-1.5 text-xs',
  lg: 'h-12 w-12 p-1.5 text-sm',
  xl: 'h-16 w-16 p-2 text-base',
};

const ROUNDED_MAP: Record<NonNullable<WikiAssetIconProps['rounded']>, string> = {
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  full: 'rounded-full',
};

const FALLBACK_TONES = [
  'bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-200 dark:border-sky-400/25',
  'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-400/25',
  'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:border-amber-400/25',
  'bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-200 dark:border-violet-400/25',
  'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:border-rose-400/25',
  'bg-cyan-100 text-cyan-800 border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-200 dark:border-cyan-400/25',
];

function getInitials(raw: string): string {
  const words = raw
    .replace(/['’()_]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function getToneIndex(raw: string): number {
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 31 + raw.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % FALLBACK_TONES.length;
}

export function WikiAssetIcon({
  assetMap,
  name,
  size = 'md',
  rounded = 'xl',
  className = '',
}: WikiAssetIconProps) {
  const [failed, setFailed] = useState(false);
  const url = resolveAssetUrl(assetMap, name);

  useEffect(() => {
    setFailed(false);
  }, [url]);

  const showImg = Boolean(url && !failed);
  const fallbackTone = FALLBACK_TONES[getToneIndex(name)];

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden border ${
        showImg
          ? 'border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-[#1c212e]'
          : fallbackTone
      } ${SIZE_MAP[size]} ${ROUNDED_MAP[rounded]} ${className}`}
    >
      {showImg ? (
        <img
          src={url}
          alt={name}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain pixelated"
        />
      ) : (
        <span aria-hidden="true" className="font-display font-bold leading-none select-none">
          {getInitials(name)}
        </span>
      )}
    </div>
  );
}
