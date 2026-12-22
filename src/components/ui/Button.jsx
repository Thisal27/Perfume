import { Link } from 'react-router-dom';

const base =
  'group inline-flex items-center justify-center gap-3 px-8 py-3.5 text-[11px] font-normal uppercase tracking-[0.3em] transition-all duration-500 ease-[var(--ease-luxe)] disabled:pointer-events-none disabled:opacity-40';

const variants = {
  // Solid gold — primary actions.
  primary: 'bg-gold text-ink hover:bg-gold-light',
  // Outlined gold — secondary actions.
  outline: 'border border-gold/60 text-gold hover:border-gold hover:bg-gold hover:text-ink',
  // Outlined light — on photographs.
  light: 'border border-ivory/40 text-ivory hover:border-gold hover:text-gold',
  // Text link with underline.
  ghost: 'px-0 py-1 text-gold hover:text-gold-light',
};

/**
 * Button that renders a <Link> when `to` is given, an <a> when `href` is
 * given, and a <button> otherwise.
 */
export default function Button({ to, href, variant = 'primary', className = '', children, ...props }) {
  // Rounded corners to match the cards; a className with its own rounded-* (e.g. the hero pills) wins.
  const radius = /(^|\s)rounded-/.test(className) || variant === 'ghost' ? '' : 'rounded-xl';
  const cls = `${base} ${radius} ${variants[variant]} ${className}`;
  if (to) {
    return (
      <Link to={to} className={cls} {...props}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={cls} {...props}>
      {children}
    </button>
  );
}
