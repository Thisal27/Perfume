import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import ProductImage from '../components/product/ProductImage';
import WishlistButton from '../components/product/WishlistButton';
import SizeSelector from '../components/product/SizeSelector';
import QuantityControl from '../components/product/QuantityControl';
import ProductGrid from '../components/product/ProductGrid';
import SectionHeading from '../components/ui/SectionHeading';
import Button from '../components/ui/Button';
import Reveal from '../components/ui/Reveal';
import { ArrowLeftIcon, BagIcon, DropletIcon, ShieldIcon, TruckIcon, WhatsAppIcon } from '../components/ui/Icons';
import { getProductById, getRelatedProducts, sizeLabel } from '../data/products';
import { whatsappLink } from '../data/siteConfig';
import { useCart } from '../context/CartContext';
import { formatLKR } from '../utils/format';
import usePageTitle from '../utils/usePageTitle';
import NotFound from './NotFound';

const TYPE_LABELS = {
  EDT: 'Eau de Toilette',
  EDP: 'Eau de Parfum',
  Parfum: 'Parfum',
  Extrait: 'Extrait de Parfum',
};

// Rough guide: one spray is about 0.07ml.
const approxSprays = (ml) => Math.round(ml / 0.07 / 10) * 10;

export default function ProductDetails() {
  const { id } = useParams();
  const product = getProductById(id);
  usePageTitle(product ? `${product.name} by ${product.brand}` : 'Perfume not found');

  if (!product) return <NotFound message="We couldn't find that perfume. It may have been removed or renamed." />;
  // Keyed so that size / quantity reset when moving between products.
  return <ProductView key={product.id} product={product} />;
}

function ProductView({ product }) {
  const { addItem, maxQuantity } = useCart();
  // A size picked on a product card arrives as ?size=10.
  const [searchParams] = useSearchParams();
  const requestedMl = Number(searchParams.get('size'));
  const [ml, setMl] = useState(
    product.sizes.some((s) => s.ml === requestedMl) ? requestedMl : product.sizes[0].ml,
  );
  const [quantity, setQuantity] = useState(1);

  const size = product.sizes.find((s) => s.ml === ml);
  const related = getRelatedProducts(product);

  const enquiry = `Hi! I'm interested in ${product.brand} ${product.name} (${ml}ml ${sizeLabel(ml).toLowerCase()}).`;

  return (
    <>
      <section className="container-luxe pt-32 pb-20 sm:pt-36 lg:pb-28">
        <nav aria-label="Breadcrumb" className="mb-10 flex items-center gap-3 text-xs tracking-wider text-mist">
          <Link to="/" className="hover:text-gold">Home</Link>
          <span className="text-line">/</span>
          <Link to="/shop" className="hover:text-gold">Shop</Link>
          <span className="text-line">/</span>
          <span className="text-ivory">{product.name}</span>
        </nav>

        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          {/* Image */}
          <div className="animate-fade-up">
            <div className="group relative mx-auto w-full max-w-md lg:sticky lg:top-28 lg:max-w-none">
              <ProductImage
                src={product.image}
                alt={`${product.brand} ${product.name}`}
                loading="eager"
                className="aspect-square rounded-2xl border border-line"
                imgClassName="transition-transform duration-[1.6s] ease-[var(--ease-luxe)] group-hover:scale-[1.04]"
              />
              <WishlistButton product={product} className="absolute top-4 right-4 h-11 w-11" />
            </div>
          </div>

          {/* Info */}
          <div className="animate-fade-up [animation-delay:150ms]">
            <p className="eyebrow">{product.brand}</p>
            <h1 className="mt-4 font-serif text-5xl leading-none text-ivory sm:text-6xl">{product.name}</h1>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-full border border-gold/50 px-3 py-1.5 text-[11px] tracking-[0.2em] text-gold uppercase">
                {TYPE_LABELS[product.type] ?? product.type} · {product.type}
              </span>
              <span className="rounded-full border border-line px-3 py-1.5 text-[11px] tracking-[0.2em] text-mist uppercase">{product.category}</span>
              <span className="rounded-full border border-line px-3 py-1.5 text-[11px] tracking-[0.2em] text-mist uppercase">{product.gender}</span>
            </div>

            <p className="mt-8 text-[15px] leading-relaxed text-mist">{product.description}</p>

            <div className="my-10 h-px bg-line" />

            <div className="flex items-baseline justify-between">
              <h2 className="text-[11px] tracking-[0.3em] text-ivory uppercase">Select size</h2>
              <span className="text-xs text-mist">≈ {approxSprays(ml)} sprays</span>
            </div>
            <div className="mt-5">
              <SizeSelector sizes={product.sizes} value={ml} onChange={setMl} />
            </div>

            <div className="mt-10 flex items-end justify-between gap-6">
              <div>
                <p className="text-[10px] tracking-[0.3em] text-mist uppercase">Price · {ml}ml</p>
                <p className="mt-2 font-serif text-4xl text-ivory">{formatLKR(size.price * quantity)}</p>
                {quantity > 1 && <p className="mt-1 text-xs text-mist">{formatLKR(size.price)} each</p>}
              </div>
              <QuantityControl value={quantity} onChange={setQuantity} max={maxQuantity} />
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button
                className="flex-1"
                disabled={!product.inStock}
                onClick={() => {
                  addItem(product.id, ml, quantity);
                  setQuantity(1);
                }}
              >
                <BagIcon className="h-4 w-4" /> {product.inStock ? 'Add to cart' : 'Sold out'}
              </Button>
              <Button href={whatsappLink(enquiry)} variant="outline" className="sm:flex-none">
                <WhatsAppIcon className="h-4 w-4" /> Enquire
              </Button>
            </div>

            {/* Notes */}
            <div className="mt-14">
              <h2 className="text-[11px] tracking-[0.3em] text-ivory uppercase">Fragrance notes</h2>
              <dl className="mt-6 divide-y divide-line border-y border-line">
                {[
                  ['Top', product.notes.top],
                  ['Heart', product.notes.heart],
                  ['Base', product.notes.base],
                ].map(([label, notes]) => (
                  <div key={label} className="grid grid-cols-[90px_1fr] gap-4 py-4">
                    <dt className="font-serif text-lg text-gold">{label}</dt>
                    <dd className="text-sm leading-7 text-ivory/80">{notes.join(' · ')}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <ul className="mt-10 grid gap-5 text-sm text-mist sm:grid-cols-3">
              <li className="flex items-center gap-3"><ShieldIcon className="h-5 w-5 text-gold" /> 100% authentic</li>
              <li className="flex items-center gap-3"><DropletIcon className="h-5 w-5 text-gold" /> Glass atomiser</li>
              <li className="flex items-center gap-3"><TruckIcon className="h-5 w-5 text-gold" /> Islandwide delivery</li>
            </ul>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line bg-charcoal py-24">
          <div className="container-luxe">
            <Reveal>
              <SectionHeading eyebrow="You may also like" title="Related Fragrances" />
            </Reveal>
            <div className="mt-14">
              <ProductGrid products={related} />
            </div>
            <div className="mt-14 flex justify-center">
              <Button to="/shop" variant="ghost" className="border-b border-gold/40 hover:border-gold">
                <ArrowLeftIcon className="h-4 w-4" /> Back to shop
              </Button>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
