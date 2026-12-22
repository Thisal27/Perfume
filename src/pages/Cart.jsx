import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader';
import ProductImage from '../components/product/ProductImage';
import QuantityControl from '../components/product/QuantityControl';
import Button from '../components/ui/Button';
import { ArrowLeftIcon, BagIcon, TrashIcon, WhatsAppIcon } from '../components/ui/Icons';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { siteConfig, whatsappLink } from '../data/siteConfig';
import { createOrder } from '../services/orderService';
import { sizeLabel } from '../data/products';
import { formatLKR } from '../utils/format';
import usePageTitle from '../utils/usePageTitle';

function buildOrderMessage(items, subtotal, user, orderNumber) {
  const lines = items.map(
    (i, n) => `${n + 1}. ${i.product.brand} ${i.product.name} — ${i.ml}ml × ${i.quantity} = ${formatLKR(i.lineTotal)}`,
  );
  const customer = user
    ? [
        '',
        'Customer details:',
        `Name: ${user.name}`,
        `Phone: ${user.phone}`,
        `Email: ${user.email}`,
        ...(user.address ? [`Address: ${[user.address, user.city].filter(Boolean).join(', ')}`] : []),
      ]
    : [];
  return [
    `Hello ${siteConfig.fullName}! I would like to place an order:`,
    ...(orderNumber ? [`Order reference: ${orderNumber}`] : []),
    '',
    ...lines,
    '',
    `Subtotal: ${formatLKR(subtotal)}`,
    ...customer,
  ].join('\n');
}

