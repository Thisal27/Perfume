import PageHeader from '../components/layout/PageHeader';
import ProductGrid from '../components/product/ProductGrid';
import Button from '../components/ui/Button';
import { HeartIcon } from '../components/ui/Icons';
import { useWishlist } from '../context/WishlistContext';
import usePageTitle from '../utils/usePageTitle';

export default function Wishlist() {
  usePageTitle('Wishlist');
  const { items } = useWishlist();
  return (
    <>
      <PageHeader eyebrow="Saved for later" title="Your Wishlist" subtitle="Tap the heart on any fragrance to keep it here." />
      <section className="container-luxe py-16 sm:py-20">
        {items.length ? (
          <ProductGrid products={items} />
        ) : (
          <div className="flex flex-col items-center py-10 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 text-gold">
              <HeartIcon className="h-7 w-7" />
            </span>
            <p className="mt-6 font-serif text-3xl text-ivory">Nothing saved yet</p>
            <p className="mt-3 max-w-sm text-[15px] text-mist">Browse the collection and save the scents you want to try next.</p>
            <Button to="/shop" className="mt-10">
              Explore fragrances
            </Button>
          </div>
        )}
      </section>
    </>
  );
}
