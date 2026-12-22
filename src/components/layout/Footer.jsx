import { Link } from 'react-router-dom';
import Logo from '../ui/Logo';
import { FacebookIcon, InstagramIcon, MailIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from '../ui/Icons';
import { siteConfig, whatsappLink } from '../../data/siteConfig';
import { CATEGORIES } from '../../data/products';

export function SocialLinks({ className = '' }) {
  const links = [
    { href: siteConfig.social.instagram, label: 'Instagram', Icon: InstagramIcon },
    { href: siteConfig.social.facebook, label: 'Facebook', Icon: FacebookIcon },
    { href: whatsappLink(), label: 'WhatsApp', Icon: WhatsAppIcon },
  ];
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {links.map(({ href, label, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-ivory/70 transition-all duration-500 hover:border-gold hover:text-gold"
        >
          <Icon className="h-[18px] w-[18px]" />
        </a>
      ))}
    </div>
  );
}

const headingCls = 'mb-6 text-[11px] uppercase tracking-[0.3em] text-ivory';
const linkCls = 'text-sm text-mist transition-colors duration-300 hover:text-gold';

export default function Footer() {
  const { contact } = siteConfig;
  return (
    <footer className="border-t border-line bg-charcoal">
      <div className="container-luxe grid grid-cols-2 gap-x-6 gap-y-12 py-16 sm:py-20 lg:grid-cols-12">
        <div className="col-span-2 lg:col-span-4">
          <Logo />
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-mist">{siteConfig.description}</p>
          <SocialLinks className="mt-8" />
        </div>

        <div className="col-span-1 lg:col-span-2">
          <h3 className={headingCls}>Explore</h3>
          <ul className="space-y-3">
            <li><Link to="/" className={linkCls}>Home</Link></li>
            <li><Link to="/shop" className={linkCls}>Shop All</Link></li>
            <li><Link to="/best-sellers" className={linkCls}>Best Sellers</Link></li>
            <li><Link to="/shop?gender=Men" className={linkCls}>Men</Link></li>
            <li><Link to="/shop?gender=Women" className={linkCls}>Women</Link></li>
            <li><Link to="/shop?gender=Unisex" className={linkCls}>Unisex</Link></li>
            <li><Link to="/wishlist" className={linkCls}>Wishlist</Link></li>
            <li><Link to="/about" className={linkCls}>About Us</Link></li>
            <li><Link to="/cart" className={linkCls}>Shopping Bag</Link></li>
            <li><Link to="/account" className={linkCls}>My Account</Link></li>
          </ul>
        </div>

        <div className="col-span-1 lg:col-span-3">
          <h3 className={headingCls}>Collections</h3>
          <ul className="space-y-3">
            {CATEGORIES.map((c) => (
              <li key={c}>
                <Link to={`/shop?category=${encodeURIComponent(c)}`} className={linkCls}>{c}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 lg:col-span-3">
          <h3 className={headingCls}>Contact</h3>
          <ul className="space-y-4 text-sm text-mist">
            <li className="flex gap-3">
              <MapPinIcon className="h-[18px] w-[18px] shrink-0 text-gold" /> {contact.location}
            </li>
            <li>
              <a href={`tel:+${contact.whatsapp}`} className={`flex gap-3 ${linkCls}`}>
                <PhoneIcon className="h-[18px] w-[18px] shrink-0 text-gold" /> {contact.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${contact.email}`} className={`flex gap-3 ${linkCls}`}>
                <MailIcon className="h-[18px] w-[18px] shrink-0 text-gold" /> {contact.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-luxe flex flex-col items-center justify-between gap-3 py-6 text-xs text-mist/70 sm:flex-row">
          <p>© {new Date().getFullYear()} {siteConfig.fullName}. All rights reserved.</p>
          <p>Authentic decants · {siteConfig.delivery}</p>
        </div>
      </div>
    </footer>
  );
}
