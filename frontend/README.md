# KurtiCove Frontend

KurtiCove is a responsive ethnic-wear storefront built with Next.js App Router, React, and Tailwind CSS. It includes product and category browsing, cart and wishlist pages, demo login, checkout, contact information, and shared site navigation.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Product data requires `KURTICOVE_PRODUCT_API_URL`. Copy `.env.example` to `.env.local` and set it to the product API base URL for your environment:

```powershell
Copy-Item .env.example .env.local
```

`.env.local` is for local configuration and should not be committed. The example file contains a placeholder URL.

Other useful commands:

```bash
npm run lint
npm run build
npm start
```

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Home page and featured collections |
| `/shop` | Product listing, search/filter controls, and pagination |
| `/shop/[categorySlug]` | Shop products in a category |
| `/category/[categorySlug]` | Category landing page |
| `/product/[productSlug]` | Dynamic product detail page |
| `/cart` | Shopping cart |
| `/wishlist` | Saved products |
| `/login` | Demo login |
| `/register` | Registration form |
| `/checkout` | Checkout flow; redirects unauthenticated visitors to login |
| `/contact` | Contact form and store information |

Page files live in `src/app`; shared UI is in `src/components`; product/category data helpers and browser-side stores are in `src/lib`.

## Visual style guide

The storefront uses a clean editorial fashion style: product photography, generous white space, restrained burgundy accents, fine borders, small uppercase labels, and subtle image interactions. These are the recurring values in the current components; individual pages may use additional shades.

### Core colors

| Use | Color |
| --- | --- |
| Primary accent, links, focus states, and sale badges | `#781d4f` |
| Deep burgundy for icons and secondary accents | `#43142d` |
| Main dark text | `#271d22` |
| White and warm page surfaces | `#ffffff`, `#fffdfa` |
| Pale rose borders and hover surfaces | `#eadfe3`, `#f7edf0` |
| Product image placeholder | `#f0e9e9` |
| Muted text and metadata | `#756a6e`, `#9a8b91` |
| Footer surfaces | `#131313` on home; `#321326` elsewhere |
| Footer secondary text | `#cbbcc3` |

### Typography

- The root layout loads Geist Sans and Geist Mono and exposes their CSS variables. The global `body` rule currently sets Arial/Helvetica as its base font; components using Tailwind `font-sans` or the toast font can use Geist.
- The footer uses Poppins (weights 400–700). Selected brand marks and editorial headings use Tailwind's `font-serif` with an italic word or accent.
- Typical product titles and body copy are `text-xs` to `text-sm` (12–14px); prices are `text-sm` to `text-base` (14–16px).
- Page headings commonly use `text-2xl` to `text-3xl` (24–30px), with responsive size changes where needed.
- Labels, category badges, and utility navigation use compact 9–11px text, often bold, uppercase, and letter-spaced (`tracking-[0.1em]` to `tracking-[0.16em]`).
- Muted metadata and helper text usually use 10–12px. Form inputs are generally 14px.

### Layout, sizing, and responsive behavior

- Shared desktop content commonly uses `max-w-[1440px]`; page sections use responsive horizontal padding such as `px-4`, `sm:px-7`, and `lg:px-10`.
- The main header is 68px tall. Form controls are commonly 44px tall (`h-11`); compact icon buttons are around 36–40px.
- Product imagery uses a portrait 3:4 ratio with `object-cover`. Cards usually have a small corner radius, while controls and badges often use pill shapes.
- Tailwind's `sm`, `md`, and `lg` breakpoints adapt navigation, grids, spacing, and typography. Product/category layouts expand from one column on narrow screens to multiple columns on larger screens; shop filtering is presented in a mobile-friendly control/drawer.
- Hover effects are restrained: product images scale slightly over about 700ms; buttons and links use color/background transitions. Featured-category overlays are designed for pointer-sized tablet/desktop layouts.

## Shared UI and behavior

- `Header` and `Footer` are rendered by the root layout and shared across routes.
- Reusable product cards, grids, carousels, filters, product galleries, and purchase controls live in `src/components`.
- Route-level `loading.jsx` files use skeleton UI while pages load; reusable skeletons are in `src/components/Skeletons.jsx`.
- Cart and wishlist state are managed by helpers in `src/lib`. Login currently starts a demo session; it is not production authentication.
- Product and category imagery is stored under `public/images`.

## Main dependencies

- Next.js 16 and React 19
- Tailwind CSS 4
- `lucide-react` and `react-icons` for icons
- SweetAlert2 for toast/alert styling
