import { siteConfig } from '../../data/siteConfig';

/** Two-column frame for the sign-in and sign-up pages. */
export default function AuthLayout({ eyebrow, title, subtitle, children }) {
  return (
    <section className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <img src="/images/hero-bottle.jpg" alt="" className="h-full w-full object-cover brightness-[0.5] contrast-[1.1]" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/40" />
        <div className="absolute inset-x-0 bottom-0 p-14">
          <span className="gold-rule block" />
          <p className="mt-6 max-w-md font-serif text-4xl leading-tight text-ivory">
            “A fragrance is the most intense form of memory.”
          </p>
          <p className="mt-4 text-[11px] tracking-[0.3em] text-gold uppercase">{siteConfig.fullName}</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 pt-32 pb-20 sm:px-8 lg:pt-28">
        <div className="w-full max-w-md animate-fade-up">
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="mt-5 font-serif text-5xl leading-none text-ivory">{title}</h1>
          <span className="gold-rule mt-6 block" />
          {subtitle && <p className="mt-6 text-[15px] leading-relaxed text-mist">{subtitle}</p>}
          <div className="mt-10">{children}</div>
        </div>
      </div>
    </section>
  );
}
