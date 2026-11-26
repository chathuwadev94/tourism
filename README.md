# Lanka Tours: Sri Lanka tourism website

Next.js 16 (App Router) + Payload CMS 3 (admin inside the same app) + PostgreSQL, deployed on Vercel.
Languages: **English, French, German, Hindi**. Full project plan: [PLAN.md](PLAN.md).

## Quick start (local)

Requirements: Node **24.22+** (`nvm use`, see `.nvmrc`), pnpm 10 (`corepack enable`), Docker.

```bash
cp .env.example .env           # then set PAYLOAD_SECRET (openssl rand -hex 32)
pnpm install
pnpm db:up                     # Postgres in Docker on port 54329
SEED_ADMIN_PASSWORD='choose-one' pnpm seed   # sample tours, destinations, reviews, pages
pnpm dev                       # http://localhost:3000  ·  admin: http://localhost:3000/admin
```

Seed admin login: `admin@example.com` + the password you passed (change it after first login).
`pnpm seed:fresh` wipes the content and seeds again.

## Scripts

| Script | What it does |
|---|---|
| `pnpm dev` | Dev server (DB schema auto-syncs in dev) |
| `pnpm build` / `pnpm start` | Production build / server |
| `pnpm build:vercel` | `payload migrate` then build (used by Vercel, see `vercel.json`) |
| `pnpm migrate:create <name>` | **Run after every collection/field change** and commit the file in `src/migrations` |
| `pnpm generate:types` | Regenerate `src/payload-types.ts` after schema changes |
| `pnpm typecheck` / `pnpm lint` | TypeScript / ESLint |
| `pnpm test:e2e` | Playwright smoke tests (needs seeded DB). Against a running build: `E2E_BASE_URL=http://localhost:3100 pnpm test:e2e` |

## Project structure

```
src/
  app/
    (frontend)/[locale]/     public site, one folder per route (/, /tours, /tours/[slug],
                             /tours/type/[slug], /destinations, /tailor-made, /contact, /[slug] pages)
    (payload)/               Payload admin + REST/GraphQL API (generated, don't edit)
    sitemap.ts, robots.ts    SEO files
  collections/               CMS schema: Tours, TripTypes, Destinations, Reviews, Enquiries, Pages, Media, Users
  globals/SiteSettings.ts    contact details, WhatsApp, hero image/video, social links
  access/ hooks/ fields/     access rules, cache revalidation hooks, shared fields (slug)
  components/
    analytics/               GTM + Consent Mode v2, consent banner, dataLayer listener
    media/                   CmsImage (next/image), HeroVideo, YouTubeFacade, VideoPlayer, Gallery/Lightbox
    tour/ forms/ layout/ ui/ seo/
  lib/
    data/                    cached, server-only data access (unstable_cache + tags)
    actions/                 server actions: enquiry + review (Zod validation, anti-spam)
    seo/                     metadata (canonical/hreflang/OG) + JSON-LD builders
    analytics/               typed dataLayer events, UTM attribution cookie
  i18n/ messages/            next-intl routing + UI translations (en, fr, de, hi)
  migrations/                committed DB migrations (production)
  seed/                      development seed data
  proxy.ts                   locale routing (Next 16 "proxy" = middleware)
```

## How content works (admin)

- **Tours** have tabs: Overview, Media (hero, gallery, video), Itinerary (day by day), Pricing & details, SEO.
  Tours support **drafts**: save a draft, then publish.
- **Translations:** use the language switcher at the top of each document. Fields left empty fall back to English.
- **Pages (Directus-style page builder):** *Website → Pages*. Every page, including the home page (slug `home`),
  is a list of blocks: Hero slider, Best destinations, Special offers, Tours, Trip types, Why travel with us,
  Reviews, Call-to-action banner, Text. **Add Block** shows visual thumbnails; **drag** blocks to reorder; tick
  *Hide this block* to switch one off. The **live preview** pane (eye icon) shows the page next to the form and
  updates as you type (drafts autosave), with mobile/tablet/desktop sizes. Visitors only see a page after **Publish**.
  New pages are available at `/{slug}` in all 4 languages. Code: `src/blocks/config.ts` (CMS fields),
  `src/components/blocks/*` (one component per block), `src/app/(frontend)/preview` (draft preview).
- **Design (colours & fonts):** *Website → Site settings → Design*. Primary green, sea accent, sand, deep ocean,
  background and text colours (colour pickers), heading/body/script fonts, corner style and scroll animations.
  Saved values become CSS variables on `<html>`, and all Tailwind colour scales (`primary-*`, `sea-*`, `sand-*`, `deep`)
  derive from them (`src/app/(frontend)/styles.css`), so no rebuild is needed. Only the selected fonts are downloaded
  (`src/app/(frontend)/fonts.ts`). Block headings support `*word*` to colour a word; blocks have a small label
  ("eyebrow") and a *Deep ocean (dark)* background.
