import { useMemo } from 'react';
import { tokenizeWikiText } from '../lib/wikiInlineLinker';
import type { WikiDrawerTarget } from './liquid-glass/WikiLiveDrawer';

interface WikiLinkedTextProps {
  text: string;
  onOpenWiki: (target: WikiDrawerTarget) => void;
  className?: string;
}

export function WikiLinkedText({ text, onOpenWiki, className }: WikiLinkedTextProps) {
  const tokens = useMemo(() => tokenizeWikiText(text), [text]);

  return (
    <span className={className}>
      {tokens.map((tok, idx) =>
        tok.target ? (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenWiki(tok.target!);
            }}
            title={`Xem Wiki & cách kiếm: ${tok.target.title}`}
            className="inline font-semibold text-sky-700 underline decoration-sky-400/70 decoration-dashed underline-offset-2 transition-colors hover:bg-sky-100/80 hover:text-sky-900 rounded-sm px-0.5 -mx-0.5 dark:text-sky-300 dark:decoration-sky-400/50 dark:hover:bg-sky-500/20 dark:hover:text-sky-100 cursor-pointer"
          >
            {tok.text}
          </button>
        ) : (
          <span key={idx}>{tok.text}</span>
        )
      )}
    </span>
  );
}
