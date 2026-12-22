import ProductCard from './ProductCard';
import Reveal from '../ui/Reveal';

export default function ProductGrid({ products, columns = 'lg:grid-cols-3' }) {
  return (
    <div className={`grid grid-cols-2 gap-3 sm:gap-6 lg:gap-8 ${columns}`}>
      {products.map((p, i) => (
        <Reveal key={p.id} delay={(i % 3) * 120} className="h-full [&>article]:h-full">
          <ProductCard product={p} />
        </Reveal>
      ))}
    </div>
  );
}
