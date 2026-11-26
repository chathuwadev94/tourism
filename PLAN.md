# Sri Lanka Tours Website: Project Plan

## 0. Decisions & status (updated 2026-11-26)

**Decided**
- Payments: **not at launch**. Enquiry/quote flow first; PayHere/Stripe deposits in a later phase (Enquiry → Booking).
- Languages: **English, French, German, Hindi** (URL prefixes `/`, `/fr`, `/de`, `/hi`, with hreflang).
- No design or domain yet. The UI uses placeholder design tokens (`src/app/(frontend)/styles.css`), and the site runs on the Vercel URL until a domain is bought.
- Versions in use: **Next.js 16**, Payload 3.94, Postgres (Neon in production), **Vercel Blob** for media (simpler than Cloudinary; next/image does AVIF/WebP).
- Packages are booked as-is or via the tailor-made request form. Customer-editable itineraries are not in scope.
- Reviews: moderated, submitted with name + email (no login at launch). Google login can be added later if spam or trust requires it.

**Built (Phase 0–3 foundation)**: see README.md
- CMS: tours (draft/publish, day-by-day itinerary, gallery, video, price tiers, FAQs), trip types, destinations, reviews (moderation and automatic ratings), enquiries (with UTM attribution), pages, site settings, all translatable.
- Website: home, tour listing with filters, trip-type landing pages, tour detail, destinations, tailor-made, contact, CMS pages, localized 404.
- SEO: static generation + on-publish revalidation, canonical/hreflang, OG/Twitter, JSON-LD (TravelAgency, TouristTrip+Product with ratings, Breadcrumb, FAQ, ItemList, TouristDestination), sitemap with alternates, robots, previews set to noindex.
- Tracking: GTM + Consent Mode v2 banner, typed dataLayer events (GA4 ecommerce + `generate_lead`), UTM/gclid/fbclid attribution, Vercel Analytics + Speed Insights.
- Performance: see the README "Performance decisions" section.
- Tests: Playwright e2e smoke tests (pages, forms, filters, languages, consent).

**Next**
1. Design (brand, logo, colours, typography), then apply it to the design tokens and components.
2. Real content and photos, plus FR/DE/HI translations of the CMS content.
3. Vercel project + Neon + Blob + Resend + GTM container setup.
4. Privacy policy & terms (placeholders exist), then launch on a custom domain and Search Console.
5. Phase 2: online deposits, blog, itinerary route map, server-side conversions (Meta CAPI).

## 1. Goals

- Show tour packages that **we define** (multi-day itineraries, photos, videos, prices).
- Let visitors browse by trip type, pick a full trip, and send a booking or quote request.
- Let travellers leave **reviews** after logging in. Reviews go live only after we approve them.
- Rank well in search (**SEO**). Measure everything with **GTM, GA4 and ad pixels**.
- Host on **Vercel**.

What competing sites have, and what we copy: tour operators in Sri Lanka and marketplaces such as Viator and GetYourGuide all use the same pattern. They have a listing page with filters, then a tour page with a gallery, a day-by-day itinerary, a route map, what's included and excluded, prices, reviews and a clear "Enquire / Book" button. Many also have a floating WhatsApp button. Local operators mostly take bookings as **enquiries first, payment later**.

---

