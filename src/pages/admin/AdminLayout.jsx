import { NavLink, Outlet } from 'react-router-dom';
import usePageTitle from '../../utils/usePageTitle';

const TABS = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/customers', label: 'Customers' },
];

export default function AdminLayout() {
  usePageTitle('Admin');
  return (
    <section className="container-luxe pt-28 pb-20 sm:pt-32">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="eyebrow">Admin dashboard</p>
          <h1 className="mt-3 font-serif text-4xl text-ivory sm:text-5xl">Manage your store</h1>
        </div>
      </div>
      <nav aria-label="Admin" className="-mx-1 mt-6 flex gap-2 overflow-x-auto px-1 pb-1">
        {TABS.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `rounded-full border px-5 py-2 text-sm whitespace-nowrap transition-colors ${
                isActive ? 'border-gold bg-gold/10 text-gold' : 'border-line text-ivory/75 hover:border-gold/50 hover:text-ivory'
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-10">
        <Outlet />
      </div>
    </section>
  );
}
