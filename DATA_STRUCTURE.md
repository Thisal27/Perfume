# Data Structure

Database: **MongoDB Atlas**, database name `aurum` (set in `server/.env`).
Only the API server (`server/`) talks to MongoDB. The website calls `/api/...`.

```
aurum
├── products   ← the catalogue (copied from src/data/products.js by `npm run seed`)
├── users      ← customer accounts
├── sessions   ← sign-in tokens (end after 20 minutes without activity)
├── orders     ← orders placed from the bag (sent via WhatsApp)
└── images     ← product photos uploaded in the admin dashboard
```

## products

| Field | Type | Notes |
|---|---|---|
| `id` | string, **unique** | URL slug, e.g. `lattafa-khamrah` → `/product/lattafa-khamrah` |
| `name` | string | `Khamrah` |
| `brand` | string | `Lattafa` (drives the Brand filter) |
| `type` | string | `EDT` · `EDP` · `Parfum` · `Extrait` |
| `category` | string | One of `CATEGORIES`: Sweet & Gourmand, Fresh & Aquatic, Oriental & Spicy, Woody & Smoky |
| `gender` | string | `Men` · `Women` · `Unisex` |
| `image` | string | `/images/products/<id>.jpg` (static), `/api/images/<imageId>` (uploaded in admin) or a full URL |
| `shortDescription` | string | One line for cards |
| `description` | string | Product page text |
| `notes` | `{ top: [], heart: [], base: [] }` | Fragrance notes (also searched) |
| `sizes` | `[{ ml: 5, price: 2300 }, …]` | Price in **LKR** per size. `ml` must be one of `BOTTLE_SIZES`: **5, 10, 100** (standard) and **150, 200** (optional). 5–10ml are "Decants", 100ml+ "Full bottle" |
| `featured` | boolean | Shown on the home page |
| `bestSeller` | boolean | Shown on `/best-sellers` |
| `inStock` | boolean | `false` = "Sold out", cannot be ordered |
| `sortOrder` | number | Position in the list (hidden from the public API) |
| `createdAt`, `updatedAt` | Date | Set by the admin dashboard / seed |

## users

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Sent to the browser as `id` |
| `name` | string | |
| `email` | string, **unique** | Always stored lowercase |
| `phone` | string | Sri Lankan mobile (`07XXXXXXXX` / `+947XXXXXXXX`) |
| `address`, `city` | string | Delivery details, optional |
| `passwordHash` | string | `scrypt:<salt>:<hash>`, **never sent to the browser** |
| `role` | `'admin'` or missing | Admins can open `/admin`. Set with `npm run make-admin -- email` |
| `createdAt` | Date | |

## sessions

| Field | Type | Notes |
|---|---|---|
| `tokenHash` | string, **unique** | SHA-256 of the token; the raw token is only held by the browser |
| `userId` | ObjectId → `users._id` | |
| `createdAt`, `expiresAt` | Date | `expiresAt` = last request + 20 min (sliding); TTL index deletes expired sessions |

## orders

| Field | Type | Notes |
|---|---|---|
| `orderNumber` | string, **unique** | `AUR-YYMMDD-XXXX`, shown to the customer and put in the WhatsApp message |
| `userId` | ObjectId or `null` | `null` = guest order |
| `customer` | `{ name, email, phone, address, city }` | Snapshot taken when the order was placed |
| `items` | `[{ productId, name, brand, ml, unitPrice, quantity, lineTotal }]` | Prices are looked up from `products` on the server; prices sent by the browser are ignored |
| `subtotal` | number | LKR |
| `currency` | `'LKR'` | |
| `status` | string | `pending` → `confirmed` → `shipped` → `delivered` (or `cancelled`); changed in **/admin/orders** |
| `channel` | `'whatsapp'` | |
| `createdAt` | Date | |

## images

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Served publicly at `/api/images/<_id>` |
| `data` | Binary | JPEG, resized in the browser to max 1200px before upload |
| `contentType`, `size`, `uploadedBy`, `createdAt` | | |

An uploaded image is deleted when its product is deleted or its image is replaced.

## Stored only in the browser (localStorage)

| Key | Content |
|---|---|
| `aurum-cart-v1` | `[{ productId, ml, quantity }]`; prices are resolved from the catalogue |
| `aurum-wishlist-v1` | `[productId, …]` |
| `aurum-session-v2` | `{ token, user }`: the sign-in token and a cached copy of the user |

## API

| Method & path | Auth | Purpose |
|---|---|---|
| `GET /api/health` | – | Server check |
| `GET /api/products` · `/api/products/:id` | – | Catalogue |
| `POST /api/auth/register` | – | `{ name, email, phone, password }` → `{ user, token }` |
| `POST /api/auth/login` | – | `{ email, password }` → `{ user, token }` |
| `POST /api/auth/logout` | ✔ | Deletes the session |
| `GET /api/auth/me` · `PATCH /api/auth/me` | ✔ | Read / update `name, phone, address, city` |
| `POST /api/auth/password` | ✔ | `{ current, next }`; signs out the user's other devices |
| `POST /api/orders` | optional | `{ items: [{ productId, ml, quantity }] }` → order |
| `GET /api/orders/mine` | ✔ | Signed-in user's orders, newest first |

| `GET /api/images/:id` | – | Uploaded product photo |
| `GET /api/admin/stats` | admin | Counts, sales (confirmed+shipped+delivered), recent orders |
| `GET/POST /api/admin/products` · `PUT/DELETE /api/admin/products/:id` | admin | Manage products (id = slug of brand + name, fixed after creation) |
| `POST /api/admin/images` | admin | Raw JPEG/PNG/WebP body (≤ 4 MB) → `{ url }` |
| `GET /api/admin/orders?status=` · `PATCH /api/admin/orders/:orderNumber` | admin | List orders / `{ status }` |
| `GET /api/admin/customers` | admin | Accounts with order count and total spent |

Auth = header `Authorization: Bearer <token>`. Errors come back as `{ error, field? }`.
