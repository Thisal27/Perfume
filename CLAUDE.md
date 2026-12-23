# Aurum Decants: project guide

Online store for **perfumes in Sri Lanka**, priced in **LKR**: 5ml / 10ml decants and 100ml full bottles (optional 150ml / 200ml). Sizes: `BOTTLE_SIZES` in `src/data/products.js`.
Read this first; open other files only when a task needs them. Database details: [DATA_STRUCTURE.md](DATA_STRUCTURE.md).

## Stack & commands

- **Web:** React 19 + Vite 8 + Tailwind CSS v4 (no config file: theme lives in `src/index.css` `@theme`) + React Router 7.
- **API:** Express 5 + MongoDB native driver 8 in `server/`. Node 24 (`--env-file`, `--watch-path`).
- **DB:** MongoDB Atlas, db `aurum`. Credentials are **only** in `server/.env` (git-ignored). Never copy them into `src/`, docs or logs.

| Command | Does |
|---|---|
| `npm run dev` | API (:4000) + website (:5173) together; Vite proxies `/api` → :4000 |
| `npm run dev:web` | Website only (falls back to built-in products; accounts/orders won't work) |
| `npm run server` | API only |
| `npm run seed` | Load `src/data/products.js` into MongoDB **only if it has no products** (`-- --force` overwrites admin edits!) |
| `npm run make-admin -- email` | Give an existing account admin access (`--remove` to take it away) |
| `npm run build` | Production build → `dist/` |

If the API can't connect: Atlas → Network Access must allow the current IP.

## Pages / tabs

Header menu (`NAV_LINKS` in `src/components/layout/Navbar.jsx`): **Home · Shop Decants ▾ (Men / Women / Unisex / All → `/shop?gender=`) · Best Sellers · About & Contact**. Discovery Sets page was removed (owner request).
Header icons: search box (live suggestions), "Admin" pill (admins only), account, wishlist (heart), bag (count).

| Route | Page file | What it is |
|---|---|---|
| `/` | `pages/Home.jsx` | Hero (matches `img/home.jpeg` mockup), Intro, Featured, Collections, How It Works, CTA |
| `/shop` | `pages/Shop.jsx` | Grid + search + brand/category filters + sort. Filters live in the URL: `?q=&gender=&brand=&category=&sort=` (one gender → page title e.g. "Perfumes for Men") |
| `/product/:id` | `pages/ProductDetails.jsx` | Size picker (`?size=10` preselects), qty, add to cart, notes, related |
| `/best-sellers` | `pages/BestSellers.jsx` | Products with `bestSeller: true` |
| `/wishlist` | `pages/Wishlist.jsx` | Saved products (localStorage) |
| `/cart` | `pages/Cart.jsx` | Qty/remove/total. "Order via WhatsApp" saves order to DB, then opens WhatsApp with the order number |
| `/about` (`#contact`) | `pages/About.jsx` | Story, values, WhatsApp/Instagram/Facebook |
| `/login`, `/register` | `pages/Login.jsx`, `pages/Register.jsx` | Accounts (API) |
| `/account` | `pages/Account.jsx` | Protected by `RequireAuth`: profile, address, password, order history |
| `/admin` | `pages/admin/AdminOverview.jsx` | **Admin only** (`RequireAdmin`, user.role = 'admin'): stats + recent orders |
| `/admin/products`, `/new`, `/:id` | `pages/admin/AdminProducts.jsx`, `ProductForm.jsx` | Add / edit / delete perfumes, upload image, tick sizes + prices, stock / featured / best seller |
| `/admin/orders` | `pages/admin/AdminOrders.jsx` | All orders, filter + change status, WhatsApp the customer |
| `/admin/customers` | `pages/admin/AdminCustomers.jsx` | Accounts with order count and total spent |
| `*` | `pages/NotFound.jsx` | 404 |

Footer "Explore" links (owner's choice): Home, Shop All, Best Sellers, About Us, My Account only.

## Where things live

```
src/
  data/siteConfig.js   business name, WhatsApp number, email, socials, hero highlights, reviews, `house` text
  data/products.js     starter catalogue, BOTTLE_SIZES, sizeLabel(), PRODUCT_TYPES, GENDERS, CATEGORIES + helpers;
                       `products`/`BRANDS` are live `let` exports replaced by setCatalogue() with the DB copy
  data/collections.js  home "Popular Collections"
  services/api.js      fetch wrapper, session storage (aurum-session-v2), loadCatalogue() (DB → fallback)
  services/authService.js  register/login/logout/updateProfile/changePassword → API
  services/orderService.js createOrder / getMyOrders
  services/adminService.js admin API calls, uploadImage() (resizes in browser), saveProduct() also reloads the catalogue
  pages/admin/         AdminLayout (tabs), Overview, Products, ProductForm, Orders, Customers, adminUi.jsx helpers
  services/validation.js   email / SL phone / password rules: shared by web AND server
  context/             AuthContext, CartContext (aurum-cart-v1), WishlistContext (aurum-wishlist-v1)
  components/layout/   Navbar, SiteSearch (header search), Footer, Layout, PageHeader
  components/home/     Hero, Intro, FeaturedProducts, Collections, HowItWorks, CallToAction
  components/product/  ProductCard (size chips change price), ProductGrid, WishlistButton, SizeSelector…
  components/account/  OrderHistory
  components/ui/       Button (to=Link, href=<a>, else <button>), Icons, Logo, Reveal, Toast
  utils/search.js      matchesQuery / searchProducts (name, brand, category, type, notes)
server/
  index.js  db.js  auth.js (scrypt, sessions, requireUser/requireAdmin)  productSchema.js (validates admin product input)
  seed.js  make-admin.js  routes/{products,auth,orders,images,admin}.js
public/images/        hero-decants.jpg (home hero, cropped from mockup), hero-bottle.jpg (About), products/<id>.jpg
img/products-original/ owner-supplied 2048px product photos (source files; resize before use)
img/home.jpeg         the home page design mockup from the owner
```

## Design rules

- Black / white / champagne gold only. Colours: `ink #0a0a0a`, `charcoal #121212`, `line #2a2a2a`, `gold #c9a96e`, `gold-light`, `ivory #f5f1e8`, `mist #9a9a9a`.
- Headings `font-serif` (Cormorant Garamond, lining numerals), body `font-sans` (Jost, light weight).
- Labels: tiny uppercase with wide tracking (`.eyebrow`). Containers: `.container-luxe`. Scroll animation: `<Reveal>`.
- No colourful gradients, no cartoons, subtle gold hovers.
- Product photos: `public/images/products/<product-id>.jpg`, square 1200×1200 (~250 KB). Cards and the product page show them square. Full-size originals from the owner are in `img/products-original/`.
- **Responsive at 320px → 1920px.** Header switches to the burger menu below `xl` (1280px). Product grids are 2 columns on phones. Check pages for sideways overflow after layout changes.

## Rules / gotchas

- Prices: never trust the browser. The server recalculates order totals from `products`.
- Don't add fake claims (reviews, ratings). `siteConfig.reviews.rating` stays `null` until the owner has real reviews.
- WhatsApp number in `siteConfig.contact.whatsapp` is a **placeholder** (`94770000000`).
- **Sign-in sessions end after 20 minutes without activity** (owner's choice). Server: `SESSION_IDLE_MINUTES` in server/auth.js (sliding expiry); browser: same constant in AuthContext.jsx (idle timer + keep-alive, then /login shows a notice). Change both together.
- No payment gateway yet; checkout = order saved + WhatsApp message. Order `status` is changed in /admin/orders.
- **Products are managed in the admin dashboard** (MongoDB is the source of truth). `products.js` is only the starter set / offline fallback. Never keep source images only in `dist/` (wiped on every build).
- New product fields: add to `cleanProduct` in server/productSchema.js, the admin ProductForm and DATA_STRUCTURE.md.
- Windows + Git Bash: don't pass `/route` args to node scripts (they get path-converted).
- UI testing: puppeteer-core + installed Chrome (`C:/Program Files/Google/Chrome/Application/chrome.exe`), scripts kept in the session scratchpad.

## Future plans (owner)

Online payments, delivery tracking, email notifications. (Admin dashboard: done.)
