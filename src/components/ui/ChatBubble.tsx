import { SourceBlock } from './SourceBlock';
import type { ChatCitation } from '../../api/types';

interface ChatBubbleProps {
  role: 'user' | 'assistant';
  content: string;
  citations?: ChatCitation[];
  onCitationClick?: (reelId: string) => void;
  className?: string;
}

export function ChatBubble({
  role,
  content,
  citations = [],
  onCitationClick,
  className = '',
}: ChatBubbleProps) {
  if (role === 'user') {
    return (
      <div className={`flex justify-end w-full ${className}`}>
        <div className="bg-ink text-canvas border-2 border-ink rounded-[20px] rounded-br-xs px-5 py-3 max-w-[85%] sm:max-w-md sticker-shadow">
          <p className="font-sans text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
            {content}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-3 w-full max-w-2xl ${className}`}>
      {/* Assistant Response Card */}
      <div className="bg-white border-2 border-ink rounded-[24px] rounded-tl-xs p-5 sm:p-6 sticker-shadow">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 rounded-full bg-accent text-white flex items-center justify-center text-xs font-bold border border-ink">
            ✦
          </div>
          <span className="font-fraunces font-bold text-sm text-ink">relore assistant</span>
        </div>

        <div className="font-sans text-sm sm:text-base text-ink leading-relaxed whitespace-pre-wrap">
          {content}
        </div>
      </div>

      {/* Citations / Source Blocks */}
      {citations && citations.length > 0 && (
        <div className="flex flex-col gap-1.5 pl-2">
          <span className="text-xs font-bold text-ink-muted uppercase tracking-wider">
            Sourced from your lore:
          </span>
          <div className="flex flex-wrap gap-2">
            {citations.map((c) => (
              <SourceBlock key={c.reel_id} citation={c} onClick={onCitationClick} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
