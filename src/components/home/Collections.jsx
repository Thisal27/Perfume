import { Link } from 'react-router-dom';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import { ArrowRightIcon } from '../ui/Icons';
import { collections } from '../../data/collections';
import { products } from '../../data/products';

export default function Collections() {
  return (
    <section className="border-y border-line bg-charcoal py-20 sm:py-28 lg:py-36">
      <div className="container-luxe">
        <Reveal>
          <SectionHeading
            eyebrow="Shop by mood"
            title="Popular Collections"
            subtitle="Find your next favourite by fragrance family."
          />
        </Reveal>

        <div className="mt-12 grid gap-4 sm:mt-16 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {collections.map((c, i) => {
            const count = products.filter((p) => p.category === c.category).length;
            return (
              <Reveal key={c.category} delay={i * 100}>
                <Link
                  to={`/shop?category=${encodeURIComponent(c.category)}`}
                  className="group relative block aspect-[16/10] overflow-hidden rounded-2xl border border-line sm:aspect-[3/4]"
                >
                  <img
                    src={c.image}
                    alt=""
                    loading="lazy"
                    className="absolute inset-y-0 right-0 h-full w-1/2 object-cover object-[65%_center] sm:static sm:w-full sm:object-center transition-transform duration-[1.6s] ease-[var(--ease-luxe)] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-ink from-50% via-ink/40 via-70% to-transparent sm:hidden" />
                  <div className="absolute inset-0 hidden bg-gradient-to-t from-ink from-30% via-ink/70 via-50% to-transparent sm:block" />
                  <div className="absolute inset-0 rounded-2xl border border-gold/0 transition-colors duration-700 group-hover:border-gold/60" />
                  <div className="absolute inset-x-0 bottom-0 p-5 pr-[42%] sm:p-7">
                    <p className="text-[10px] tracking-[0.3em] text-gold uppercase">
                      {count} {count === 1 ? 'fragrance' : 'fragrances'}
                    </p>
                    <h3 className="mt-2 font-serif text-2xl leading-tight sm:text-3xl text-ivory">{c.title}</h3>
                    <p className="mt-2 text-sm text-ivory/60">{c.description}</p>
                    <span className="mt-3 inline-flex sm:mt-5 items-center gap-2 text-[11px] tracking-[0.25em] text-gold uppercase opacity-80 transition-all duration-500 group-hover:gap-3 group-hover:opacity-100">
                      Explore <ArrowRightIcon className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
