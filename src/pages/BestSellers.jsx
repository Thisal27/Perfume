import PageHeader from '../components/layout/PageHeader';
import ProductGrid from '../components/product/ProductGrid';
import Button from '../components/ui/Button';
import { getBestSellers } from '../data/products';
import usePageTitle from '../utils/usePageTitle';

export default function BestSellers() {
  usePageTitle('Best Sellers');
  const list = getBestSellers();
  return (
    <>
      <PageHeader
        eyebrow="Most loved"
        title="Best Sellers"
        subtitle="The decants our customers in Sri Lanka come back for again and again."
      />
      <section className="container-luxe py-16 sm:py-20">
        <ProductGrid products={list} />
        <div className="mt-16 flex justify-center">
          <Button to="/shop" variant="outline">
            Shop all decants
          </Button>
        </div>
      </section>
    </>
  );
}
