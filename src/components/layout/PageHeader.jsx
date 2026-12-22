/** Title band used at the top of inner pages (Shop, Cart, About). */
export default function PageHeader({ eyebrow, title, subtitle, children }) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-charcoal pt-36 pb-16 sm:pt-44 sm:pb-20">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(201,169,110,0.10),transparent_60%)]" />
      <div className="container-luxe relative flex animate-fade-up flex-col items-center gap-5 text-center">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1 className="font-serif text-5xl leading-none text-ivory sm:text-6xl">{title}</h1>
        <span className="gold-rule" />
        {subtitle && <p className="max-w-xl text-[15px] leading-relaxed text-mist">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
