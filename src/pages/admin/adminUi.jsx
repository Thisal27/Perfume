// Small building blocks shared by the admin pages.
import { formatLKR } from '../../utils/format';

export const panel = 'rounded-2xl border border-line bg-charcoal';

export const STATUS = {
  pending: { label: 'Pending', cls: 'border-gold/50 text-gold' },
  confirmed: { label: 'Confirmed', cls: 'border-sky-400/40 text-sky-300' },
  shipped: { label: 'Shipped', cls: 'border-violet-400/40 text-violet-300' },
  delivered: { label: 'Delivered', cls: 'border-emerald-400/40 text-emerald-300' },
  cancelled: { label: 'Cancelled', cls: 'border-red-400/40 text-red-300' },
};
export const STATUS_KEYS = Object.keys(STATUS);

export function StatusBadge({ status }) {
  const s = STATUS[status] ?? { label: status, cls: 'border-line text-mist' };
  return <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] tracking-wide ${s.cls}`}>{s.label}</span>;
}

export function Loading({ text = 'Loading…' }) {
  return <p className="py-10 text-center text-sm text-mist">{text}</p>;
}

export function ErrorNote({ children }) {
  return <p className="rounded-xl border border-red-400/40 bg-red-400/5 px-4 py-3 text-sm text-red-300">{children}</p>;
}

export const formatDate = (d) =>
  new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const priceRange = (sizes) => {
  const prices = sizes.map((s) => s.price);
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  return lo === hi ? formatLKR(lo) : `${formatLKR(lo)} – ${formatLKR(hi)}`;
};

/** WhatsApp link for a Sri Lankan number like 077 123 4567. */
export function customerWhatsApp(phone = '', text = '') {
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0094')) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = `94${digits.slice(1)}`;
  return digits ? `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}` : '';
}
