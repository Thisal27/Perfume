import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { WhatsAppIcon } from '../../components/ui/Icons';
import { getOrders, setOrderStatus } from '../../services/adminService';
import { formatLKR } from '../../utils/format';
import { ErrorNote, Loading, STATUS, STATUS_KEYS, StatusBadge, customerWhatsApp, formatDate, panel } from './adminUi';

function OrderCard({ order, onStatus }) {
  const [busy, setBusy] = useState(false);
  const c = order.customer ?? {};
  const wa = customerWhatsApp(c.phone, `Hello ${c.name || ''}! About your Aurum Decants order ${order.orderNumber}: `);

  const change = async (e) => {
    setBusy(true);
    await onStatus(order.orderNumber, e.target.value);
    setBusy(false);
  };

  return (
    <li className={`${panel} p-5 sm:p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-medium text-ivory">{order.orderNumber}</p>
          <p className="text-xs text-mist">{formatDate(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={order.status} />
          <select
            value={order.status}
            onChange={change}
            disabled={busy}
            aria-label={`Status of ${order.orderNumber}`}
            className="rounded-xl border border-line bg-ink/40 px-3 py-2 text-sm text-ivory focus:border-gold focus:outline-none disabled:opacity-50"
          >
            {STATUS_KEYS.map((s) => (
              <option key={s} value={s}>
                {STATUS[s].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5 grid gap-6 md:grid-cols-[1fr_1.4fr]">
        <div className="text-sm">
          <p className="text-[11px] tracking-[0.25em] text-mist uppercase">Customer</p>
          <p className="mt-2 text-ivory">{c.name || 'Guest (details in WhatsApp)'}</p>
          {c.phone && <p className="text-mist">{c.phone}</p>}
          {c.email && <p className="text-mist">{c.email}</p>}
          {(c.address || c.city) && <p className="text-mist">{[c.address, c.city].filter(Boolean).join(', ')}</p>}
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 text-xs text-gold hover:text-gold-light">
              <WhatsAppIcon className="h-4 w-4" /> Message customer
            </a>
          )}
        </div>
        <div>
          <p className="text-[11px] tracking-[0.25em] text-mist uppercase">Items</p>
          <ul className="mt-2 space-y-1 text-sm">
            {order.items.map((i) => (
              <li key={`${i.productId}-${i.ml}`} className="flex justify-between gap-4">
                <span className="text-ivory/85">
                  {i.brand} {i.name} · {i.ml}ml × {i.quantity}
                </span>
                <span className="shrink-0 text-mist">{formatLKR(i.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex justify-between border-t border-line pt-3 text-sm">
            <span className="text-mist">Total</span>
            <span className="text-gold">{formatLKR(order.subtotal)}</span>
          </p>
        </div>
      </div>
    </li>
  );
}

export default function AdminOrders() {
  const [params, setParams] = useSearchParams();
  const status = STATUS_KEYS.includes(params.get('status')) ? params.get('status') : '';
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setOrders(null);
    getOrders(status).then(setOrders, (e) => setError(e.message));
  }, [status]);

  const onStatus = async (orderNumber, next) => {
    try {
      const updated = await setOrderStatus(orderNumber, next);
      setOrders((list) =>
        list
          .map((o) => (o.orderNumber === orderNumber ? updated : o))
          .filter((o) => !status || o.status === status),
      );
    } catch (e) {
      setError(e.message);
    }
  };

  const filters = [['', 'All'], ...STATUS_KEYS.map((s) => [s, STATUS[s].label])];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {filters.map(([key, label]) => (
          <button
            key={key || 'all'}
            type="button"
            onClick={() => setParams(key ? { status: key } : {})}
            className={`rounded-full border px-4 py-1.5 text-xs transition-colors ${
              status === key ? 'border-gold bg-gold/10 text-gold' : 'border-line text-mist hover:text-ivory'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {error && <ErrorNote>{error}</ErrorNote>}
      {!orders && !error && <Loading />}
      {orders && !orders.length && <p className="py-10 text-center text-sm text-mist">No orders{status ? ` with status “${STATUS[status].label}”` : ''} yet.</p>}
      {orders && orders.length > 0 && (
        <ul className="space-y-4">
          {orders.map((o) => (
            <OrderCard key={o.orderNumber} order={o} onStatus={onStatus} />
          ))}
        </ul>
      )}
    </div>
  );
}
