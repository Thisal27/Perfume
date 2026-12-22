import { Link } from 'react-router-dom';
import { siteConfig } from '../../data/siteConfig';

/** Gold monogram: a square and a rotated square framing the initial. */
function Emblem() {
  return (
    <span className="relative flex h-11 w-11 items-center justify-center text-gold">
      <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1" className="absolute inset-0 h-full w-full transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:rotate-45" aria-hidden="true">
        <rect x="8" y="8" width="28" height="28" />
        <rect x="8" y="8" width="28" height="28" transform="rotate(45 22 22)" />
      </svg>
      <span className="relative font-serif text-xl leading-none">{siteConfig.name.charAt(0)}</span>
    </span>
  );
}

export default function Logo({ className = '', onClick, showHouse = false }) {
  return (
    <Link to="/" onClick={onClick} className={`group flex items-center gap-3 ${className}`} aria-label={`${siteConfig.fullName} home`}>
      <Emblem />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-xl tracking-[0.15em] text-gold-light uppercase min-[360px]:text-2xl min-[360px]:tracking-[0.18em]">{siteConfig.name}</span>
        <span className="mt-1 text-[10px] tracking-[0.45em] text-gold uppercase">{siteConfig.tagline}</span>
      </span>
      {showHouse && (
        <span className="ml-4 hidden border-l border-ivory/15 pl-5 text-[10px] leading-[1.45] tracking-[0.25em] text-ivory/60 uppercase min-[1400px]:block">
          {siteConfig.house.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </span>
      )}
    </Link>
  );
}
