import Button from '../ui/Button';
import { ArrowRightIcon, SparkleIcon, StarIcon } from '../ui/Icons';
import { siteConfig } from '../../data/siteConfig';

function Rating() {
  const { rating, count } = siteConfig.reviews ?? {};
  if (!rating) return <span>Hand-decanted in Colombo</span>;
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className="font-medium text-ivory">{rating}</span>
      <span className="flex text-gold" aria-label={`${rating} out of 5 stars`}>
        {Array.from({ length: 5 }, (_, i) => (
          <StarIcon key={i} className="h-4 w-4" />
        ))}
      </span>
      {count && <span>({count} Reviews in Sri Lanka)</span>}
    </span>
  );
}

export default function Hero() {
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[radial-gradient(ellipse_at_25%_45%,#231c12_0%,#120f0b_45%,#0a0908_100%)] pt-[77px] xl:pt-[85px]">
      <div className="grid flex-1 lg:grid-cols-2">
        {/* Copy */}
        <div className="relative z-10 flex items-center px-5 py-16 sm:px-8 lg:py-20 xl:px-12 min-[1440px]:pl-[calc((100vw-1440px)/2+3rem)]">
          <div className="max-w-[640px]">
            <p className="inline-flex animate-fade-up items-center gap-2.5 rounded-full border border-gold/35 bg-gold/[0.06] px-4 py-2 text-[10px] font-medium tracking-[0.12em] whitespace-nowrap text-gold uppercase [animation-delay:150ms] sm:px-5 sm:text-xs sm:tracking-[0.18em]">
              <SparkleIcon /> Luxury fragrance decants · Sri Lanka
            </p>
            <h1 className="mt-8 animate-fade-up font-serif text-[3.25rem] leading-[1.02] font-normal text-ivory [animation-delay:300ms] sm:text-7xl lg:text-[4.25rem] xl:text-[5rem] min-[1440px]:text-[5.75rem]">
              Wear the scent
              <br />
              <span className="bg-gradient-to-b from-gold-light via-gold to-gold-dark bg-clip-text pr-2 text-transparent">
                <em className="italic">before</em> the bottle.
              </span>
            </h1>
            <p className="mt-7 max-w-xl animate-fade-up text-base leading-relaxed text-ivory/70 [animation-delay:450ms] sm:text-lg">
              Authentic designer and niche perfumes, in 5ml and 10ml decants or full 100ml bottles — so you can explore more,
              spend less and find your signature.
            </p>
            <div className="mt-10 flex animate-fade-up flex-wrap items-center gap-3 [animation-delay:600ms] sm:gap-6">
              <Button
                to="/shop"
                className="rounded-full bg-gradient-to-b from-gold-light to-gold px-7 py-4 sm:px-9 text-[13px] font-medium tracking-[0.14em] shadow-[0_10px_40px_-10px_rgba(201,169,110,0.6)] hover:from-gold-light hover:to-gold-light"
              >
                Shop now <ArrowRightIcon className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
              </Button>
              <Button
                to="/about"
                variant="outline"
                className="rounded-full border-gold/45 px-7 py-4 sm:px-9 text-[13px] font-medium tracking-[0.14em] text-gold-light"
              >
                Our story
              </Button>
            </div>
            <div className="mt-10 flex animate-fade-up flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ivory/65 [animation-delay:750ms]">
              <Rating />
              <span className="hidden h-4 w-px bg-ivory/20 sm:block" />
              <span>Curated Niche &amp; Designer Fragrances</span>
            </div>
          </div>
        </div>

        {/* Photograph */}
        <div className="hero-photo relative min-h-[340px] overflow-hidden sm:min-h-[460px] lg:min-h-0">
          <img
            src="/images/hero-decants.jpg"
            alt="Aurum Decants atomisers beside full perfume bottles on dark stone"
            className="absolute inset-0 h-full w-full animate-[fade-up_1.6s_var(--ease-luxe)_both] object-cover object-[45%_center]"
            fetchPriority="high"
          />
        </div>
      </div>

      {/* Highlights strip */}
      <div className="relative z-10">
        <ul className="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-6 gap-y-3 px-5 py-5 text-[11px] tracking-[0.14em] text-ivory/70 uppercase sm:px-8 md:flex md:justify-between md:text-[12px] xl:px-12 xl:text-[13px]">
          {siteConfig.highlights.map((h) => (
            <li key={h} className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
              {h}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
