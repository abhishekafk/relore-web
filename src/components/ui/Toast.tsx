import { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastProps {
  id?: string;
  type?: ToastType;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
  onDismiss?: (id: string) => void;
}

export function Toast({
  id = 'toast',
  type = 'success',
  message,
  actionLabel,
  onAction,
  durationMs = 4000,
  onDismiss,
}: ToastProps) {
  useEffect(() => {
    if (durationMs <= 0 || !onDismiss) return;
    const timer = setTimeout(() => {
      onDismiss(id);
    }, durationMs);
    return () => clearTimeout(timer);
  }, [id, durationMs, onDismiss]);

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-deepgreen shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-[#D9381E] shrink-0" />,
    info: <Info className="w-5 h-5 text-accent shrink-0" />,
  };

  const bgStyles = {
    success: 'bg-[#A9D5B5]',
    error: 'bg-[#FFF0ED]',
    info: 'bg-white',
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border-2 border-ink ${bgStyles[type]} text-ink sticker-shadow max-w-sm w-full select-none transition-all duration-200 animate-in fade-in slide-in-from-bottom-2`}
    >
      <div className="flex items-center gap-3">
        {icons[type]}
        <span className="text-sm font-bold font-sans">{message}</span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="px-2.5 py-1 text-xs font-bold font-sans bg-ink text-canvas rounded-full border border-ink hover:bg-[#3d3834] active:scale-95 transition-all cursor-pointer focus-ring"
          >
            {actionLabel}
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={() => onDismiss(id)}
            aria-label="Close notification"
            className="p-1 rounded-full hover:bg-black/10 text-ink cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
