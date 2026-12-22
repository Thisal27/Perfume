import { useEffect, useMemo, useState } from 'react';
import { getCustomers } from '../../services/adminService';
import { formatLKR } from '../../utils/format';
import { ErrorNote, Loading, customerWhatsApp, panel } from './adminUi';

export default function AdminCustomers() {
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    getCustomers().then(setUsers, (e) => setError(e.message));
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (users ?? []).filter((u) => !q || `${u.name} ${u.email} ${u.phone} ${u.city}`.toLowerCase().includes(q));
  }, [users, query]);

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!users) return <Loading />;

  return (
    <div className="space-y-6">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by name, email, phone or city…"
        aria-label="Search customers"
        className="w-full rounded-xl border border-line bg-ink/40 px-4 py-3 text-sm text-ivory placeholder:text-mist/60 focus:border-gold focus:outline-none sm:w-96"
      />
      <p className="text-sm text-mist">{shown.length} accounts</p>
      <div className={`${panel} overflow-x-auto`}>
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line text-[11px] tracking-[0.2em] text-mist uppercase">
            <tr>
              <th className="px-5 py-4 font-normal">Name</th>
              <th className="px-5 py-4 font-normal">Contact</th>
              <th className="px-5 py-4 font-normal">City</th>
              <th className="px-5 py-4 text-right font-normal">Orders</th>
              <th className="px-5 py-4 text-right font-normal">Total</th>
              <th className="px-5 py-4 font-normal">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {shown.map((u) => {
              const wa = customerWhatsApp(u.phone);
              return (
                <tr key={u.id}>
                  <td className="px-5 py-4 text-ivory">
                    {u.name}
                    {u.role === 'admin' && <span className="ml-2 rounded-full border border-gold/40 px-2 py-0.5 text-[10px] text-gold">Admin</span>}
                  </td>
                  <td className="px-5 py-4 text-mist">
                    <a href={`mailto:${u.email}`} className="block hover:text-gold">{u.email}</a>
                    {wa ? (
                      <a href={wa} target="_blank" rel="noopener noreferrer" className="hover:text-gold">{u.phone}</a>
                    ) : (
                      u.phone
                    )}
                  </td>
                  <td className="px-5 py-4 text-mist">{u.city || '—'}</td>
                  <td className="px-5 py-4 text-right text-ivory">{u.orders}</td>
                  <td className="px-5 py-4 text-right text-ivory">{formatLKR(u.spent)}</td>
                  <td className="px-5 py-4 text-mist">{new Date(u.createdAt).toLocaleDateString('en-GB')}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
