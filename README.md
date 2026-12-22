# The_Mens_Club_Clothing

Responsive **Next.js 15 + Firebase** e-commerce platform built for **men's clothing in India** (`INR ₹`, Apparel GST `5% / 12%`, Razorpay UPI/Cards/Net Banking/COD, Delhivery/Blue Dart/Shiprocket).

## Folder Structure

```text
The_Mens_Club/
├── public/
│   └── images/            # Optimized garment & editorial photography
├── src/
│   ├── app/
│   │   ├── (store)/       # Customer Storefront (/, /shop, /product, /checkout, /account, /wishlist, /journal, /support, /login, /register, /policies)
│   │   ├── admin/         # Admin Portal (/admin, /products, /orders, /customers, /returns, /support, /reviews, /marketing, /analytics, /login)
│   │   ├── api/           # API routes (/api/health)
│   │   ├── globals.css    # Dark brutalist + #D6FF00 design tokens
│   │   └── layout.tsx     # Root fonts, ToastProvider, FirebaseAnalytics
│   ├── components/
│   │   ├── admin/         # Sidebar, charts, product editor, order/refund/GST invoice modals
│   │   ├── analytics/     # SSR-safe Firebase Analytics loader
│   │   ├── store/         # Header, footer, cart drawer, product card, filters, size guide, bundle, reviews
│   │   └── ui/            # Toast notifications
│   ├── lib/
│   │   ├── firebase/      # Client SDK init + canonical Firestore collection names
│   │   ├── catalog-data.ts# Canonical India men's clothing catalog & demo orders
│   │   └── utils.ts       # INR formatting, GST 5%/12% helpers, Indian states
│   └── store/
│       └── cart-store.ts  # Persistent cart, promo codes & wishlist (Zustand)
├── design/
│   └── mockups/           # 16 original high-res PNG UI mockups (git-ignored)
├── docs/
│   └── legacy-prisma/     # Archived relational schema reference
├── firebase.json          # Firebase rules deployment config
├── .firebaserc            # Default project: the-mens-club-clothing
├── firestore.rules        # Firestore security rules
├── storage.rules          # Storage security rules
├── next.config.ts
├── package.json
└── .env.example
```

## Quick Start

```bash
cp .env.example .env.local
# Fill in Firebase web keys in .env.local
npm install
npm run dev
```

- **Storefront:** `http://localhost:3000`
- **Admin Portal:** `http://localhost:3000/admin`
- **Health API:** `http://localhost:3000/api/health`

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run typecheck` — TypeScript check (`tsc --noEmit`)
