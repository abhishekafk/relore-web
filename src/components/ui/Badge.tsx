import type { HTMLAttributes } from 'react';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'accent' | 'pastel' | 'dark';
  pastelColor?: string;
}

export function Badge({
  children,
  variant = 'default',
  pastelColor,
  className = '',
  style,
  ...props
}: BadgeProps) {
  const baseClasses =
    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold font-sans border-2 border-ink select-none';

  const variantClasses = {
    default: 'bg-canvas-card text-ink',
    accent: 'bg-[#C2410C] text-white',
    pastel: 'text-ink',
    dark: 'bg-deepgreen text-canvas',
  };

  const dynamicStyle = pastelColor ? { backgroundColor: pastelColor, ...style } : style;

  return (
    <span
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      style={dynamicStyle}
      {...props}
    >
      {children}
    </span>
  );
}
