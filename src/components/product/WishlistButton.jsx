import { HeartIcon } from '../ui/Icons';
import { useWishlist } from '../../context/WishlistContext';

export default function WishlistButton({ product, className = '' }) {
  const { has, toggle } = useWishlist();
  const saved = has(product.id);
  return (
    <button
      type="button"
      onClick={() => toggle(product.id)}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
      title={saved ? 'Saved to wishlist' : 'Save to wishlist'}
      className={`flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-sm transition-all duration-300 ${
        saved ? 'border-gold bg-gold/15 text-gold' : 'border-ivory/20 bg-ink/60 text-ivory/80 hover:border-gold hover:text-gold'
      } ${className}`}
    >
      <HeartIcon filled={saved} className="h-[18px] w-[18px]" />
    </button>
  );
}