## 2. Tech stack (recommended)

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | Pages are built on the server (SSG/ISR), which is best for SEO. It runs natively on Vercel. |
| Admin / CMS | **Payload CMS 3** (runs *inside* the Next.js app) | We get an admin panel at `/admin` without building one, for tours, itineraries, media, reviews and SEO fields. It is free and self-hosted on Vercel. |
| Database | **PostgreSQL on Neon** (Vercel Marketplace integration) | Tour data is relational: tours have days, days have destinations, reviews belong to tours. Postgres handles filters, sorting and average ratings easily. Neon is serverless and has a free tier. |
| Media | **Cloudinary** (images and short videos) + YouTube/Vimeo embeds for long videos | Resizes and converts images to WebP/AVIF automatically and streams video. Payload has a Cloudinary storage adapter. Vercel Blob is a simpler alternative if videos are rare. |
| Styling/UI | Tailwind CSS + shadcn/ui | Fast to build with and accessible. |
| Traveller auth | Payload `customers` collection + Google login (Auth.js) | Needed so only real users can write reviews. |
| Email | Resend + React Email | Sends booking request confirmations and alerts the admin. |
| Maps | Mapbox or Google Maps (static map + interactive route) | Shows the route of each itinerary. |
| Payments (phase 2) | **PayHere** (Sri Lankan gateway, LKR) and/or **Stripe** (international cards) | For deposits. |
| i18n (optional) | next-intl | Adds DE, FR and other languages if needed. Those are big source markets for Sri Lanka. |
| Analytics | GTM → GA4, Meta Pixel, Google Ads; Vercel Analytics + Speed Insights; Microsoft Clarity | See section 6. |

### Why not Firebase?
Firebase works, but it is a weaker fit here:
- Firestore cannot do flexible filtering and sorting (price + duration + type + rating) without many hand-made indexes. It also has no joins, and average ratings would have to be calculated by hand.
- There is **no admin UI**, so we would have to build one ourselves for tours, itineraries and review moderation.
- Payload + Postgres gives us the admin panel, image handling, drafts and previews, and per-page SEO fields from day one.

**Alternative if the team prefers a hosted backend:** use Supabase (Postgres + Auth + Storage) with our own admin pages. It means more custom work but the same database model.

---

## 3. Features

### Public site
1. **Home page:** hero video, featured tours, trip types, top destinations, latest reviews, trust badges, newsletter signup.
2. **Tours listing** (`/tours`): filter by trip type, duration, price range, destination and rating. Sort by popularity, price or duration. Filters are kept in the URL so filtered views can be shared and indexed.
3. **Trip type pages** (`/tours/type/wildlife-safari`): Cultural Triangle, Wildlife & Safari, Beach, Hill Country & Tea, Adventure, Honeymoon, Ayurveda & Wellness, Round tours, Day tours.
4. **Tour detail page** (`/tours/[slug]`):
   - Photo gallery (lightbox) and video
   - Overview, highlights, duration, starting price, group size
   - **Day-by-day itinerary** (accordion), each day with destinations, activities, hotel, meals and photos
   - Route map
   - Included and not included, FAQs
   - Price tiers (per person by group size or hotel category), plus a seasonal note
   - Reviews with average rating
   - Sticky **"Book this trip" / "Request a quote"** box and a WhatsApp button
   - Related tours
5. **Destinations** (`/destinations/[slug]`): Sigiriya, Kandy, Ella, Galle, Yala and others, each with its guide text, gallery and the tours that visit it. These pages are strong for SEO.
6. **Booking / enquiry flow:** pick a tour, then dates, number of travellers, hotel category and contact details. We get the request, it is saved in the database and both sides receive an email. Phase 2 adds a deposit payment.
7. **Tailor-made trip request:** a form where the traveller chooses destinations and interests and we reply with a custom itinerary.
8. **Reviews:** a logged-in traveller gives a 1–5 star rating, a title, text, travel date and optional photos. The review is **pending** until an admin approves it. The tour's average rating and review count update automatically.
9. **Blog / travel guide** (`/blog`): content for SEO, for example "Best time to visit Sri Lanka" or "Sri Lanka visa guide".
10. About, Contact, FAQ, Privacy, Terms and Cookie policy pages.
11. **Account area:** my enquiries and bookings, my reviews.

### Admin (Payload at `/admin`)
- Manage tours, itineraries (days), destinations, trip types, media library, blog posts, FAQs and pages.
- Save drafts and preview a tour before publishing.
- Approve or reject reviews and reply to them.
- See enquiries and bookings with status (new → quoted → confirmed → completed), plus the UTM source they came from.
- Edit the SEO fields of every document (meta title, description, OG image, noindex).
- Roles: `admin` and `editor`.

