
interface WordmarkProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'hero';
}

export function Wordmark({ className = '', size = 'md' }: WordmarkProps) {
  const sizeClasses = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl',
    hero: 'text-4xl sm:text-5xl',
  };

  const sparkleSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
    hero: 'text-3xl sm:text-4xl',
  };

  return (
    <div className={`inline-flex items-center gap-1.5 font-fraunces font-bold tracking-tight text-ink select-none ${className}`}>
      <span className={sizeClasses[size]}>relore</span>
      <span className={`text-accent font-sans leading-none ${sparkleSizes[size]}`} aria-hidden="true">
        ✦
      </span>
    </div>
  );
}
