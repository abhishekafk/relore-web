import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  count?: number;
  icon?: ReactNode;
}

export function Chip({
  children,
  selected = false,
  count,
  icon,
  className = '',
  ...props
}: ChipProps) {
  return (
    <button
      type="button"
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-sans font-bold border-2 border-ink select-none cursor-pointer transition-all duration-100 ease-out focus-ring min-h-[36px] ${
        selected
          ? 'bg-ink text-canvas sticker-shadow'
          : 'bg-white text-ink hover:bg-[#F5EEDB]'
      } ${className}`}
      {...props}
    >
      {icon && <span className="inline-flex items-center">{icon}</span>}
      <span>{children}</span>
      {count !== undefined && (
        <span
          className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold border border-ink ${
            selected ? 'bg-primary-yellow text-ink' : 'bg-[#EFE8D8] text-ink'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}
