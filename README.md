# Perch: Sri Lankan property marketplace (Phase 1)

Next.js 15 · Tailwind v4 · Supabase · Vercel. "Perch" is a working name (the perch is Sri Lanka's land unit).

## Run it now (sample data, no setup)
```bash
npm install
npm run dev
```
Without Supabase keys the site shows 12 sample listings. Search, filters, map view, language and currency switching all work. Sign-in, posting and inquiries are saved only once Supabase is connected.

## Go live
1. Create a Supabase project. In **SQL Editor**, run `supabase/schema.sql`.
2. Copy `.env.example` to `.env.local` and paste the project URL and anon key (Project Settings → API).
3. **Authentication → URL Configuration**: set Site URL (`http://localhost:3000`, later your Vercel URL) and add `/auth/callback` redirect URLs for both.
4. Optional: **Authentication → Providers → Google** (needs a Google Cloud OAuth client).
5. Sign in once on the site, then run the `update public.profiles set role = 'admin' ...` line at the bottom of `schema.sql` with your email.
6. Push to GitHub, import into Vercel, add the same two env vars.

## What's in Phase 1
Home, search (type, category, district, price, bedrooms, keyword, near-me radius), list and map views, property pages with Google map embed, inquiries, saved properties, email-link and Google sign-in, post-a-property with photo compression and map pin, my listings, admin approvals (approve, reject, feature, verify) and inquiry inbox. English, Sinhala and Tamil for browsing; LKR/USD display; perches and acres.

## Decisions to review
- Results map uses Leaflet and OpenStreetMap tiles (free). Swap to the Google Maps JS API once the client has a key.
- USD uses a fixed rate in `src/lib/constants.ts`. Replace with a daily fetched rate.
- Sinhala and Tamil strings were drafted by AI. Have a native speaker review before launch. The post form and admin are English only for now.
- Property photos are public. Identity and ownership documents (Phase 2) must go in a private bucket.

## Phase 2
Run `supabase/phase2.sql` once in the SQL Editor (safe to re-run). It also fixes the admin Approve button.

Adds: live chat (Supabase Realtime) with an unread badge in the header, viewing requests with owner confirm/decline (they post into the chat), WhatsApp click-to-chat on listings, listing reports with an admin queue, and ID verification (private storage bucket, admin review, "ID-verified owner" badge).

Not yet: email/SMS notifications (needs a sender such as Resend), phone OTP sign-in (needs an SMS provider), AI replies, duplicate-listing detection. Chat, viewings and verification forms are English only for now.
