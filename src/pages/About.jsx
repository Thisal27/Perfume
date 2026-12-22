import PageHeader from '../components/layout/PageHeader';
import Button from '../components/ui/Button';
import Reveal from '../components/ui/Reveal';
import { ClockIcon, FacebookIcon, InstagramIcon, MailIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from '../components/ui/Icons';
import { siteConfig, whatsappLink } from '../data/siteConfig';
import usePageTitle from '../utils/usePageTitle';

const VALUES = [
  { title: 'Authenticity', text: 'We only decant from genuine bottles purchased from trusted sources. No clones, no compromises.' },
  { title: 'Care', text: 'Every atomiser is cleaned, filled by hand and sealed to protect the fragrance on its way to you.' },
  { title: 'Accessibility', text: 'Luxury perfume should be explored, not guessed. Decants let you try more for less.' },
];

export default function About() {
  usePageTitle('About & Contact');
  const { contact, social } = siteConfig;

  const channels = [
    {
      Icon: WhatsAppIcon,
      label: 'WhatsApp',
      value: contact.phoneDisplay,
      href: whatsappLink('Hi! I have a question about your perfume decants.'),
      external: true,
    },
    { Icon: InstagramIcon, label: 'Instagram', value: 'Follow our latest arrivals', href: social.instagram, external: true },
    { Icon: FacebookIcon, label: 'Facebook', value: 'Join our community', href: social.facebook, external: true },
    { Icon: MailIcon, label: 'Email', value: contact.email, href: `mailto:${contact.email}` },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Our story"
        title="About & Contact"
        subtitle="A Sri Lankan fragrance boutique built on a simple idea: everyone deserves to find their signature scent."
      />

      {/* Story */}
      <section className="container-luxe grid items-center gap-12 py-16 sm:gap-16 sm:py-24 lg:py-32 lg:grid-cols-2 lg:gap-24">
        <Reveal className="relative">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-line lg:aspect-[4/5]">
            <img
              src="/images/hero-bottle.jpg"
              alt="Perfume bottle in soft golden light"
              loading="lazy"
              className="h-full w-full object-cover brightness-[0.8] transition-transform duration-[2s] ease-[var(--ease-luxe)] hover:scale-105"
            />
          </div>
          <div className="absolute -right-4 -bottom-4 -z-10 hidden h-full w-full rounded-2xl border border-gold/30 sm:block" />
        </Reveal>

        <Reveal delay={150}>
          <span className="eyebrow">Who we are</span>
          <h2 className="mt-6 font-serif text-4xl leading-tight text-ivory sm:text-5xl">
            Luxury fragrance, <em className="text-gold italic">made accessible</em> in Sri Lanka.
          </h2>
          <span className="gold-rule mt-8 block" />
          <p className="mt-8 text-[15px] leading-relaxed text-mist">
            {siteConfig.fullName} was born from a love of fine perfumery — and the frustration of buying full bottles
            that didn't suit us. We realised the best way to discover a fragrance is to live with it: on your own skin,
            in our climate, over several days.
          </p>
          <p className="mt-5 text-[15px] leading-relaxed text-mist">
            So we began offering carefully prepared decants of the world's most celebrated perfumes — from modern Middle
            Eastern favourites to designer icons — in 5ml and 10ml decants and full 100ml bottles. Whether you're searching for a signature
            scent, building a collection or looking for the perfect travel companion, we're here to help.
          </p>
        </Reveal>
      </section>

      {/* Values */}
      <section className="border-y border-line bg-charcoal py-24">
        <div className="container-luxe">
          <div className="grid gap-px bg-line md:grid-cols-3">
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={i * 120} className="bg-charcoal p-10 text-center">
                <h3 className="font-serif text-3xl text-gold">{v.title}</h3>
                <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-mist">{v.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="container-luxe py-16 sm:py-24 lg:py-32">
        <div className="grid gap-16 lg:grid-cols-[1fr_1.2fr] lg:gap-24">
          <Reveal>
            <span className="eyebrow">Get in touch</span>
            <h2 className="mt-6 font-serif text-4xl leading-tight text-ivory sm:text-5xl">We'd love to hear from you.</h2>
            <p className="mt-6 text-[15px] leading-relaxed text-mist">
              Questions about a fragrance, an order or a recommendation? The quickest way to reach us is on WhatsApp.
            </p>
            <Button href={whatsappLink('Hi! I have a question about your perfume decants.')} className="mt-10">
              <WhatsAppIcon className="h-4 w-4" /> Chat on WhatsApp
            </Button>

            <ul className="mt-12 space-y-5 text-sm text-mist">
              <li className="flex items-center gap-4"><MapPinIcon className="h-5 w-5 text-gold" /> {contact.location}</li>
              <li className="flex items-center gap-4">
                <PhoneIcon className="h-5 w-5 text-gold" />
                <a href={`tel:+${contact.whatsapp}`} className="hover:text-gold">{contact.phoneDisplay}</a>
              </li>
              <li className="flex items-center gap-4"><ClockIcon className="h-5 w-5 text-gold" /> {contact.hours}</li>
            </ul>
          </Reveal>

          <div className="grid gap-5 sm:grid-cols-2">
            {channels.map(({ Icon, label, value, href, external }, i) => (
              <Reveal key={label} delay={i * 100}>
                <a
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-charcoal p-8 transition-all duration-500 hover:-translate-y-1 hover:border-gold/60"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 text-gold transition-all duration-500 group-hover:bg-gold group-hover:text-ink">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="mt-8 font-serif text-2xl text-ivory">{label}</span>
                  <span className="mt-2 text-sm break-all text-mist">{value}</span>
                  <span className="mt-6 text-[11px] tracking-[0.25em] text-gold uppercase opacity-70 transition-opacity group-hover:opacity-100">
                    Connect →
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
