import type { ReactNode } from 'react';
import { Button } from './Button';

interface EmptyStateProps {
  illustration?: ReactNode;
  illustrationSrc?: string;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  illustration,
  illustrationSrc,
  title,
  description,
  actionText,
  onAction,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-8 sm:p-12 max-w-md mx-auto ${className}`}
    >
      <div className="mb-6 flex items-center justify-center">
        {illustrationSrc ? (
          <img
            src={illustrationSrc}
            alt=""
            width="200"
            height="160"
            className="w-44 h-auto max-h-40 object-contain select-none"
          />
        ) : (
          illustration
        )}
      </div>
      <h3 className="font-fraunces text-2xl font-bold text-ink mb-2 tracking-tight">
        {title}
      </h3>
      <p className="font-sans text-sm text-ink-muted mb-6 leading-relaxed">
        {description}
      </p>
      {actionText && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
}
