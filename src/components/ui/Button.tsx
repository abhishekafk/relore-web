import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      className = '',
      disabled,
      ...props
    },
    ref
  ) => {
    const baseClasses =
      'inline-flex items-center justify-center font-sans font-bold select-none cursor-pointer border-2 border-ink transition-transform duration-100 ease-out focus-ring active-press disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none disabled:transform-none';

    const variantClasses = {
      primary: 'bg-ink text-canvas hover:bg-[#3d3834] sticker-shadow',
      secondary: 'bg-primary-yellow text-ink hover:bg-[#fed255] sticker-shadow',
      ghost: 'bg-transparent text-ink hover:bg-[#EFE8D8] border-ink',
      danger: 'bg-white text-[#D9381E] border-[#D9381E] hover:bg-[#FFF0ED] sticker-shadow',
    };

    const sizeClasses = {
      sm: 'text-xs px-3 py-1.5 rounded-full min-h-[36px]',
      md: 'text-sm px-5 py-2.5 rounded-full min-h-[44px]',
      lg: 'text-base px-6 py-3.5 rounded-full min-h-[48px]',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            <span>Loading...</span>
          </>
        ) : (
          <>
            {leftIcon && <span className="mr-2 inline-flex items-center">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="ml-2 inline-flex items-center">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
