import type { ChatCitation } from '../../api/types';

interface SourceBlockProps {
  citation: ChatCitation;
  onClick?: (reelId: string) => void;
  className?: string;
}

export function SourceBlock({ citation, onClick, className = '' }: SourceBlockProps) {
  return (
    <button
      type="button"
      onClick={() => onClick?.(citation.reel_id)}
      className={`inline-flex items-center gap-2.5 p-2 bg-canvas border-2 border-ink rounded-xl sticker-shadow hover:bg-[#F5EEDB] transition-all text-left max-w-xs cursor-pointer focus-ring active-press select-none ${className}`}
    >
      <div className="w-10 h-10 rounded-lg border border-ink overflow-hidden bg-[#EFE8D8] shrink-0">
        {citation.thumbnail_url ? (
          <img
            src={citation.thumbnail_url}
            alt=""
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-accent font-bold">
            ✦
          </div>
        )}
      </div>

      <div className="overflow-hidden">
        <span className="block text-xs font-bold text-ink truncate">
          {citation.title}
        </span>
        <span className="block text-[10px] text-ink-muted">
          Tap to view save ↗
        </span>
      </div>
    </button>
  );
}
