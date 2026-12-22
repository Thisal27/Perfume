import Button from '../ui/Button';
import Reveal from '../ui/Reveal';
import { WhatsAppIcon } from '../ui/Icons';
import { whatsappLink } from '../../data/siteConfig';

export default function CallToAction() {
  return (
    <section className="relative overflow-hidden border-t border-line bg-charcoal py-20 sm:py-28 lg:py-32">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(201,169,110,0.12),transparent_65%)]" />
      <Reveal className="container-luxe relative flex flex-col items-center text-center">
        <span className="eyebrow">Need guidance?</span>
        <h2 className="mt-6 max-w-3xl font-serif text-4xl leading-tight text-ivory sm:text-5xl">
          Not sure where to begin? Let us help you find <em className="text-gold italic">your signature.</em>
        </h2>
        <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-mist">
          Tell us the scents you love and we will recommend decants to match your taste, the occasion and the weather.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Button href={whatsappLink('Hi! I would like a fragrance recommendation.')}>
            <WhatsAppIcon className="h-4 w-4" /> Chat on WhatsApp
          </Button>
          <Button to="/shop" variant="outline">
            Shop now
          </Button>
        </div>
      </Reveal>
    </section>
  );
}
