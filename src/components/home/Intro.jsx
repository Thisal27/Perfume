import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import { DropletIcon, ShieldIcon, TruckIcon } from '../ui/Icons';

const PILLARS = [
  {
    Icon: ShieldIcon,
    title: 'Guaranteed Authentic',
    text: 'Every decant is drawn from a genuine retail bottle we have bought ourselves.',
  },
  {
    Icon: DropletIcon,
    title: 'Hand-Decanted',
    text: 'Filled by hand into clean glass atomisers, sealed and labelled with care.',
  },
  {
    Icon: TruckIcon,
    title: 'Islandwide Delivery',
    text: 'Packed securely and delivered to your door anywhere in Sri Lanka.',
  },
];

export default function Intro() {
  return (
    <section className="border-b border-line bg-ink py-20 sm:py-28 lg:py-36">
      <div className="container-luxe grid items-center gap-16 lg:grid-cols-2 lg:gap-24">
        <Reveal>
          <span className="eyebrow">The art of the decant</span>
          <h2 className="mt-6 font-serif text-4xl leading-tight text-ivory sm:text-5xl">
            Discover luxury fragrance, <em className="text-gold italic">one atomiser</em> at a time.
          </h2>
          <span className="gold-rule mt-8 block" />
          <p className="mt-8 text-[15px] leading-relaxed text-mist">
            A decant is a smaller portion of an original perfume, transferred into a travel-sized atomiser. It is the
            smartest way to experience a fragrance on your own skin — for days, not minutes — before investing in a
            full bottle.
          </p>
          <p className="mt-5 text-[15px] leading-relaxed text-mist">
            We curate the most celebrated Middle Eastern, designer and niche scents and bring them to Sri Lanka in
            sizes made for discovery, travel and building a wardrobe of fragrances.
          </p>
          <Button to="/about" variant="ghost" className="mt-10 border-b border-gold/40 hover:border-gold">
            Learn more about us
          </Button>
        </Reveal>

        <div className="grid gap-px bg-line sm:grid-cols-3 lg:grid-cols-1">
          {PILLARS.map(({ Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 120} className="group flex gap-6 bg-ink p-8 transition-colors duration-500 hover:bg-charcoal sm:flex-col lg:flex-row">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold transition-all duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-ink">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-serif text-2xl text-ivory">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mist">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
