import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function BottomSheet({
  isOpen,
  onClose,
  title,
  children,
  className = '',
}: BottomSheetProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/40 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Card */}
      <div
        role="dialog"
        aria-modal="true"
        className={`relative z-10 w-full max-w-2xl mx-auto bg-canvas border-t-2 border-l-2 border-r-2 border-ink rounded-t-[28px] p-6 pb-8 shadow-[0_-4px_0_#2A2623] max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom duration-200 ${className}`}
      >
        {/* Drag handle */}
        <div className="w-12 h-1.5 bg-ink/30 rounded-full mx-auto mb-4" />

        <div className="flex items-center justify-between mb-4">
          {title && (
            <h3 className="font-fraunces text-2xl font-bold text-ink tracking-tight">
              {title}
            </h3>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="p-1.5 rounded-full hover:bg-black/5 text-ink ml-auto cursor-pointer focus-ring"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
}
