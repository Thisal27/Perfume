import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyOrders } from '../../services/orderService';
import { formatLKR } from '../../utils/format';

const STATUS_LABELS = {
  pending: 'Awaiting confirmation',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const itemsLabel = (n) => `${n} ${n === 1 ? 'item' : 'items'}`;

export default function OrderHistory() {
  const [state, setState] = useState({ loading: true, orders: [], error: '' });

  useEffect(() => {
    let alive = true;
    getMyOrders()
      .then((orders) => alive && setState({ loading: false, orders, error: '' }))
      .catch((err) => alive && setState({ loading: false, orders: [], error: err.message }));
    return () => {
      alive = false;
    };
  }, []);

  if (state.loading) return <p className="mt-4 text-sm text-mist">Loading your orders…</p>;
  if (state.error) return <p className="mt-4 text-sm text-red-300">{state.error}</p>;
  if (!state.orders.length) {
    return (
      <>
        <p className="mt-4 text-sm leading-relaxed text-mist">
          No orders yet. When you order from your bag, it will appear here with its reference number.
        </p>
        <Link to="/shop" className="mt-6 inline-block text-[11px] tracking-[0.25em] text-gold uppercase hover:text-gold-light">
          Start shopping →
        </Link>
      </>
    );
  }

  return (
    <ul className="mt-6 divide-y divide-line border-t border-line">
      {state.orders.map((o) => (
        <li key={o.orderNumber} className="py-4">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-medium text-ivory">{o.orderNumber}</span>
            <span className="text-sm whitespace-nowrap text-ivory">{formatLKR(o.subtotal)}</span>
          </div>
          <p className="mt-1 text-xs text-mist">
            {new Date(o.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} ·{' '}
            {itemsLabel(o.items.reduce((n, i) => n + i.quantity, 0))} ·{' '}
            <span className="text-gold">{STATUS_LABELS[o.status] ?? o.status}</span>
          </p>
          <p className="mt-1 truncate text-xs text-mist/80">{o.items.map((i) => `${i.name} ${i.ml}ml`).join(', ')}</p>
        </li>
      ))}
    </ul>
  );
}
