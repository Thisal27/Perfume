import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader';
import ProductGrid from '../components/product/ProductGrid';
import SearchBar from '../components/shop/SearchBar';
import FilterPanel from '../components/shop/FilterPanel';
import Button from '../components/ui/Button';
import { CloseIcon, FilterIcon } from '../components/ui/Icons';
import { BRANDS, CATEGORIES, GENDERS, getStartingPrice, products } from '../data/products';
import { matchesQuery } from '../utils/search';
import usePageTitle from '../utils/usePageTitle';

const SORTS = {
  featured: { label: 'Featured', fn: (a, b) => Number(b.featured) - Number(a.featured) },
  'price-asc': { label: 'Price: low to high', fn: (a, b) => getStartingPrice(a) - getStartingPrice(b) },
  'price-desc': { label: 'Price: high to low', fn: (a, b) => getStartingPrice(b) - getStartingPrice(a) },
  name: { label: 'Name: A – Z', fn: (a, b) => a.name.localeCompare(b.name) },
};

const GENDER_TITLES = { Men: 'Perfumes for Men', Women: 'Perfumes for Women', Unisex: 'Unisex Perfumes' };

function countBy(list, key) {
  return list.reduce((acc, p) => ({ ...acc, [p[key]]: (acc[p[key]] ?? 0) + 1 }), {});
}

