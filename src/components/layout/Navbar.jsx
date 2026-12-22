import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useSearchParams } from 'react-router-dom';
import Logo from '../ui/Logo';
import SiteSearch from './SiteSearch';
import { BagIcon, ChevronDownIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from '../ui/Icons';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { siteConfig } from '../../data/siteConfig';

export const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  {
    to: '/shop',
    label: 'Shop Decants',
    // Dropdown: shop filtered by who the perfume is for (product.gender).
    children: [
      { gender: null, label: 'All' },
      { gender: 'Men', label: 'Men' },
      { gender: 'Women', label: 'Women' },
      { gender: 'Unisex', label: 'Unisex' },
    ],
  },
  { to: '/best-sellers', label: 'Best Sellers' },
  { to: '/about', label: 'About & Contact' },
];

function navClass({ isActive }) {
  return `relative py-2 text-[15px] font-normal whitespace-nowrap transition-colors duration-300 after:absolute after:-bottom-1.5 after:left-1/2 after:h-1 after:w-1 after:-translate-x-1/2 after:rounded-full after:bg-gold after:transition-all after:duration-500 ${
    isActive ? 'text-gold after:opacity-100' : 'text-ivory/85 hover:text-gold after:scale-0 after:opacity-0'
  }`;
}

const shopLink = (gender) => (gender ? `/shop?gender=${gender}` : '/shop');

