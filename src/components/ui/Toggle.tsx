
interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
  id,
  className = '',
}: ToggleProps) {
  const toggleId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <label
      htmlFor={toggleId}
      className={`inline-flex items-center gap-3 select-none cursor-pointer ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      } ${className}`}
    >
      <button
        type="button"
        id={toggleId}
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border-2 border-ink transition-colors duration-150 ease-out focus-ring ${
          checked ? 'bg-primary-yellow' : 'bg-white'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-ink border border-ink transition-transform duration-150 ease-out ${
            checked ? 'translate-x-6 bg-ink' : 'translate-x-1 bg-ink-muted'
          }`}
        />
      </button>
      {label && <span className="text-sm font-bold text-ink">{label}</span>}
    </label>
  );
}
