import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface CodeChipProps {
  code: string;
  className?: string;
}

export function CodeChip({ code, className = '' }: CodeChipProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      }
    } catch {
      // ignore clipboard error in restricted headless environments
    } finally {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className={`inline-flex items-center gap-3 bg-white border-2 border-ink rounded-2xl px-5 py-3 sticker-shadow select-none ${className}`}
    >
      <span className="font-mono text-xl sm:text-2xl font-bold tracking-widest text-ink">
        {code}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? 'Code copied' : 'Copy linking code'}
        className="p-2 rounded-xl bg-canvas border-2 border-ink hover:bg-primary-yellow text-ink transition-colors focus-ring active-press cursor-pointer"
      >
        {copied ? (
          <Check className="w-5 h-5 text-deepgreen" />
        ) : (
          <Copy className="w-5 h-5 text-ink" />
        )}
      </button>
    </div>
  );
}
