export default function SectionHeading({ eyebrow, title, subtitle, align = 'center', className = '' }) {
  const alignment = align === 'center' ? 'items-center text-center' : 'items-start text-left';
  return (
    <div className={`flex flex-col gap-5 ${alignment} ${className}`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 className="font-serif text-4xl font-normal leading-tight text-ivory sm:text-5xl">{title}</h2>
      <span className="gold-rule" />
      {subtitle && <p className="max-w-xl text-[15px] leading-relaxed text-mist">{subtitle}</p>}
    </div>
  );
}
