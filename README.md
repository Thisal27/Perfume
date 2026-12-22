# Aurum Decants — Perfume Decant Store (Prototype)

Frontend prototype for a Sri Lankan luxury perfume decant store.
React + Vite + Tailwind CSS v4 + React Router, with a small Express + MongoDB API in `server/`.

## Run

```bash
npm install
# put the MongoDB connection in server/.env (see server/.env.example)
npm run seed      # copy products into MongoDB (after editing products.js)
npm run dev       # API on :4000 + website on http://localhost:5173
npm run build     # production build in dist/
```

See **CLAUDE.md** for a project overview and **DATA_STRUCTURE.md** for the database.

## Where to edit things

| What | File |
|---|---|
| Business name, WhatsApp number, email, Instagram/Facebook links | `src/data/siteConfig.js` |
| Products, prices, sizes, notes, featured flag | `src/data/products.js` |
| Fragrance categories (filters) | `CATEGORIES` in `src/data/products.js` |
| Home page collections | `src/data/collections.js` |
| Colours and fonts | `@theme` block in `src/index.css` |
| Hero highlights strip, rating line, text beside logo | `highlights`, `reviews`, `house` in `src/data/siteConfig.js` |
| Best Sellers list | `bestSeller: true` on products in `src/data/products.js` |
| Product images | `public/images/products/` (set each product's `image` path) |

Product photos are in `public/images/products/<product-id>.jpg` (square, about 1200px).
To add one, save it there and set the product's `image` field, then run `npm run seed`.
The hero/about photo is from Unsplash (`public/images/hero-bottle.jpg`).

## Structure

```
src/
  components/
    layout/   Navbar, Footer, Layout, PageHeader
    home/     Hero, Intro, FeaturedProducts, Collections, HowItWorks, CallToAction
    product/  ProductCard, ProductGrid, ProductImage, SizeSelector, QuantityControl
    shop/     SearchBar, FilterPanel
    ui/       Button, Icons, Logo, Reveal (scroll animation), SectionHeading, Toast
  context/    CartContext (cart state, saved to localStorage)
  data/       siteConfig, products, collections
  pages/      Home, Shop, ProductDetails, Cart, About, NotFound
  utils/      formatLKR, usePageTitle
```

## Notes for future development

- **Cart** stores only `{ productId, ml, quantity }` in localStorage
  (`aurum-cart-v1`); names and prices are looked up from the catalogue,
  so price changes apply to existing carts automatically.
- **Accounts and orders** are stored in MongoDB through the API (`server/`). Credentials live only in `server/.env`, which is git-ignored.
- **Search** (header box) shows live suggestions; Enter opens `/shop?q=…`. Matching logic is in `src/utils/search.js`.
- **Wishlist** is saved in localStorage (`aurum-wishlist-v1`).
- **Checkout** currently sends the order as a pre-filled WhatsApp message.
  Replace the button in `src/pages/Cart.jsx` when payments are added.
- **Database / admin**: swap the `products` array for an API call; the
  components only use the fields documented at the top of `products.js`.
- **Shop filters** live in the URL (`/shop?category=…&brand=…&q=…`), so
  filtered views can be linked and shared.
- **Deploying** (Netlify, Vercel, etc.): configure an SPA fallback that serves
  `index.html` for every path, so deep links like `/product/…` work.
