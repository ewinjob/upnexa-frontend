import { Minus, Plus } from 'lucide-react';

export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  disabled = false,
  label = 'Quantity',
}) {
  return (
    <div
      className="inline-flex items-center rounded-full border border-ink/10 bg-white p-1"
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
        className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-paper disabled:opacity-30"
      >
        <Minus className="h-3.5 w-3.5" strokeWidth={3} />
      </button>
      <span className="min-w-8 text-center text-sm font-extrabold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
        className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-paper disabled:opacity-30"
      >
        <Plus className="h-3.5 w-3.5" strokeWidth={3} />
      </button>
    </div>
  );
}
