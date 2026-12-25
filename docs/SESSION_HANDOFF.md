# Session Handoff — `THE_MENS_CLUB` (India Men's Clothing)

**Updated:** 25 Dec 2026  
**Live Domain:** `https://www.themensclubclothing.shop` *(HTTPS + SSL Connected & Live)*  
**App Hosting Default URL:** `https://the-mens-club-web--the-mens-club-clothing.asia-southeast1.hosted.app`  
**GitHub Repo:** `https://github.com/Blackcommando5/The_Mens_Club_Clothing.git` (`main`)  
**Firebase Project:** `the-mens-club-clothing` (Backend: `the-mens-club-web`, Region: `asia-southeast1` Singapore)

---

## Completed Milestones

| Milestone | Summary |
| :--- | :--- |
| **Steps 1–5** | Next.js 15 Storefront + Admin UI, Firebase Auth + RBAC, Cloud Firestore CRUD + Seeder, Firebase Storage uploads, SEO (`sitemap.xml`, `robots.txt`, JSON-LD), true HTTP 404, server INR/GST pricing, Razorpay APIs |
| **Sprint 6** | Live Firestore Homepage drops, Banner CMS, Account orders/addresses/returns persistence, Checkout order write, Admin CRM, Overview KPIs, Mark Packed & Refund persistence |
| **Sprint 7** | Guest Order Tracking (`/track`), Google Sign-In, CSV exports (`/admin/products`, `/admin/analytics`), Order Fulfillment persistence |
| **White & Black Redesign** | Full Storefront + Admin monochrome white & black light-mode theme, monochrome status badges/alerts, Recharts & Toast updates, legible white-on-scrim hero & editorial overlays (**deployed live**) |
| **Full Audit & Security Fixes** | Fixed `users` privilege escalation on signup in `firestore.rules`, locked `storage.rules` uploads to staff roles via cross-service `firestore.get()`, fixed `next/font/google` build crash, removed leftover local `app/` folder, fixed Admin order/product detail 404s on Firestore docs, fixed Razorpay prepaid order persistence & validation, fixed OpenGraph absolute Storage URLs (**deployed live**) |
| **Sprint 8 (Server Foundation)** | Installed `firebase-admin`, removed unused Prisma/bcryptjs packages, added `firebase-admin.ts` & `catalog-server.ts`, upgraded `/api/checkout/create-order`, `/api/checkout/verify`, and `/api/webhooks/razorpay` with atomic Firestore stock locking/release + audit logs, added `/api/orders/track` (PIN-verified non-PII tracking), `/api/admin/refund` (staff-verified Razorpay refund + optional atomic restock), `/api/coupons/validate`, and live Firestore SSR on `/product/[slug]` & `/sitemap.xml` |
| **Sprint 9 (Logistics & Email)** | Added `src/lib/server/shiprocket.ts` (live courier serviceability with token caching + fallback), wired `/api/pincode/check`, added staff-authenticated `/api/admin/shipment` (AWB + courier + audit log + dispatch email) wired into `OrderFulfillmentClient.tsx`, added `src/lib/server/email.ts` (Resend monochrome transactional emails for order confirmed, dispatched, and refund processed), and switched `/journal` to live Firestore SSR (`listJournalPostsServer()`) |
| **Sprint 10 (CMS, Phone OTP & Ops)** | Added dynamic **Style of the Week** bundle CMS (`StyleOfWeekClient.tsx`, `BundleFitButton.tsx`, `cmsBanners/STYLE_OF_WEEK` editor), **Journal CMS** CRUD editor in `/admin/marketing`, live **Audit Logs** viewer (`SETTINGS & AUDIT LOGS` tab), working **+91 Phone / SMS OTP** sign-in on `/login` (`RecaptchaVerifier` + `signInWithPhoneNumber`), and staff-authenticated `/api/admin/notify-restock` Resend waitlist alert endpoint wired into `/admin/products` Stock Alerts tab |

---

## Env Vars Needed to Flip Live Integrations On
Add in **Firebase Console → App Hosting → `the-mens-club-web` → Environment**:
- `FIREBASE_USE_ADC=true` *(or set `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, `FIREBASE_ADMIN_PRIVATE_KEY`)*
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET` *(set Razorpay Webhook URL to `https://www.themensclubclothing.shop/api/webhooks/razorpay`)*
- `SHIPROCKET_EMAIL`, `SHIPROCKET_PASSWORD`, `SHIPROCKET_PICKUP_PINCODE`
- `RESEND_API_KEY`, `EMAIL_FROM`
- `NEXT_PUBLIC_FIREBASE_API_KEY` *(for GitHub auto-rollouts)*

---

## Next Steps
- Add live API keys above in Firebase Console App Hosting Environment, then run a ₹1 live UPI smoke order + dispatch email + full refund check.
- Optional future features: **Phone / SMS OTP** sign-in on `/login`, dynamic **Style of the Week** bundle selector & **Journal editor** in Admin.