export default function Cart() {
  usePageTitle('Shopping Bag');
  const { items, itemCount, subtotal, updateQuantity, removeItem, clearCart, maxQuantity } = useCart();
  const { user } = useAuth();
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState(null);

  // Saves the order in the database, then opens WhatsApp with its reference.
  // If the server cannot be reached, WhatsApp still opens without one.
  const onOrder = async (e) => {
    e.preventDefault();
    if (placing) return;
    setPlacing(true);
    const win = window.open('', '_blank'); // opened now so pop-up blockers allow it
    let order = null;
    try {
      order = await createOrder(items);
      setPlaced(order);
    } catch {
      setPlaced(null);
    }
    const url = whatsappLink(buildOrderMessage(items, subtotal, user, order?.orderNumber));
    if (win) {
      win.opener = null;
      win.location.href = url;
    } else {
      window.location.href = url;
    }
    setPlacing(false);
  };

  if (items.length === 0) {
    return (
      <>
        <PageHeader eyebrow="Your selection" title="Shopping Bag" />
        <section className="container-luxe flex flex-col items-center py-28 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full border border-gold/40 text-gold">
            <BagIcon className="h-8 w-8" />
          </span>
          <h2 className="mt-8 font-serif text-4xl text-ivory">Your bag is empty</h2>
          <p className="mt-4 max-w-sm text-[15px] text-mist">Discover our collection of authentic decants and find your next signature scent.</p>
          <Button to="/shop" className="mt-10">Shop now</Button>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Your selection"
        title="Shopping Bag"
        subtitle={`${itemCount} ${itemCount === 1 ? 'item' : 'items'} in your bag`}
      />

      <section className="container-luxe py-16 sm:py-20">
        <div className="grid gap-12 xl:grid-cols-[1fr_380px] xl:gap-16">
          {/* Items */}
          <div className="min-w-0">
            <div className="hidden grid-cols-[1fr_140px_140px_40px] gap-6 border-b border-line pb-4 pl-[116px] text-[11px] tracking-[0.3em] text-mist uppercase md:grid">
              <span>Product</span>
              <span>Quantity</span>
              <span className="text-right">Total</span>
              <span />
            </div>

            <ul className="divide-y divide-line border-b border-line">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 py-6 sm:gap-5 sm:py-8">
                  <Link to={`/product/${item.product.id}`} className="shrink-0">
                    <ProductImage src={item.product.image} alt={item.product.name} className="h-24 w-20 rounded-xl border border-line sm:h-30 sm:w-24" />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 md:grid md:grid-cols-[1fr_140px_140px_40px] md:items-center md:gap-6">
                    <ItemInfo item={item} />

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 md:contents">
                    <QuantityControl
                      size="sm"
                      value={item.quantity}
                      max={maxQuantity}
                      onChange={(q) => updateQuantity(item.product.id, item.ml, q)}
                    />
                    <p className="ml-auto text-right text-base whitespace-nowrap text-ivory md:ml-0">{formatLKR(item.lineTotal)}</p>
                    <button
                      type="button"
                      onClick={() => removeItem(item.product.id, item.ml)}
                      className="-mr-2 flex h-10 w-10 items-center justify-center text-mist transition-colors hover:text-gold md:mr-0"
                      aria-label={`Remove ${item.product.name} ${item.ml}ml`}
                    >
                      <TrashIcon className="h-[18px] w-[18px]" />
                    </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <Link to="/shop" className="inline-flex items-center gap-2 text-[11px] tracking-[0.25em] text-gold uppercase hover:text-gold-light">
                <ArrowLeftIcon className="h-4 w-4" /> Continue shopping
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Remove all items from your bag?')) clearCart();
                }}
                className="text-[11px] tracking-[0.25em] text-mist uppercase hover:text-ivory"
              >
                Clear bag
              </button>
            </div>
          </div>

          {/* Summary */}
          <aside>
            <div className="rounded-2xl border border-line bg-charcoal p-6 sm:p-8 xl:sticky xl:top-28">
              <h2 className="font-serif text-3xl text-ivory">Order Summary</h2>
              <dl className="mt-8 space-y-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-mist">Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</dt>
                  <dd className="text-ivory">{formatLKR(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-mist">Delivery</dt>
                  <dd className="text-mist">Confirmed with order</dd>
                </div>
              </dl>
              <div className="my-6 h-px bg-line" />
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] tracking-[0.3em] text-ivory uppercase">Total</span>
                <span className="font-serif text-3xl text-gold">{formatLKR(subtotal)}</span>
              </div>

              <Button
                href={whatsappLink(buildOrderMessage(items, subtotal, user))}
                onClick={onOrder}
                aria-disabled={placing}
                className={`mt-8 w-full ${placing ? 'pointer-events-none opacity-70' : ''}`}
              >
                <WhatsAppIcon className="h-4 w-4" /> {placing ? 'Saving order…' : 'Order via WhatsApp'}
              </Button>
              {placed && (
                <p role="status" className="mt-4 rounded-xl border border-gold/30 bg-gold/[0.06] px-4 py-3 text-center text-sm text-ivory/85">
                  Order <span className="text-gold">{placed.orderNumber}</span> saved. Send the WhatsApp message to confirm it.
                  {user && (
                    <>
                      {' '}
                      <Link to="/account" className="text-gold underline-offset-4 hover:underline">
                        View your orders
                      </Link>
                    </>
                  )}
                </p>
              )}

              {user ? (
                <div className="mt-6 border-t border-line pt-6 text-sm">
                  <p className="text-[11px] tracking-[0.25em] text-mist uppercase">Ordering as</p>
                  <p className="mt-2 text-ivory">{user.name}</p>
                  <p className="text-mist">{user.phone}</p>
                  {user.address ? (
                    <p className="text-mist">{[user.address, user.city].filter(Boolean).join(', ')}</p>
                  ) : (
                    <Link to="/account" className="mt-2 inline-block text-xs text-gold hover:text-gold-light">
                      + Add a delivery address
                    </Link>
                  )}
                </div>
              ) : (
                <p className="mt-6 border-t border-line pt-6 text-center text-sm text-mist">
                  <Link to="/login" state={{ from: { pathname: '/cart' } }} className="text-gold hover:text-gold-light">
                    Sign in
                  </Link>{' '}
                  or{' '}
                  <Link to="/register" state={{ from: { pathname: '/cart' } }} className="text-gold hover:text-gold-light">
                    create an account
                  </Link>{' '}
                  to add your delivery details automatically.
                </p>
              )}
              <p className="mt-4 text-center text-xs leading-relaxed text-mist">
                Online payment is coming soon. Send your order on WhatsApp and we will confirm availability, delivery
                and payment details with you.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

function ItemInfo({ item }) {
  return (
    <div>
      <p className="text-[10px] tracking-[0.3em] text-gold uppercase">{item.product.brand}</p>
      <Link to={`/product/${item.product.id}`} className="mt-1 block font-serif text-2xl leading-tight text-ivory hover:text-gold-light">
        {item.product.name}
      </Link>
      <p className="mt-2 text-xs tracking-wide text-mist">
        {item.ml}ml {sizeLabel(item.ml).toLowerCase()} · {formatLKR(item.unitPrice)} each
      </p>
    </div>
  );
}
