# Session Handoff — `THE_MENS_CLUB` (India Men's Clothing)

**Updated:** 22 Dec 2026 (End of Day)  
**Live Domain:** `https://www.themensclubclothing.shop` *(HTTPS + SSL Connected & Live)*  
**App Hosting Default URL:** `https://the-mens-club-web--the-mens-club-clothing.asia-southeast1.hosted.app`  
**GitHub Repo:** `https://github.com/Blackcommando5/The_Mens_Club_Clothing.git` (`main`)  
**Firebase Project:** `the-mens-club-clothing` (Backend: `the-mens-club-web`, Region: `asia-southeast1` Singapore)

---

## Completed & Deployed Live

| Commit | Milestone |
| :--- | :--- |
| `9863fff` | Initialized Git repo (`README.md`) |
| `5cb2889` | Clean root structure, Next.js 15 Storefront + Admin UI (25 routes), dark brutalist `#D6FF00` theme, cropped photography, `.gitignore`, `firebase.json`, `apphosting.yaml`, `firestore.rules`, `storage.rules` |
| `33cccd6` | **Step 2:** Firebase Auth (`AuthProvider`, Email/Password login/register/reset), `/account` guard, Admin RBAC guard (`/admin/login`, `AdminAuthGuard`), deployed `firestore.rules` & `storage.rules` live |
| `5a74e0a` | **Step 3:** Typed Cloud Firestore CRUD service (`firestore-service.ts`), one-click **Seed Firestore** button, Storefront & Admin live persistence |
| `1b6cf8b` | **Step 4:** Firebase Storage garment multi-image uploads, reorder/delete, return/exchange proof photos (`storage-service.ts`) |
| `43660b3` | **Step 5:** SEO (`sitemap.ts`, `robots.ts`, JSON-LD Product/Offer/Rating), true HTTP `404` (`/shop/loading.tsx`), security headers, server INR/GST pricing (`src/lib/server/pricing.ts`), Razorpay order/verify/webhook APIs, PIN checker API |
| `74a0f65` | Set live domain URL `https://www.themensclubclothing.shop` across `apphosting.yaml`, `sitemap.ts`, `robots.ts`, and PDP JSON-LD |
| `701593d` | Saved first session handoff |
| `dbb248b` | **Sprint 6:** Live Firestore Homepage drops (`HomeDropsClient`), live Hero/Announcement banner CMS (`HeroBannerClient`, `EDIT LIVE BANNERS` modal), Account orders/addresses/returns persistence, Checkout order write, Admin CRM (`users`), Admin Overview live KPIs, Mark Packed & Refund persistence |
| `15c45e3` | **Sprint 7:** Guest Order Tracking (`/track`), Google Sign-In (`signInWithGoogle()`), real CSV exports (`/admin/products`, `/admin/analytics`), live Order Fulfillment persistence (`OrderFulfillmentClient`: courier + AWB + internal notes) |

**Live Verification Passed:**
- `/` `/shop` `/product/[slug]` `/checkout` `/track` `/login` `/account` `/admin` `/admin/login` `/admin/customers` `/admin/marketing` `/admin/orders/TMC-9048` `/admin/analytics` `/admin/products` `/sitemap.xml` `/robots.txt` `/api/health` → **HTTP 200**
- `/product/does-not-exist` → **True HTTP 404**

---

## Firebase Console Checklist (When You Next Open Console)
1. **Authentication → Sign-in method:** Ensure **Email/Password** and **Google** are **Enabled**.
2. **Authentication → Settings → Authorized domains:** Add `www.themensclubclothing.shop` *(and `themensclubclothing.shop` if linking naked domain)*.
3. **First Admin Account:** Sign up at `https://www.themensclubclothing.shop/register` → open **Firestore → `users/{your-uid}`** → change `role` from `"CUSTOMER"` to `"SUPER_ADMIN"`.
4. **Seed Catalog:** Log in at `https://www.themensclubclothing.shop/admin/login` → **Settings & Audit Logs** → click **SEED FIRESTORE DATABASE NOW**.
5. **App Hosting → Environment:** Add `NEXT_PUBLIC_FIREBASE_API_KEY` (`BUILD + RUNTIME`) if connecting GitHub auto-rollouts later.

---

## Plan for Tomorrow

### Sprint 8 — Live Payments & Atomic Stock Locking *(Needs Razorpay Keys)*
- Add `firebase-admin` SDK using Firebase Service Account env vars (`FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, `FIREBASE_ADMIN_PRIVATE_KEY`).
- Add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` in App Hosting env.
- Wire `/api/checkout/create-order`, `/api/checkout/verify`, and `/api/webhooks/razorpay` to write real orders + atomically decrement/release variant stock in Firestore transactions.
- Wire real **Razorpay Refund API** into Admin **Initiate Refund** modal (`/admin/orders/[orderNo]`).
- Set Razorpay Webhook URL to `https://www.themensclubclothing.shop/api/webhooks/razorpay`.
- Optional: Downloadable GST Tax Invoice PDF (`CGST/SGST` vs `IGST`, HSN `6109`/`6203`/`6205`).

### Sprint 9 — Courier Automation, Emails & Polish *(Needs Shiprocket + Resend Keys)*
- **Shiprocket** live PIN serviceability, AWB shipment label PDF, and tracking webhook sync.
- **Resend** transactional emails (Order Confirmed, Dispatched + Tracking, Size Exchange Approved, Sold-Out Size Restocked).
- Real **Phone / SMS OTP** sign-in option for Indian customers.
- Dynamic **Outfit Bundle (`Style of the Week`)** admin selector & **Journal CMS** (`/journal` live from Firestore).
- Delete empty leftover local folder `C:\Users\subas\Downloads\The_Mens_Club\app` once no terminal/editor holds it.
- Run final ₹1 live UPI smoke order + full refund check!

---

## Redeploy Command (CLI)
Export a clean `git archive` bundle (excluding the empty locked local `app/` folder), append `NEXT_PUBLIC_FIREBASE_API_KEY` to the scratch `apphosting.yaml`, declare `apphosting.backendId: "the-mens-club-web"` in scratch `firebase.json`, then run:

```powershell
firebase deploy --only apphosting --project the-mens-club-clothing --non-interactive
```
