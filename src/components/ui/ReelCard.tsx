import { Layers, RotateCcw, AlertCircle, Loader2 } from 'lucide-react';
import { Badge } from './Badge';
import { Button } from './Button';
import { getCollectionBgColor } from '../../design/collectionColors';
import type { VaultItem } from '../../api/types';

interface ReelCardProps {
  item: VaultItem;
  onClick?: () => void;
  onRetry?: () => void;
  className?: string;
}

export function ReelCard({ item, onClick, onRetry, className = '' }: ReelCardProps) {
  const isCarousel = item.media_type === 'carousel' || (item.slide_count && item.slide_count > 1);
  const firstCollection = item.collections[0];
  const pastelColor = firstCollection
    ? getCollectionBgColor(firstCollection.name, firstCollection.id)
    : undefined;

  // 1. Pending / Saving State
  if (item.status === 'pending' || item.status === 'running') {
    return (
      <div
        className={`flex flex-col justify-between p-5 bg-white border-2 border-ink rounded-[24px] sticker-shadow h-[320px] select-none ${className}`}
      >
        <div className="flex items-center justify-between">
          <Badge variant="accent">Saving</Badge>
          <Loader2 className="w-4 h-4 text-accent animate-spin" />
        </div>

        <div className="flex flex-col items-center justify-center my-auto text-center px-2">
          <div className="w-16 h-16 rounded-2xl bg-[#EFE8D8] border-2 border-ink flex items-center justify-center mb-3 sticker-shadow">
            <span className="text-2xl text-accent">✦</span>
          </div>
          <h4 className="font-sans font-bold text-sm text-ink mb-1">
            {item.title || 'Saving to your lore...'}
          </h4>
          <p className="text-xs text-ink-muted">
            Analyzing video, audio transcription, and key takeaways
          </p>
        </div>

        <div className="w-full bg-[#EFE8D8] h-2 rounded-full overflow-hidden border border-ink">
          <div className="bg-accent h-full w-2/3 animate-pulse rounded-full" />
        </div>
      </div>
    );
  }

  // 2. Failed State
  if (item.status === 'failed') {
    return (
      <div
        className={`flex flex-col justify-between p-5 bg-[#FFF8F7] border-2 border-ink rounded-[24px] sticker-shadow min-h-[300px] select-none ${className}`}
      >
        <div className="flex items-center gap-2 text-[#B91C1C]">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span className="text-xs font-bold uppercase tracking-wider">Save Failed</span>
        </div>

        <div className="my-auto py-4">
          <h4 className="font-fraunces font-bold text-lg text-ink mb-2">
            Couldn't save — private or unavailable
          </h4>
          <p className="text-xs text-ink-muted leading-relaxed">
            {item.failure_reason || 'Only public reels can be saved right now.'}
          </p>
        </div>

        {onRetry && (
          <Button
            variant="secondary"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onRetry();
            }}
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
          >
            Retry Save
          </Button>
        )}
      </div>
    );
  }

  // 3. Ready State
  return (
    <article
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={`group flex flex-col bg-white border-2 border-ink rounded-[24px] sticker-shadow overflow-hidden cursor-pointer transition-all duration-100 ease-out focus-ring hover:translate-y-[-2px] select-none ${className}`}
    >
      {/* Media Thumbnail Container */}
      <div className="relative w-full aspect-[4/5] bg-[#EFE8D8] border-b-2 border-ink overflow-hidden">
        {item.thumbnail_url ? (
          <img
            src={item.thumbnail_url}
            alt={item.title || 'Saved reel'}
            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-103"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#EFE8D8] text-ink-faint">
            <span className="text-4xl text-accent">✦</span>
          </div>
        )}

        {/* Carousel slide count badge */}
        {isCarousel && (
          <div className="absolute top-3 right-3 px-2 py-1 bg-ink/80 backdrop-blur-xs text-white rounded-full text-xs font-bold border border-white flex items-center gap-1">
            <Layers className="w-3 h-3" />
            <span>{item.slide_count ? `1/${item.slide_count}` : 'Carousel'}</span>
          </div>
        )}

        {/* Category badge */}
        {firstCollection && (
          <div className="absolute bottom-3 left-3">
            <Badge variant="pastel" pastelColor={pastelColor}>
              {firstCollection.name}
            </Badge>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1 justify-between">
        <div>
          <h4 className="font-sans font-bold text-sm sm:text-base text-ink line-clamp-2 leading-snug group-hover:text-accent transition-colors">
            {item.title || 'Untitled save'}
          </h4>

          {item.summary && item.summary.length > 0 && (
            <p className="mt-1.5 text-xs text-ink-muted line-clamp-2 leading-relaxed">
              {item.summary[0]}
            </p>
          )}
        </div>

        {/* Tags */}
        {item.tags && item.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {item.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-canvas border border-ink text-ink-muted"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
