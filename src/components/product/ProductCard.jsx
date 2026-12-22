import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProductImage from './ProductImage';
import WishlistButton from './WishlistButton';
import { ArrowRightIcon } from '../ui/Icons';
import { getStartingPrice, sizeLabel } from '../../data/products';
import { formatLKR } from '../../utils/format';

export default function ProductCard({ product }) {
  // null = nothing picked yet, so the card shows the "From" starting price.
  const [selectedMl, setSelectedMl] = useState(null);
  const selected = product.sizes.find((s) => s.ml === selectedMl);
  const url = `/product/${product.id}${selected ? `?size=${selected.ml}` : ''}`;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-charcoal transition-all duration-700 ease-[var(--ease-luxe)] hover:-translate-y-1 hover:border-gold/50 hover:shadow-[0_24px_60px_-30px_rgba(201,169,110,0.35)]">
      <Link to={url} className="block" tabIndex={-1} aria-hidden="true">
        <ProductImage
          src={product.image}
          alt={product.name}
          className="aspect-square"
          imgClassName="transition-transform duration-[1.4s] ease-[var(--ease-luxe)] group-hover:scale-[1.06]"
        />
        {!product.inStock && (
          <span className="absolute top-3 left-3 rounded-md bg-ivory px-2 py-0.5 text-[9px] sm:top-4 sm:left-4 sm:px-2.5 sm:py-1 sm:text-[10px] tracking-[0.25em] text-ink uppercase">
            Sold out
          </span>
        )}
      </Link>
      <WishlistButton product={product} className="absolute top-2 right-2 h-9 w-9 sm:top-3 sm:right-3 sm:h-10 sm:w-10" />

      <div className="flex flex-1 flex-col p-4 sm:p-6">
        <p className="truncate text-[10px] tracking-[0.2em] text-gold uppercase sm:text-[11px] sm:tracking-[0.3em]">{product.brand}</p>
        <h3 className="mt-1.5 font-serif text-lg leading-tight text-ivory sm:mt-2 sm:text-2xl">
          <Link to={url} className="transition-colors duration-300 hover:text-gold-light">
            {product.name}
          </Link>
        </h3>

        <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2" role="radiogroup" aria-label={`${product.name} size`}>
          {product.sizes.map((s) => {
            const active = s.ml === selectedMl;
            return (
              <button
                key={s.ml}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelectedMl(active ? null : s.ml)}
                className={`cursor-pointer rounded-md border px-2 py-1 text-[10px] tracking-wide sm:px-2.5 sm:text-[11px] sm:tracking-wider transition-all duration-300 ${
                  active
                    ? 'border-gold bg-gold/10 text-gold'
                    : 'border-line text-mist hover:border-gold/50 hover:text-ivory'
                }`}
              >
                {s.ml}ml
              </button>
            );
          })}
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-3 pt-4 sm:pt-6">
          <div>
            <p className="text-[10px] tracking-[0.25em] text-mist uppercase">
              {selected ? `${selected.ml}ml ${sizeLabel(selected.ml).toLowerCase()}` : 'From'}
            </p>
            <p key={selectedMl ?? 'from'} className="mt-1 animate-fade-up text-base font-normal whitespace-nowrap sm:text-lg text-ivory [animation-duration:0.4s]">
              {formatLKR(selected ? selected.price : getStartingPrice(product))}
            </p>
          </div>
          <Link
            to={url}
            className="inline-flex items-center gap-2 border-b border-gold/40 pb-1 text-[10px] tracking-[0.2em] whitespace-nowrap sm:text-[11px] sm:tracking-[0.25em] text-gold uppercase transition-all duration-500 hover:border-gold hover:gap-3"
          >
            <span><span className="hidden sm:inline">View </span>details</span> <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