- **Admin look:** Directus-inspired theme in `src/app/(payload)/custom.scss`, logo in `src/components/admin/Logo.tsx`,
  content dashboard with live counts in `src/components/admin/Dashboard.tsx`.
- **Hero slider block:** each slide = image (required) + optional video, title, subtitle, button. Videos play on
  desktop only (phones and slow connections see the image). Fill in the **Credit** field on media for Creative
  Commons photos; it is shown on the slide.
- **Offers** (*Tours → Offers*): badge, image, linked tour, start and end dates. They disappear automatically after the end date.
  The offers block shows all active offers, or only the ones you pick.
- Local dev note: after publishing, the dev server (`pnpm dev`) can show the previous version on the first
  reload. Production updates immediately.
- **Reviews** from the website arrive as *Pending*. Set them to *Approved* to publish; the tour's star rating updates automatically.
- **Enquiries** show the travel details plus the marketing source (UTM / gclid / fbclid) in the sidebar.
- Publishing anything refreshes the affected pages within seconds (cache tags). No redeploy is needed.

## Performance decisions

- Pages are **statically generated** (every tour/destination × 4 languages) and refreshed on publish.
- Images: `next/image` → AVIF/WebP, responsive `sizes`, lazy by default, blur placeholder generated at upload,
  admin focal point respected. Only the hero image of a page is preloaded.
- Video: background hero video loads **after idle, desktop only**, never with Data Saver / reduced motion.
  Uploaded clips use `preload="none"`. YouTube uses a click-to-load facade (`youtube-nocookie`).
- JavaScript: Server Components by default; the menu, itinerary and FAQ use native `<details>` (no JS);
  the lightbox and review form are **code-split** and load on demand; only client-needed translations are sent.
- Fonts self-hosted via `next/font`; the Devanagari font loads only on Hindi pages.
- Vercel Speed Insights reports real-user Core Web Vitals.

## Tracking (GTM)

Set `NEXT_PUBLIC_GTM_ID`. Consent Mode v2 defaults to *denied* until the visitor accepts the banner.
Configure GA4 / Meta Pixel / Google Ads **inside GTM** using these dataLayer events:

| Event | When |
|---|---|
| `view_item_list`, `select_item` | Tour lists viewed / tour card clicked (GA4 ecommerce format) |
| `view_item` | Tour page viewed |
| `begin_checkout` | First interaction with the booking form |
| `generate_lead` | **Enquiry submitted (main conversion)**: `lead_type`, `value`, `tour_id` |
| `submit_review`, `video_start`, `filter_tours` | Engagement |
| `contact_click` | WhatsApp / phone / email clicks (`method`, `location`) |
| `consent_update` | Visitor saved a cookie choice |

## Deploying to Vercel

**Live:** https://lanka-tours.vercel.app (Vercel project `lanka-tours`, GitHub `chathuwadev94/tourism`).

- Every push to `main` deploys production automatically; other branches get preview URLs (always `noindex`).
- Build = `pnpm build:vercel` → `payload migrate` (applies committed migrations) → `next build`.
- Services (Vercel → Storage): Neon Postgres `lanka-tours-db` and Blob store `lanka-tours-media`, both in Frankfurt
  (`fra1`, same region as the functions, see `vercel.json`).
- Env vars on Vercel: `DATABASE_URL` (Neon), `BLOB_READ_WRITE_TOKEN` (Blob), `PAYLOAD_SECRET` (sensitive),
  `NEXT_PUBLIC_SITE_NAME`. Add later: `NEXT_PUBLIC_GTM_ID`, `RESEND_API_KEY`, `EMAIL_FROM`, `ENQUIRY_NOTIFY_EMAIL`,
  `GOOGLE_SITE_VERIFICATION`.
- `NEXT_PUBLIC_SITE_URL` is intentionally unset: canonical URLs/sitemap use Vercel's production domain and follow a
  custom domain automatically once it is set as primary (Project → Domains).

**Schema changes:** change collections/blocks → `pnpm migrate:create <name>` locally → commit the migration → push.

**Running scripts against production** (e.g. seeding) — never put production values in `.env`/`.env.local`:

```bash
vercel env pull .env.vercel --environment=production   # git- and vercel-ignored
( set -a; source .env.vercel; set +a; unset VERCEL_OIDC_TOKEN
  NODE_ENV=production DATABASE_URL="$DATABASE_URL_UNPOOLED" PAYLOAD_SECRET=x pnpm payload migrate )
```

`NODE_ENV=production` is required: in development mode Payload auto-syncs the schema ("push") and marks the
database, which would make later `payload migrate` runs stop at an interactive prompt.
