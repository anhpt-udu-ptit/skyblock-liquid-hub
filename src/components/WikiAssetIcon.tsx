import { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import { resolveAssetUrl, type AssetMap } from '../lib/assetMap';

interface WikiAssetIconProps {
  assetMap: AssetMap;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  rounded?: 'md' | 'lg' | 'xl' | 'full';
}

const SIZE_MAP: Record<NonNullable<WikiAssetIconProps['size']>, string> = {
  xs: 'h-6 w-6 p-0.5',
  sm: 'h-8 w-8 p-1',
  md: 'h-10 w-10 p-1.5',
  lg: 'h-12 w-12 p-1.5',
  xl: 'h-16 w-16 p-2',
};

const ROUNDED_MAP: Record<NonNullable<WikiAssetIconProps['rounded']>, string> = {
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  full: 'rounded-full',
};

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

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden border border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-[#1c212e] ${SIZE_MAP[size]} ${ROUNDED_MAP[rounded]} ${className}`}
    >
      {url && !failed ? (
        <img
          src={url}
          alt={name}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain pixelated"
        />
      ) : (
        <Package className="h-1/2 w-1/2 text-slate-400 dark:text-zinc-500" />
      )}
    </div>
  );
}
