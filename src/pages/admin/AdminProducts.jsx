import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Button from '../../components/ui/Button';
import ProductImage from '../../components/product/ProductImage';
import { PlusIcon, SearchIcon, TrashIcon } from '../../components/ui/Icons';
import { deleteProduct, getAdminProducts } from '../../services/adminService';
import { ErrorNote, Loading, panel, priceRange } from './adminUi';

const tag = 'rounded-full border px-2.5 py-0.5 text-[11px]';

export default function AdminProducts() {
  const location = useLocation();
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState(location.state?.notice ?? '');

  useEffect(() => {
    getAdminProducts().then(setProducts, (e) => setError(e.message));
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (products ?? []).filter((p) => !q || `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q));
  }, [products, query]);

  const onDelete = async (p) => {
    if (!window.confirm(`Delete ${p.brand} ${p.name}? This cannot be undone.`)) return;
    try {
      await deleteProduct(p.id);
      setProducts((list) => list.filter((x) => x.id !== p.id));
      setNotice(`${p.name} was deleted.`);
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:w-80">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-mist" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
            aria-label="Search products"
            className="w-full rounded-xl border border-line bg-ink/40 py-3 pr-4 pl-11 text-sm text-ivory placeholder:text-mist/60 focus:border-gold focus:outline-none"
          />
        </div>
        <Button to="/admin/products/new">
          <PlusIcon className="h-4 w-4" /> Add perfume
        </Button>
      </div>

      {notice && (
        <p role="status" className="rounded-xl border border-gold/30 bg-gold/[0.06] px-4 py-3 text-sm text-ivory/85">
          {notice}
        </p>
      )}
      {error && <ErrorNote>{error}</ErrorNote>}
      {!products && !error && <Loading />}

      {products && (
        <>
          <p className="text-sm text-mist">
            {shown.length} of {products.length} products
          </p>
          <ul className="space-y-3">
            {shown.map((p) => (
              <li key={p.id} className={`${panel} flex flex-col gap-4 p-4 sm:flex-row sm:items-center`}>
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <ProductImage src={p.image} alt="" className="h-20 w-20 shrink-0 rounded-xl border border-line" />
                  <div className="min-w-0">
                    <p className="text-[10px] tracking-[0.25em] text-gold uppercase">{p.brand}</p>
                    <p className="truncate font-serif text-xl text-ivory">{p.name}</p>
                    <p className="mt-1 text-xs text-mist">
                      {p.sizes.map((s) => `${s.ml}ml`).join(' · ')} · {priceRange(p.sizes)}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className={`${tag} ${p.inStock ? 'border-emerald-400/40 text-emerald-300' : 'border-red-400/40 text-red-300'}`}>
                        {p.inStock ? 'In stock' : 'Sold out'}
                      </span>
                      {p.featured && <span className={`${tag} border-gold/40 text-gold`}>Featured</span>}
                      {p.bestSeller && <span className={`${tag} border-gold/40 text-gold`}>Best seller</span>}
                      <span className={`${tag} border-line text-mist`}>{p.type}</span>
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Link to={`/product/${p.id}`} className="rounded-xl border border-line px-4 py-2 text-xs text-mist hover:border-gold/50 hover:text-ivory">
                    View
                  </Link>
                  <Link to={`/admin/products/${p.id}`} className="rounded-xl border border-gold/50 px-4 py-2 text-xs text-gold hover:bg-gold hover:text-ink">
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => onDelete(p)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-line text-mist hover:border-red-400/60 hover:text-red-300"
                    aria-label={`Delete ${p.name}`}
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
