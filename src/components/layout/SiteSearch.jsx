import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ProductImage from '../product/ProductImage';
import { ArrowRightIcon, CloseIcon, SearchIcon } from '../ui/Icons';
import { getStartingPrice } from '../../data/products';
import { searchProducts } from '../../utils/search';
import { formatLKR } from '../../utils/format';

const MAX_SUGGESTIONS = 5;

/**
 * Search box with live product suggestions.
 * Enter opens the highlighted product, or the shop filtered by the query.
 */
export default function SiteSearch({ className = '', autoFocus = false, onNavigate, size = 'pill' }) {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const listId = useId();
  const wrapRef = useRef(null);
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const results = useMemo(() => searchProducts(query), [query]);
  const suggestions = results.slice(0, MAX_SUGGESTIONS);
  const showPanel = open && query.trim() !== '';

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  // Reset after navigating somewhere else.
  useEffect(() => {
    setOpen(false);
    setActive(-1);
  }, [pathname, search]);

  // Close when clicking outside.
  useEffect(() => {
    const onDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);

  const finish = (to) => {
    setOpen(false);
    setQuery('');
    inputRef.current?.blur();
    onNavigate?.();
    navigate(to);
  };

  const submit = (e) => {
    e.preventDefault();
    if (active >= 0 && suggestions[active]) return finish(`/product/${suggestions[active].id}`);
    const q = query.trim();
    finish(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' && suggestions.length) {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp' && suggestions.length) {
      e.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    }
  };

  const pill = size === 'pill';

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <form role="search" onSubmit={submit}>
        <SearchIcon
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-ivory/60 ${pill ? 'left-4 h-[18px] w-[18px]' : 'left-0 h-5 w-5'}`}
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search fragrances…"
          aria-label="Search fragrances"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          className={`w-full bg-transparent text-ivory placeholder:text-ivory/45 focus:outline-none [&::-webkit-search-cancel-button]:hidden ${
            pill
              ? 'rounded-full border border-ivory/15 bg-ivory/[0.03] py-2.5 pr-9 pl-11 text-sm transition-colors focus:border-gold/70'
              : 'border-b border-line py-4 pr-9 pl-9 text-lg focus:border-gold'
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className={`absolute top-1/2 -translate-y-1/2 p-1 text-mist hover:text-gold ${pill ? 'right-3' : 'right-0'}`}
            aria-label="Clear search"
          >
            <CloseIcon className="h-3.5 w-3.5" />
          </button>
        )}
      </form>

      {showPanel && (
        <div
          className={`absolute z-50 mt-3 overflow-hidden rounded-xl border border-line bg-charcoal shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] ${
            pill ? 'right-0 w-[min(380px,90vw)]' : 'inset-x-0'
          }`}
        >
          {suggestions.length ? (
            <>
              <ul id={listId} role="listbox" aria-label="Suggestions">
                {suggestions.map((p, i) => (
                  <li key={p.id} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                    <Link
                      to={`/product/${p.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        finish(`/product/${p.id}`);
                      }}
                      onMouseEnter={() => setActive(i)}
                      className={`flex items-center gap-4 px-4 py-3 transition-colors ${i === active ? 'bg-ivory/[0.05]' : ''}`}
                    >
                      <ProductImage src={p.image} alt="" className="h-14 w-11 shrink-0 rounded-md border border-line" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[10px] tracking-[0.25em] text-gold uppercase">{p.brand}</span>
                        <span className="block truncate font-serif text-lg leading-tight text-ivory">{p.name}</span>
                      </span>
                      <span className="shrink-0 text-xs text-mist">From {formatLKR(getStartingPrice(p))}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => finish(`/shop?q=${encodeURIComponent(query.trim())}`)}
                className="flex w-full items-center justify-between border-t border-line px-4 py-3 text-[11px] tracking-[0.25em] text-gold uppercase hover:bg-ivory/[0.04]"
              >
                View all {results.length} {results.length === 1 ? 'result' : 'results'}
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <p className="px-4 py-5 text-sm text-mist">
              No fragrances match “{query.trim()}”. Try a brand or a note such as vanilla or oud.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