---

## 4. Data model

```
Tour
  title, slug, status(draft/published), tripTypes[] → TripType,
  summary, description(richtext), highlights[], durationDays, durationNights,
  startingPrice, currency, priceTiers[{label, pricePerPerson, minPax, maxPax}],
  gallery[] → Media, heroVideo → Media | videoUrl, routeMap(geojson/points),
  itinerary[] → ItineraryDay (ordered),
  inclusions[], exclusions[], faqs[], destinations[] → Destination,
  featured, ratingAverage, ratingCount (denormalised), seo{...}

ItineraryDay (array field inside Tour, or its own collection if days are reused)
  dayNumber, title, description, destinations[] → Destination,
  activities[], accommodation, meals{breakfast,lunch,dinner}, images[] → Media

TripType      name, slug, description, image, seo
Destination   name, slug, region, description, location{lat,lng}, gallery, seo
Media         file (Cloudinary), alt (required, for SEO and accessibility), caption, type(image/video)
Review        tour → Tour, customer → Customer, rating(1-5), title, body,
              travelDate, photos[], status(pending/approved/rejected), adminReply
Customer      name, email, avatar, provider(google/email)
Enquiry       tour → Tour | null (tailor-made), name, email, phone, country,
              travelDate, adults, children, hotelCategory, message,
              status, utm{source,medium,campaign,gclid,fbclid}, createdAt
Booking (P2)  enquiry → Enquiry, amount, deposit, paymentProvider, paymentStatus
Post          blog post (title, slug, content, cover, author, tags, seo)
Users         admin and editor accounts (Payload auth)
```

---

## 5. SEO plan

- **Rendering:** tour, destination and blog pages are pre-rendered (SSG) and refreshed on demand with ISR (`revalidateTag`). When an editor publishes in Payload, the page refreshes within seconds.
- **Metadata:** `generateMetadata` on every route, filled from the CMS SEO fields, with canonical URLs and Open Graph and Twitter cards. OG images are generated automatically with `next/og`.
- **Structured data (JSON-LD):**
  - `TravelAgency` / `Organization` with logo and contact details (site-wide)
  - `TouristTrip` with `itinerary`, plus `Offer` for prices on tour pages
  - `AggregateRating` + `Review` on tours that have approved reviews (only real, moderated reviews)
  - `BreadcrumbList`, `FAQPage`, `Article` (blog), `TouristDestination`
- **Technical:** `app/sitemap.ts` (built from the database), `app/robots.ts`, clean slugs, `next/image` with required alt text, good Core Web Vitals (LCP image priority, font loading through `next/font`), and 301 redirects managed in the CMS for changed slugs.
- **Content:** a destination page and blog guides for each main keyword cluster ("Sri Lanka tour packages", "7 day Sri Lanka itinerary", "Yala safari tour"…). Tours and destinations link to each other.
- **Multilingual (optional):** `/de`, `/fr` routes with `hreflang`.
- **Tools:** Google Search Console + Bing Webmaster, submit the sitemap, Google Business Profile.

---

## 6. Tracking: GTM, GA4, ads

**Setup**
- Load GTM with `@next/third-parties/google` (`<GoogleTagManager gtmId=… />`) in the root layout.
- Configure GA4, Meta Pixel, Google Ads conversion, TikTok (optional) and Microsoft Clarity as tags **inside GTM**, so marketing can change them without a code release.
- **Consent Mode v2** with a cookie banner (for example CookieYes or a custom banner) is required for EU and UK visitors. Tags stay blocked until the visitor consents.
- Vercel Analytics + Speed Insights for performance.

**dataLayer events (a typed `track()` helper)**

