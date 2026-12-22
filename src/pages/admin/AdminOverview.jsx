import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button';
import { PlusIcon } from '../../components/ui/Icons';
import { getStats } from '../../services/adminService';
import { formatLKR } from '../../utils/format';
import { ErrorNote, Loading, StatusBadge, formatDate, panel } from './adminUi';

function Stat({ label, value, hint, to }) {
  const body = (
    <>
      <p className="text-[11px] tracking-[0.25em] text-mist uppercase">{label}</p>
      <p className="mt-3 font-serif text-4xl text-ivory">{value}</p>
      {hint && <p className="mt-1 text-xs text-mist">{hint}</p>}
    </>
  );
  return to ? (
    <Link to={to} className={`${panel} block p-6 transition-colors hover:border-gold/50`}>
      {body}
    </Link>
  ) : (
    <div className={`${panel} p-6`}>{body}</div>
  );
}

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getStats().then(setStats, (e) => setError(e.message));
  }, []);

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!stats) return <Loading />;
  const pending = stats.ordersByStatus.pending ?? 0;

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Stat label="Products" value={stats.products} to="/admin/products" />
        <Stat label="Orders" value={stats.orders} to="/admin/orders" />
        <Stat label="Pending" value={pending} hint="Waiting for confirmation" to="/admin/orders?status=pending" />
        <Stat label="Customers" value={stats.customers} to="/admin/customers" />
        <div className="col-span-2 lg:col-span-1">
          <Stat label="Sales" value={formatLKR(stats.revenue)} hint="Confirmed, shipped & delivered" />
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button to="/admin/products/new">
          <PlusIcon className="h-4 w-4" /> Add perfume
        </Button>
        <Button to="/admin/orders" variant="outline">
          Manage orders
        </Button>
      </div>

      <div className={`${panel} p-6 sm:p-8`}>
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-2xl text-ivory">Recent orders</h2>
          <Link to="/admin/orders" className="text-[11px] tracking-[0.25em] text-gold uppercase hover:text-gold-light">
            View all →
          </Link>
        </div>
        {stats.recentOrders.length ? (
          <ul className="mt-6 divide-y divide-line">
            {stats.recentOrders.map((o) => (
              <li key={o.orderNumber} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <p className="text-ivory">
                    {o.orderNumber} <span className="text-mist">· {o.customer?.name || 'Guest'}</span>
                  </p>
                  <p className="text-xs text-mist">{formatDate(o.createdAt)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <StatusBadge status={o.status} />
                  <span className="text-sm text-ivory">{formatLKR(o.subtotal)}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 text-sm text-mist">No orders yet.</p>
        )}
      </div>
    </div>
  );
}
