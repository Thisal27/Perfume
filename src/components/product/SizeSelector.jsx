import { formatLKR } from '../../utils/format';

/** Choose a bottle size; each option shows its own price. */
export default function SizeSelector({ sizes, value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Bottle size" className="grid grid-cols-[repeat(auto-fit,minmax(5.5rem,1fr))] gap-3">
      {sizes.map((s) => {
        const active = s.ml === value;
        return (
          <button
            key={s.ml}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(s.ml)}
            className={`flex flex-col items-center gap-1.5 rounded-xl border px-3 py-4 transition-all duration-500 ${
              active
                ? 'border-gold bg-gold/10 text-gold'
                : 'border-line text-ivory/80 hover:border-gold/50 hover:text-ivory'
            }`}
          >
            <span className="font-serif text-2xl leading-none">{s.ml}ml</span>
            <span className={`text-xs tracking-wide ${active ? 'text-gold-light' : 'text-mist'}`}>{formatLKR(s.price)}</span>
          </button>
        );
      })}
    </div>
  );
}
