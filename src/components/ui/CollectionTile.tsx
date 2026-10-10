import { CategoryIcon } from './CategoryIcon';
import { getCollectionBgColor } from '../../design/collectionColors';

interface CollectionTileProps {
  id: string;
  name: string;
  categoryKey?: string | null;
  reelCount?: number;
  isSelected?: boolean;
  onClick?: () => void;
  className?: string;
}

export function CollectionTile({
  id,
  name,
  categoryKey,
  reelCount = 0,
  isSelected = false,
  onClick,
  className = '',
}: CollectionTileProps) {
  const isInbox = id === 'inbox' || name.toLowerCase() === 'inbox';
  const color = isInbox ? '#FFFFFF' : getCollectionBgColor(name, id);
  const iconKey = isInbox ? 'inbox' : categoryKey || 'other';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative flex flex-col justify-between p-4 min-w-[140px] max-w-[200px] h-[110px] rounded-[20px] border-2 border-ink select-none cursor-pointer text-left transition-all duration-100 ease-out focus-ring active-press shrink-0 ${
        isSelected
          ? 'sticker-shadow ring-3 ring-accent ring-offset-2 ring-offset-canvas'
          : 'sticker-shadow hover:translate-y-[-2px]'
      } ${className}`}
      style={{ backgroundColor: color }}
    >
      <div className="flex items-center justify-between w-full">
        <div className="w-8 h-8 rounded-full bg-white/80 border border-ink flex items-center justify-center text-ink shadow-xs">
          <CategoryIcon name={iconKey} size={18} />
        </div>
        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold font-sans bg-white/90 border border-ink text-ink shadow-2xs">
          {reelCount}
        </span>
      </div>

      <div className="mt-auto">
        <span className="block font-sans font-bold text-sm text-ink truncate leading-tight group-hover:underline">
          {name}
        </span>
      </div>
    </button>
  );
}
