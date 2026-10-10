import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, rightIcon, className = '', id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full flex flex-col gap-1.5 font-sans">
        {label && (
          <label htmlFor={inputId} className="text-sm font-bold text-ink select-none">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="absolute left-3.5 text-ink-muted inline-flex items-center pointer-events-none">
              {leftIcon}
            </span>
          )}
          <input
            id={inputId}
            ref={ref}
            className={`w-full text-base bg-white text-ink placeholder:text-ink-faint border-2 rounded-2xl px-4 py-2.5 transition-colors focus:outline-none focus:ring-3 focus:ring-accent ${
              leftIcon ? 'pl-10' : ''
            } ${rightIcon ? 'pr-10' : ''} ${
              error ? 'border-[#D9381E] bg-[#FFF8F7]' : 'border-ink'
            } ${className}`}
            {...props}
          />
          {rightIcon && (
            <span className="absolute right-3.5 text-ink-muted inline-flex items-center">
              {rightIcon}
            </span>
          )}
        </div>
        {error && <span className="text-xs font-bold text-[#D9381E] mt-0.5">{error}</span>}
        {hint && !error && <span className="text-xs text-ink-muted mt-0.5">{hint}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';