export default function Shop() {

  // Filters live in the URL so they can be linked to and survive refresh,
  // e.g. /shop?category=Fresh+%26+Aquatic&brand=Rasasi
  const [params, setParams] = useSearchParams();
  const urlQuery = params.get('q') ?? '';
  // The search box keeps its own state (so typing is never interrupted) and
  // is mirrored into the URL after a short pause.
  const [query, setQueryState] = useState(urlQuery);
  const queryRef = useRef(query);
  queryRef.current = query;
  // A search started from the header changes the URL: show it in the box.
  useEffect(() => {
    if (urlQuery !== queryRef.current.trim()) setQueryState(urlQuery);
  }, [urlQuery]);
  const selectedGenders = params.getAll('gender').filter((g) => GENDERS.includes(g));
  const selectedBrands = params.getAll('brand');
  const selectedCategories = params.getAll('category');
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'featured';

  // Opened from the header's Shop menu (one gender): name the page after it.
  const genderTitle = selectedGenders.length === 1 ? GENDER_TITLES[selectedGenders[0]] : null;
  usePageTitle(genderTitle ?? 'Shop All Perfumes');

  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = filtersOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [filtersOpen]);

  const update = (mutate) => {
    const next = new URLSearchParams(params);
    mutate(next);
    setParams(next, { replace: true });
  };

  const toggle = (key, value) =>
    update((next) => {
      const values = next.getAll(key);
      next.delete(key);
      const updated = values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
      updated.forEach((v) => next.append(key, v));
    });

  useEffect(() => {
    if (query.trim() === urlQuery) return;
    const t = setTimeout(() => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (query.trim()) next.set('q', query.trim());
          else next.delete('q');
          return next;
        },
        { replace: true },
      );
    }, 300);
    return () => clearTimeout(t);
  }, [query, urlQuery, setParams]);

  const setSort = (s) => update((next) => (s === 'featured' ? next.delete('sort') : next.set('sort', s)));
  const clearFilters = () => {
    setQueryState('');
    update((next) => ['gender', 'brand', 'category', 'q'].forEach((k) => next.delete(k)));
  };

  const searched = useMemo(() => products.filter((p) => matchesQuery(p, query.trim())), [query]);

  const results = useMemo(
    () =>
      searched
        .filter((p) => !selectedGenders.length || selectedGenders.includes(p.gender))
        .filter((p) => !selectedBrands.length || selectedBrands.includes(p.brand))
        .filter((p) => !selectedCategories.length || selectedCategories.includes(p.category))
        .sort(SORTS[sort].fn),
    // selectedGenders / selectedBrands / selectedCategories / sort are all derived from params.
    [searched, params],
  );

  const hasFilters = selectedGenders.length > 0 || selectedBrands.length > 0 || selectedCategories.length > 0 || query.trim() !== '';
  const activeChips = [
    ...selectedGenders.map((v) => ({ key: 'gender', value: v })),
    ...selectedCategories.map((v) => ({ key: 'category', value: v })),
    ...selectedBrands.map((v) => ({ key: 'brand', value: v })),
  ];

  const filterPanel = (
    <FilterPanel
      genders={GENDERS}
      selectedGenders={selectedGenders}
      onToggleGender={(g) => toggle('gender', g)}
      onAllGenders={() => update((next) => next.delete('gender'))}
      allCount={searched.length}
      genderCounts={countBy(searched, 'gender')}
      brands={BRANDS}
      categories={CATEGORIES}
      selectedBrands={selectedBrands}
      selectedCategories={selectedCategories}
      onToggleBrand={(b) => toggle('brand', b)}
      onToggleCategory={(c) => toggle('category', c)}
      brandCounts={countBy(searched, 'brand')}
      categoryCounts={countBy(searched, 'category')}
      onClear={clearFilters}
      hasFilters={hasFilters}
    />
  );

  return (
    <>
      <PageHeader
        eyebrow="The collection"
        title={genderTitle ?? 'Shop Perfumes'}
        subtitle="Authentic decants of the world's most loved fragrances. Choose a 5ml or 10ml decant, or the full 100ml bottle."
      />

      {/* Full width so search + filters sit at the left edge, lined up with the header logo (owner's choice). */}
      <section className="w-full px-4 py-16 min-[360px]:px-5 sm:px-6 sm:py-20 xl:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="md:max-w-md md:flex-1">
            <SearchBar value={query} onChange={setQueryState} />
          </div>
          <div className="flex items-center justify-between gap-6">
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="inline-flex items-center gap-2 text-[11px] tracking-[0.25em] text-ivory uppercase hover:text-gold lg:hidden"
            >
              <FilterIcon className="h-4 w-4" /> Filters
              {activeChips.length > 0 && <span className="text-gold">({activeChips.length})</span>}
            </button>
            <label className="flex items-center gap-3 text-[11px] tracking-[0.25em] text-mist uppercase">
              Sort
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="cursor-pointer border-b border-line bg-transparent py-2 pr-2 text-sm tracking-normal text-ivory normal-case focus:border-gold focus:outline-none"
              >
                {Object.entries(SORTS).map(([key, s]) => (
                  <option key={key} value={key} className="bg-charcoal">
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-[220px_1fr] lg:gap-16">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-28">{filterPanel}</div>
          </aside>

          <div>
            <div className="mb-8 flex flex-wrap items-center gap-3">
              <p className="mr-2 text-sm text-mist">
                {results.length} {results.length === 1 ? 'fragrance' : 'fragrances'}
                {query.trim() && (
                  <>
                    {' '}for “<span className="text-ivory">{query.trim()}</span>”
                  </>
                )}
              </p>
              {activeChips.map((c) => (
                <button
                  key={`${c.key}-${c.value}`}
                  type="button"
                  onClick={() => toggle(c.key, c.value)}
                  className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-3 py-1.5 text-xs text-gold transition-colors hover:border-gold hover:bg-gold/10"
                >
                  {c.value} <CloseIcon className="h-3 w-3" />
                </button>
              ))}
            </div>

            {results.length > 0 ? (
              <ProductGrid products={results} columns="xl:grid-cols-3 2xl:grid-cols-4" />
            ) : (
              <div className="flex flex-col items-center rounded-2xl border border-line px-6 py-24 text-center">
                <p className="font-serif text-3xl text-ivory">No fragrances found</p>
                <p className="mt-3 max-w-sm text-sm text-mist">Try a different search or remove some filters to see more perfumes.</p>
                <Button variant="outline" className="mt-8" onClick={clearFilters}>
                  Clear filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile filter drawer */}
      <div className={`fixed inset-0 z-[70] lg:hidden ${filtersOpen ? 'visible' : 'invisible'}`} aria-hidden={!filtersOpen}>
        <div
          className={`absolute inset-0 bg-black/70 transition-opacity duration-500 ${filtersOpen ? 'opacity-100' : 'opacity-0'}`}
          onClick={() => setFiltersOpen(false)}
        />
        <div
          role="dialog"
          aria-label="Filters"
          className={`absolute inset-y-0 right-0 flex w-[85%] max-w-sm flex-col border-l border-line bg-charcoal transition-transform duration-500 ease-[var(--ease-luxe)] ${
            filtersOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-line px-6 py-5">
            <span className="eyebrow">Filters</span>
            <button type="button" onClick={() => setFiltersOpen(false)} className="text-mist hover:text-gold" aria-label="Close filters">
              <CloseIcon />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-8">{filterPanel}</div>
          <div className="border-t border-line p-6">
            <Button className="w-full" onClick={() => setFiltersOpen(false)}>
              Show {results.length} results
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