| Event | When |
|---|---|
| `view_item_list` | Tours listing or trip type page viewed (with filters) |
| `select_item` | Tour card clicked |
| `view_item` | Tour detail viewed (id, name, price, type) |
| `begin_checkout` | Booking or enquiry form opened |
| `generate_lead` | **Enquiry submitted** (main conversion) |
| `purchase` | Deposit paid (phase 2) |
| `sign_up` / `login` | Traveller account |
| `submit_review` | Review submitted |
| `whatsapp_click`, `phone_click`, `email_click` | Contact clicks |
| `video_start` / `video_complete` | Tour video |
| `newsletter_signup`, `search` | Other interactions |

**Attribution**
- Save the UTM parameters, `gclid` and `fbclid` from the first visit in a cookie, and store them on every Enquiry so we know which channel brings bookings.
- Optional server-side conversions: Meta Conversions API and GA4 Measurement Protocol, sent from the enquiry API route. These are more reliable when ad blockers are present.

---

## 7. Project structure

```
src/
  app/
    (site)/                 public website
      page.tsx              home
      tours/page.tsx        listing + filters
      tours/[slug]/page.tsx tour detail
      tours/type/[slug]/
      destinations/[slug]/
      blog/[slug]/
      tailor-made/ contact/ about/ account/
      sitemap.ts robots.ts
    (payload)/admin/...     Payload admin (auto-generated)
    api/                    enquiry, reviews, revalidate, webhooks
  collections/              Payload collections (Tours, Destinations, Reviews…)
  components/               UI (TourCard, Gallery, ItineraryAccordion, ReviewForm…)
  lib/                      seo/jsonld.ts, analytics/track.ts, utm.ts, email/
payload.config.ts
```

---

## 8. Deployment (Vercel)

- GitHub repo → Vercel project. Every pull request gets its own **preview deployment**, and `main` deploys to production.
- Add Neon Postgres through the Vercel Marketplace, which sets `DATABASE_URL` automatically. Use a separate database branch for previews.
- Environment variables: `PAYLOAD_SECRET`, `DATABASE_URL`, `CLOUDINARY_*`, `RESEND_API_KEY`, `NEXT_PUBLIC_GTM_ID`, `AUTH_GOOGLE_*`, `NEXT_PUBLIC_SITE_URL`.
- Custom domain with automatic HTTPS. Redirect `www` and the apex domain to one canonical host.
- Payload migrations run during the build step.
- Optional Vercel Cron jobs, for example a "please review your trip" email sent after the travel date.

---

## 9. Phases and timeline (estimate for 1–2 developers)

| Phase | Scope | Time |
|---|---|---|
| **0. Setup** | Repo, Next.js + Payload + Neon + Cloudinary, Vercel preview, design system | 1 week |
| **1. Content & tours (MVP)** | Collections, admin, home, tours listing + filters, tour detail with itinerary, gallery and video, destinations | 2–3 weeks |
| **2. Enquiries & reviews** | Booking/enquiry and tailor-made forms, emails, Google login, reviews + moderation + ratings | 1–2 weeks |
| **3. SEO & tracking** | Metadata, JSON-LD, sitemap, GTM + consent + dataLayer events, UTM attribution, Search Console | 1 week |
| **4. Launch** | Content entry, performance and accessibility pass (Lighthouse 90+), QA, domain go-live | 1 week |
| **5. Post-launch** | Online deposits (PayHere/Stripe), blog growth, multilingual, server-side conversions | ongoing |

**MVP launch is in about 6–8 weeks.**

---

## 10. Open questions

1. Should bookings be **enquiry only** at launch, or do we take online payments from day one? If payments, PayHere, Stripe or both?
2. Which languages: English only, or also German, French and others?
3. Do we have brand assets and a design, or do we design from scratch?
4. Videos: short clips we host ourselves, or YouTube links?
5. Can travellers *customise* a package (add or remove days), or only book it as is plus send a tailor-made request?
6. Domain name, and existing GA4/GTM/Meta accounts?
