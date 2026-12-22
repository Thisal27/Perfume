import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';

const STEPS = [
  { n: '01', title: 'Choose your scent', text: 'Browse our curated collection and read the notes of each fragrance.' },
  { n: '02', title: 'Pick a size', text: '5ml to discover, 10ml to enjoy, or the full 100ml bottle once you have found your signature.' },
  { n: '03', title: 'Place your order', text: 'Add to your bag and confirm your order with us on WhatsApp.' },
  { n: '04', title: 'Delivered to you', text: 'Securely packed and delivered to your door, anywhere on the island.' },
];

export default function HowItWorks() {
  return (
    <section className="bg-ink py-20 sm:py-28 lg:py-36">
      <div className="container-luxe">
        <Reveal>
          <SectionHeading eyebrow="Simple & personal" title="How It Works" />
        </Reveal>
        <div className="mt-16 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 100} className="group bg-ink p-10 transition-colors duration-500 hover:bg-charcoal">
              <span className="font-serif text-5xl text-gold/30 transition-colors duration-500 group-hover:text-gold">{s.n}</span>
              <h3 className="mt-6 font-serif text-2xl text-ivory">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-mist">{s.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
