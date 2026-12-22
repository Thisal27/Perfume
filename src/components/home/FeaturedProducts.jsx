import SectionHeading from '../ui/SectionHeading';
import ProductGrid from '../product/ProductGrid';
import Button from '../ui/Button';
import Reveal from '../ui/Reveal';
import { getFeaturedProducts } from '../../data/products';

export default function FeaturedProducts() {
  const featured = getFeaturedProducts();

  return (
    <section className="bg-ink py-20 sm:py-28 lg:py-36">
      <div className="container-luxe">
        <Reveal>
          <SectionHeading
            eyebrow="Curated selection"
            title="Featured Fragrances"
            subtitle="The scents our customers return to again and again — available as 5ml and 10ml decants or a full 100ml bottle."
          />
        </Reveal>
        <div className="mt-16">
          <ProductGrid products={featured} columns="lg:grid-cols-4" />
        </div>
        <Reveal className="mt-16 flex justify-center">
          <Button to="/shop" variant="outline">
            View all perfumes
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
