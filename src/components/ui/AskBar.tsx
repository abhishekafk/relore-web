import React, { useState } from 'react';
import { Search, X } from 'lucide-react';

interface AskBarProps {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  onSearch?: (query: string) => void;
  onAsk?: (question: string) => void;
  onChange?: (val: string) => void;
  onClear?: () => void;
  className?: string;
}

export function AskBar({
  value,
  defaultValue = '',
  placeholder = 'Search your saves...',
  onSearch,
  onAsk,
  onChange,
  onClear,
  className = '',
}: AskBarProps) {
  const [prevDefault, setPrevDefault] = useState(defaultValue);
  const [internalValue, setInternalValue] = useState(defaultValue);

  if (defaultValue !== prevDefault) {
    setPrevDefault(defaultValue);
    setInternalValue(defaultValue);
  }

  const currentVal = value !== undefined ? value : internalValue;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    if (value === undefined) setInternalValue(next);
    onChange?.(next);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (currentVal.trim()) {
        onSearch?.(currentVal.trim());
      }
    }
  };

  const handleClear = () => {
    if (value === undefined) setInternalValue('');
    onChange?.('');
    onClear?.();
  };

  const handleAskClick = () => {
    onAsk?.(currentVal.trim());
  };

  return (
    <div
      className={`relative flex items-center w-full bg-white border-2 border-ink rounded-2xl sticker-shadow transition-all duration-100 ease-out focus-within:ring-3 focus-within:ring-accent ${className}`}
    >
      <div className="pl-4 text-ink-muted pointer-events-none flex items-center">
        <Search className="w-5 h-5 text-ink" />
      </div>

      <input
        type="text"
        value={currentVal}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="w-full bg-transparent text-base text-ink placeholder:text-ink-faint px-3 py-3 focus:outline-none font-sans"
      />

      {currentVal && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear input"
          className="p-1.5 text-ink-muted hover:text-ink rounded-full hover:bg-black/5 mr-1 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {/* Visible "✦ Ask" pill on desktop only to avoid mobile bottom bar duplication */}
      <div className="pr-2 hidden lg:block">
        <button
          type="button"
          onClick={handleAskClick}
          className="inline-flex items-center gap-1.5 bg-primary-yellow text-ink font-sans font-bold text-xs sm:text-sm px-3.5 py-1.5 rounded-full border-2 border-ink hover:bg-[#fed255] transition-colors focus-ring active-press cursor-pointer sticker-shadow"
        >
          <span className="text-accent">✦</span>
          <span>Ask</span>
        </button>
      </div>
    </div>
  );
}