/** Desktop "Shop" item: opens its list on hover or keyboard focus. */
function ShopMenu({ link }) {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const current = pathname === '/shop' ? params.get('gender') : undefined;
  const [hidden, setHidden] = useState(false); // closes the list right after a choice

  return (
    <li className="group relative" onMouseLeave={() => setHidden(false)}>
      <NavLink to={link.to} className={(s) => `${navClass(s)} inline-flex items-center gap-1.5`} aria-haspopup="true">
        {link.label}
        <ChevronDownIcon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-180" strokeWidth={1.6} />
      </NavLink>
      <div
        className={`absolute top-full left-1/2 z-50 -translate-x-1/2 pt-5 transition-all duration-300 ${
          hidden
            ? 'invisible opacity-0'
            : 'invisible translate-y-1 opacity-0 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100'
        }`}
      >
        <ul className="w-48 overflow-hidden rounded-xl border border-line bg-charcoal py-2 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)]">
          {link.children.map((c) => {
            const active = current !== undefined && (current ?? null) === c.gender;
            return (
              <li key={c.label}>
                <Link
                  to={shopLink(c.gender)}
                  onClick={(e) => {
                    setHidden(true);
                    e.currentTarget.blur();
                  }}
                  className={`flex items-center justify-between px-5 py-2.5 text-[14px] transition-colors hover:bg-ivory/[0.04] hover:text-gold ${
                    active ? 'text-gold' : 'text-ivory/85'
                  }`}
                >
                  {c.label}
                  {active && <span className="h-1 w-1 rounded-full bg-gold" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}

const iconCls = 'relative flex items-center text-ivory/85 transition-colors hover:text-gold';

function CountBadge({ n }) {
  return (
    <span className="absolute -top-2 -right-2.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-medium text-ink">
      {n}
    </span>
  );
}

export default function Navbar() {
  const { itemCount } = useCart();
  const { user } = useAuth();
  const { count: wishCount } = useWishlist();
  const { pathname, search } = useLocation();
  const accountLabel = user ? `My account (${user.name})` : 'Sign in';
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu and search panel on navigation.
  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
  }, [pathname, search]);

  // Lock page scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-500 ${
          scrolled || open ? 'border-line/80 bg-ink/95 backdrop-blur-md' : 'border-gold/15 bg-ink/80 backdrop-blur-sm'
        }`}
      >
        <nav className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-4 py-4 min-[360px]:px-5 sm:gap-6 sm:px-8 xl:px-12 xl:py-5" aria-label="Main">
          <Logo showHouse />

          <ul className="hidden items-center gap-7 xl:flex 2xl:gap-9">
            {NAV_LINKS.map((l) =>
              l.children ? (
                <ShopMenu key={l.to} link={l} />
              ) : (
              <li key={l.to}>
                <NavLink to={l.to} end={l.end} className={navClass}>
                  {l.label}
                </NavLink>
              </li>
              ),
            )}
          </ul>

          <div className="flex items-center gap-3 min-[360px]:gap-4 sm:gap-5">
            <SiteSearch className="hidden w-52 xl:block 2xl:w-64" />
            <button
              type="button"
              className={`${iconCls} xl:hidden`}
              onClick={() => {
                setSearchOpen((s) => !s);
                setOpen(false);
              }}
              aria-expanded={searchOpen}
              aria-label={searchOpen ? 'Close search' : 'Search fragrances'}
            >
              {searchOpen ? <CloseIcon /> : <SearchIcon />}
            </button>
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="hidden rounded-full border border-gold/50 px-3 py-1 text-[11px] tracking-[0.2em] text-gold uppercase transition-colors hover:bg-gold hover:text-ink sm:inline"
              >
                Admin
              </Link>
            )}
            <Link to={user ? '/account' : '/login'} className={`${iconCls} gap-2`} aria-label={accountLabel} title={accountLabel}>
              <UserIcon className="h-[22px] w-[22px]" />
              {user && <span className="absolute -top-0.5 left-4 h-2 w-2 rounded-full bg-gold ring-2 ring-ink" />}
            </Link>
            <Link to="/wishlist" className={`${iconCls} hidden sm:flex`} aria-label={`Wishlist, ${wishCount} saved`} title="Wishlist">
              <HeartIcon className="h-[22px] w-[22px]" />
              {wishCount > 0 && <CountBadge n={wishCount} />}
            </Link>
            <Link to="/cart" className={iconCls} aria-label={`Shopping bag, ${itemCount} items`} title="Shopping bag">
              <BagIcon className="h-[22px] w-[22px]" />
              <CountBadge n={itemCount} />
            </Link>
            <span
              className={`hidden rounded-lg border border-ivory/15 px-4 py-2.5 text-sm whitespace-nowrap text-ivory/85 ${
                user?.role === 'admin' ? '2xl:inline' : 'min-[1400px]:inline'
              }`}
              title="Prices are shown in Sri Lankan rupees"
            >
              Sri Lanka ({siteConfig.currency})
            </span>
            <button
              type="button"
              className={`${iconCls} xl:hidden`}
              onClick={() => {
                setOpen((o) => !o);
                setSearchOpen(false);
              }}
              aria-expanded={open}
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </nav>

        {/* Search panel for tablets and phones */}
        {searchOpen && (
          <div className="border-t border-line px-5 pt-2 pb-6 sm:px-8 xl:hidden">
            <SiteSearch size="line" autoFocus onNavigate={() => setSearchOpen(false)} />
          </div>
        )}
      </header>

      {/* Mobile menu — kept outside <header>: its backdrop-blur would otherwise
          become the containing block for this fixed overlay. */}
      <div
        className={`fixed inset-x-0 top-[77px] bottom-0 z-40 overflow-y-auto bg-ink transition-all duration-500 xl:hidden ${
          open ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
      >
        <ul className="container-luxe flex flex-col gap-2 pt-8 pb-12">
          {NAV_LINKS.map((l, i) => (
            <li
              key={l.to}
              className={`border-b border-line transition-all duration-500 ${open ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}
              style={{ transitionDelay: open ? `${100 + i * 60}ms` : '0ms' }}
            >
              <NavLink
                to={l.to}
                end={l.end}
                className={({ isActive }) => `block py-4 font-serif text-3xl ${isActive ? 'text-gold' : 'text-ivory'}`}
              >
                {l.label}
              </NavLink>
              {l.children && (
                <div className="-mt-1 flex flex-wrap gap-2 pb-5">
                  {l.children.map((c) => (
                    <Link
                      key={c.label}
                      to={shopLink(c.gender)}
                      className="rounded-full border border-line px-4 py-1.5 text-[11px] tracking-[0.2em] text-ivory/80 uppercase transition-colors hover:border-gold hover:text-gold"
                    >
                      {c.label}
                    </Link>
                  ))}
                </div>
              )}
            </li>
          ))}
          <li className="flex flex-col gap-4 pt-6">
            <Link to={user ? '/account' : '/login'} className="eyebrow">
              {user ? `My account · ${user.name.split(' ')[0]}` : 'Sign in / Create account'}
            </Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="eyebrow">
                Admin dashboard
              </Link>
            )}
            <Link to="/wishlist" className="eyebrow">
              Wishlist ({wishCount})
            </Link>
            <Link to="/cart" className="eyebrow">
              Shopping bag ({itemCount})
            </Link>
            <span className="text-[11px] tracking-[0.3em] text-mist uppercase">Sri Lanka ({siteConfig.currency})</span>
          </li>
        </ul>
      </div>
    </>
  );
}
