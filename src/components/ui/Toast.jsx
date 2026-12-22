import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { CheckIcon, CloseIcon } from './Icons';

/** "Added to bag" confirmation shown after addItem(). */
export default function Toast() {
  const { notice, dismissNotice } = useCart();
  if (!notice) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4" role="status" aria-live="polite">
      <div
        key={notice.id}
        className="pointer-events-auto flex w-full max-w-md animate-toast items-center gap-4 rounded-2xl border border-gold/40 bg-charcoal/95 px-5 py-4 shadow-2xl shadow-black/60 backdrop-blur"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/60 text-gold">
          <CheckIcon className="h-4 w-4" />
        </span>
        <p className="flex-1 text-sm text-ivory">{notice.text}</p>
        <Link to="/cart" onClick={dismissNotice} className="text-[11px] tracking-[0.25em] text-gold uppercase hover:text-gold-light">
          View bag
        </Link>
        <button type="button" onClick={dismissNotice} className="text-mist hover:text-ivory" aria-label="Dismiss">
          <CloseIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
