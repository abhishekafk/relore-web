import { useEffect, useState, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useDrag } from '@use-gesture/react';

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
  const [yOffset, setYOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);

  // Close on Escape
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

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    setYOffset(0);
    setIsDragging(false);
  }

  const bindDrag = useDrag(
    ({ movement: [, my], velocity: [, vy], direction: [, dy], down }) => {
      // If dragging upwards past top, rubber-band
      if (my < 0) {
        setYOffset(my * 0.2);
        return;
      }

      setIsDragging(down);

      if (down) {
        setYOffset(my);
      } else {
        // Velocity or distance threshold to dismiss
        if (my > 120 || (vy > 0.5 && dy > 0)) {
          onClose();
        } else {
          setYOffset(0);
        }
      }
    },
    {
      from: () => [0, yOffset],
      filterTaps: true,
      bounds: { top: -50 },
      rubberband: true,
    }
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/40 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Card with physics drag & snap-back */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={title || 'Bottom sheet'}
        style={{
          transform: `translate3d(0, ${yOffset}px, 0)`,
          transition: isDragging ? 'none' : 'transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1)',
        }}
        className={`relative z-10 w-full max-w-2xl mx-auto bg-canvas border-t-2 border-l-2 border-r-2 border-ink rounded-t-[28px] p-6 pb-8 shadow-[0_-4px_0_#2A2623] max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom duration-200 ${className}`}
      >
        {/* Drag handle with @use-gesture binder */}
        <div
          {...bindDrag()}
          className="w-full flex justify-center py-2 -mt-2 cursor-grab active:cursor-grabbing touch-none select-none"
          aria-label="Drag handle to dismiss sheet"
        >
          <div className="w-12 h-1.5 bg-ink/30 rounded-full hover:bg-ink/50 transition-colors" />
        </div>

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
