import { MinusIcon, PlusIcon } from '../ui/Icons';

export default function QuantityControl({ value, onChange, min = 1, max = 20, size = 'md' }) {
  const h = size === 'sm' ? 'h-10' : 'h-12';
  const btn = `flex ${h} w-10 items-center justify-center text-ivory/70 transition-colors hover:text-gold disabled:opacity-30 disabled:hover:text-ivory/70`;

  return (
    <div className={`inline-flex items-center rounded-xl border border-line ${h}`}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity">
        <MinusIcon className="h-4 w-4" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          const n = parseInt(e.target.value, 10);
          if (!Number.isNaN(n)) onChange(Math.max(min, Math.min(max, n)));
        }}
        className="w-10 [appearance:textfield] bg-transparent text-center text-sm text-ivory outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        aria-label="Quantity"
      />
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <PlusIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
