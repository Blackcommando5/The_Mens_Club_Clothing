# Session Handoff — `THE_MENS_CLUB` (India Men's Clothing)

**Saved:** 22 Dec 2026  
**Live Domain:** `https://www.themensclubclothing.shop` *(Connected over HTTPS + SSL)*  
**App Hosting Default URL:** `https://the-mens-club-web--the-mens-club-clothing.asia-southeast1.hosted.app`  
**GitHub Repo:** `https://github.com/Blackcommando5/The_Mens_Club_Clothing.git` (`main`)  
**Firebase Project:** `the-mens-club-clothing` (Backend: `the-mens-club-web`, Region: `asia-southeast1` Singapore)

---

## Completed So Far (All Pushed & Deployed Live)

| Commit | Milestone |
| :--- | :--- |
| `9863fff` | Initialized Git repo (`README.md`) |
| `5cb2889` | Clean root folder restructure, Next.js 15 responsive Storefront + Admin UI (25 routes), dark brutalist `#D6FF00` theme, cropped photography (`public/images/`), `.gitignore`, `firebase.json`, `apphosting.yaml`, `firestore.rules`, `storage.rules` |
| `33cccd6` | **Step 2:** Firebase Auth (`AuthProvider`, Email/Password login/register/reset), `/account` guard, Admin RBAC guard (`/admin/login`, `AdminAuthGuard`), deployed `firestore.rules` & `storage.rules` live |
| `5a74e0a` | **Step 3:** Typed Cloud Firestore CRUD service (`firestore-service.ts`), one-click **Seed Firestore** button, Storefront & Admin live persistence |
| `1b6cf8b` | **Step 4:** Firebase Storage garment multi-image uploads, reorder/delete, and return/exchange proof photo uploads (`storage-service.ts`) |
| `43660b3` | **Step 5:** SEO (`sitemap.ts`, `robots.ts`, JSON-LD Product/Offer/Rating), true HTTP `404` (moved root `loading.tsx` to `/shop/loading.tsx`), security headers, server-side INR/GST pricing (`src/lib/server/pricing.ts`), Razorpay order/verify/webhook APIs, Indian PIN checker API |
| `74a0f65` | Updated production domain URL to `https://www.themensclubclothing.shop` across `apphosting.yaml`, `sitemap.ts`, `robots.ts`, and PDP JSON-LD |

**Live Verification Passed (11/11):** `/`, `/shop`, `/product/[slug]`, `/checkout`, `/login`, `/admin/login`, `/sitemap.xml`, `/robots.txt`, `/api/health` (`firebaseConfigured: true`), and `/product/does-not-exist` returning true HTTP `404`.

---

## Firebase Console Reminders
1. **Authentication → Settings → Authorized domains:** Confirm `www.themensclubclothing.shop` is added (and `themensclubclothing.shop` if connecting the naked domain).
2. **Authentication → Sign-in method:** Confirm **Email/Password** is enabled.
3. **First Admin & Seed Data:** Sign up at `/register` → Firestore `users/{your-uid}` → set `role: "SUPER_ADMIN"` → log in at `/admin/login` → **Settings & Audit Logs** → click **SEED FIRESTORE DATABASE NOW**.
4. **App Hosting → Environment:** Add `NEXT_PUBLIC_FIREBASE_API_KEY` (`BUILD + RUNTIME`) in Console if connecting GitHub auto-rollouts later. *(Currently deployed via clean `git archive` CLI bundle.)*

---

## Exact Plan for Tomorrow — Sprint 6 (100% Live Firestore)

Replace the remaining static `DEMO_*` / `catalog-data.ts` reads so **every** page mirrors live Firestore:

1. **Homepage (`src/app/(store)/page.tsx`) & PDP (`src/app/(store)/product/[slug]/page.tsx`)**
   - Fetch published products, prices, variants, and Firebase Storage photos live from Firestore (with fallback).
2. **Announcement Bar & Hero Banner CMS**
   - Wire `EDIT` modal in `src/components/admin/AdminMarketingClient.tsx` to Firestore `cmsBanners` (`ANNOUNCEMENT_BAR`, `HERO_MAIN`).
   - Display live banner text/CTA/image on `StoreHeader.tsx` & Homepage.
3. **Customer Account (`src/app/(store)/account/page.tsx`)**
   - Persist Saved Addresses CRUD (`users/{uid}/addresses` or array field).
   - Load signed-in user's real orders & live size exchange requests from Firestore.
4. **Admin Order Detail (`src/app/admin/orders/[orderNo]/page.tsx` + `OrderActionsClient.tsx`)**
   - Read order live from Firestore; persist `MARK PACKED`, `CREATE SHIPMENT` (courier/AWB), `SAVE NOTE`, and `INITIATE REFUND`.
5. **Admin Customers CRM (`src/app/admin/customers/page.tsx`)**
   - Load real Firestore `users` docs + wire **Credit Club Points** to `adjustCustomerPointsFs(uid, delta)`.
6. **Admin Overview (`/admin`) & Analytics (`/admin/analytics`)**
   - Compute KPIs, low-stock count, order status bars, weekly velocity chart, and category breakdown live from Firestore `orders` + `products`.
7. **After Sprint 6:**
   - **Sprint 7:** CSV exports, Journal CMS, Google Sign-In, guest `/track` page, dynamic Outfit Bundle selector.
   - **Sprint 8:** `firebase-admin` + live **Razorpay** keys (`RAZORPAY_KEY_ID`, `SECRET`, `WEBHOOK_SECRET`), atomic stock lock transaction, real Razorpay refunds, downloadable GST Invoice PDF.
   - **Sprint 9:** **Shiprocket** AWB/tracking + **Resend** emails + Phone OTP + Playwright E2E + ₹1 live UPI test & refund.

---

## Redeploy Command (CLI)
> Note: Delete empty locked local folder `C:\Users\subas\Downloads\The_Mens_Club\app` once no terminal/editor holds it. Until then, deploy from a clean `git archive` bundle (with `NEXT_PUBLIC_FIREBASE_API_KEY` appended only to the scratch `apphosting.yaml`):

```powershell
# Export clean HEAD without empty app/ folder, then run:
firebase deploy --only apphosting --project the-mens-club-clothing --non-interactive
```
