import { AlertTriangle, WifiOff, Info, X } from 'lucide-react';

export type BannerVariant = 'info' | 'warning' | 'offline' | 'error';

interface BannerProps {
  variant?: BannerVariant;
  title?: string;
  message: string;
  actionText?: string;
  onAction?: () => void;
  onClose?: () => void;
  className?: string;
}

export function Banner({
  variant = 'info',
  title,
  message,
  actionText,
  onAction,
  onClose,
  className = '',
}: BannerProps) {
  const variantStyles = {
    info: {
      bg: 'bg-[#A8D1E7]',
      icon: <Info className="w-5 h-5 shrink-0" />,
    },
    warning: {
      bg: 'bg-primary-yellow',
      icon: <AlertTriangle className="w-5 h-5 shrink-0" />,
    },
    offline: {
      bg: 'bg-[#F2A093]',
      icon: <WifiOff className="w-5 h-5 shrink-0" />,
    },
    error: {
      bg: 'bg-[#FFF0ED]',
      icon: <AlertTriangle className="w-5 h-5 text-[#D9381E] shrink-0" />,
    },
  };

  const current = variantStyles[variant];

  return (
    <div
      role="alert"
      className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border-2 border-ink ${current.bg} text-ink sticker-shadow select-none ${className}`}
    >
      <div className="flex items-center gap-3">
        {current.icon}
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2 text-sm">
          {title && <span className="font-bold">{title}</span>}
          <span>{message}</span>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {actionText && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="text-xs font-bold px-3 py-1 bg-white border-2 border-ink rounded-full hover:bg-ink hover:text-white transition-colors cursor-pointer"
          >
            {actionText}
          </button>
        )}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss banner"
            className="p-1 text-ink hover:bg-black/10 rounded-full cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
