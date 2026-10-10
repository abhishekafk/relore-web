import type { HTMLAttributes } from 'react';

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export function Skeleton({ className = '', style, ...props }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-[#EFE8D8] border border-[#E2D8C3] rounded-2xl ${className}`}
      style={style}
      aria-hidden="true"
      {...props}
    />
  );
}
