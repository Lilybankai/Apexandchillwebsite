# Apex & Chill Racing — Website

The official website for **Apex & Chill Racing**, a multi-platform sim racing
community running competitive **Gran Turismo 7** and **Le Mans Ultimate** leagues.

This is a ground-up rebuild of the previous WordPress/Astra site as a modern,
fast, statically-optimised **Next.js** application — with live standings, an
integrated schedule, a smarter replays gallery, a print-on-demand merch store,
and a prominent feature for our exclusive mental-health partner, **Andy's Man Club**.

---

## Tech stack

| Concern        | Choice                                            |
| -------------- | ------------------------------------------------- |
| Framework      | Next.js 15 (App Router) + React 19                |
| Language       | TypeScript (strict)                               |
| Styling        | Tailwind CSS v3 + a custom design-token system    |
| Data / DB      | Supabase (`@supabase/supabase-js`)                |
| Payments       | Stripe (`stripe`, `@stripe/stripe-js`)            |
| Icons          | `lucide-react`                                    |
| Fonts          | Oswald (display) · Barlow (body) · JetBrains Mono (data) |

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

Other scripts:

```bash
npm run build    # production build
npm run start    # serve the production build
npm run lint     # eslint (informational — not enforced during build)
```

> **Node:** 18.17+ (developed on Node 24).

## Project structure

```
app/                 # App Router routes
  layout.tsx         # Root layout: fonts, metadata, Header + Footer
  page.tsx           # Homepage
  globals.css        # Design tokens + base styles
  standings/         # Live standings (GT7 + LMU)
  schedule/          # Race calendars (GT7 + LMU)
  replays/           # YouTube replays gallery
  merch/             # Print-on-demand store
  about/  partners/  join/
  api/               # Route handlers (standings, next-race, replays, join, merch, checkout)
components/
  layout/            # Header, Footer
  ui/                # Button, Card + primitives
  home/  standings/  schedule/  replays/  merch/  partners/  join/
lib/
  utils.ts           # cn() + formatting helpers
  types.ts           # Shared domain types
  supabase.ts        # Supabase client
  api/               # Simgrid / Sim League Pro / YouTube clients
  merch/             # Tapstitch / Printify clients + cart
supabase/schema.sql  # Database schema
```

## Design system

A dark **synthwave / neon motorsport** aesthetic — deliberately *not* a generic
template. Key primitives:

- **Colour tokens** live in `app/globals.css` as space-separated RGB channels
  and are surfaced through Tailwind (`bg-base`, `text-accent`, `text-cyan`,
  `border-line`, …). The base is near-black `#0a0a12`; primary actions use an
  electric **violet→magenta** gradient (`bg-neon-primary`), **cyan** is the
  secondary neon, **hot pink** highlights, and the signature racing green
  `#00ff88` (`text-success`) is reserved for **P1 / success**. Team/flag colours
  (red, amber, blue, purple, gold) are available as `flag-*`.
- **Typography** — condensed uppercase Oswald for headings/CTAs, Barlow for
  body, and **JetBrains Mono reserved for numeric data** (positions, points,
  lap times) via the `.tabular` helper, so data reads like a live pit wall.
- **Primitives** — `Button` (`variant`, `size`, `clip`, renders `<a>`/`<button>`),
  `Card` (`variant`, `clip`, `interactive`) + `CardHeader`/`CardBody`,
  `Marquee` (reusable neon ticker strip), and `ApexChevron` (placeholder logo).
- Helpers: `.container-rail`, `.kicker`, `.chip`, `.glass`, `.text-gradient`,
  `.clip-corner`.

Use `cn(...)` from `@/lib/utils` to compose classes. Import paths use the
`@/*` alias mapped to the project root.

## Setup & Integrations (operator guide)

Everything here is optional. **The site runs out-of-the-box on graceful *sample*
data** — every integration falls back to bundled placeholder content until you
supply credentials, and switching to live data needs **no code changes**. Each
data section shows a "sample data" chip while it's on the fallback so the
"waiting for live data" state stays honest.

### 1. Create your env file

```bash
cp .env.example .env.local
```

Fill in only the keys you have. `.env*.local` is git-ignored — **never commit
secrets.**

### 2. Keys grouped by system

**SimGrid (GridOS) — LMU + Midweek Endurance standings, schedule + next race**
| Variable | Notes |
| --- | --- |
| `SIMGRID_API_KEY` | API token — thesimgrid.com → **My Communities ▸ Developers ▸ API token**. |
| `SIMGRID_API_BASE_URL` | Defaults to `https://www.thesimgrid.com/api/v1`. |
| `SIMGRID_LMU_CHAMPIONSHIP_ID` | Championship id for the LMU (Sunday) season. It's the number in the championship URL, e.g. `thesimgrid.com/championships/24215` → `24215`. |
| `SIMGRID_THURSDAY_CHAMPIONSHIP_ID` | Championship id for the **Midweek Endurance** (Thursday) league. Overridden by `lib/seasons.ts` when that file sets one (it does: Season 2, `28052`). |
| `SIMGRID_GT7_CHAMPIONSHIP_ID` | Championship id for the **GT7** league once it runs on SimGrid. While unset (and absent from `lib/seasons.ts`), GT7 keeps reading Sim League Pro. |

> **Adding the Thursday (Midweek Endurance) league:** it's a config-only step —
> paste the Thursday championship's numeric id into `SIMGRID_THURSDAY_CHAMPIONSHIP_ID`
> in `.env.local` and redeploy. The league then appears automatically across the
> Standings tabs, the Schedule toggle, the homepage (mini-standings + next-race
> banner), and the Join form, pulling live from the same SimGrid API. Until the id
> is set the league is hidden — nothing shows as empty or "sample".
>
> **Starting a new season:** edit `lib/seasons.ts`. Add the finished season's
> class champions to `PAST_CHAMPIONS` (they appear under "Past champions" on
> /standings) and put the new championship id in `CURRENT_SIMGRID_CHAMPIONSHIPS`.
> An id there wins over the env var. Until the new season's first round is
> scored, its standings say it hasn't raced yet instead of showing sample data.
>
> **Adding *any* further SimGrid league:** add a new id env var, expose it in
> `lib/env.ts` (`simgrid.championships`), add the league to the `League` union +
> `LEAGUE_LABELS` in `lib/types.ts`, register it in `activeLeagues()`
> (`lib/leagues.ts`), and add a thin wrapper in `lib/api/simgrid.ts` (copy the
> `fetchThursday*` trio). Everything else is already league-generic.

**Sim League Pro — GT7 standings + next race**
| Variable | Notes |
| --- | --- |
| `SIMLEAGUEPRO_API_KEY` | API key. |
| `SIMLEAGUEPRO_API_BASE_URL` | Defaults to `https://api.simleague.pro`. |
| `SIMLEAGUEPRO_GT7_LEAGUE_ID` | League id for the current GT7 season. |
| `SIMLEAGUEPRO_GT7_SEASON_ID` | Optional — pins a season; defaults to active. |

**YouTube Data API v3 — replays gallery**
| Variable | Notes |
| --- | --- |
| `YOUTUBE_API_KEY` | The only value you must supply (Google Cloud → Credentials). |
| `YOUTUBE_CHANNEL_ID` | Defaults to Apex & Chill's channel. |
| `YOUTUBE_UPLOADS_PLAYLIST_ID` | Single playlist to pull replays from. Accepts a bare id **or** a pasted playlist/share URL (the `list=` id is extracted for you). Blank = the channel's uploads. |
| `YOUTUBE_PLAYLISTS` | Show **several** playlists as separate sections on the Replays page. Comma-separated; each entry is `Heading \| url-or-id` (the `Heading \|` is optional — without it the playlist's own YouTube title is used). Supersedes `YOUTUBE_UPLOADS_PLAYLIST_ID` when set. |

> **Finding a playlist id:** open the playlist on YouTube and copy the `list=` value from the URL (e.g. `.../playlist?list=PLxxxx` → `PLxxxx`). You can also paste the whole URL — it's parsed automatically. Example of two sections:
> `YOUTUBE_PLAYLISTS=GT7 League | PLaaaa, LMU League | PLbbbb`

**Supabase — join submissions + optional cached standings**
| Variable | Notes |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL (public). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key (public, browser-safe). |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** — never expose to the client. |

**Merch — Tapstitch + Printify (print-on-demand)**
| Variable | Notes |
| --- | --- |
| `TAPSTITCH_API_KEY` / `TAPSTITCH_STORE_ID` | Unused; Tapstitch has no API. Its orders are placed by hand from `/admin`. |
| `PRINTIFY_API_KEY` | Printify Personal Access Token (Account → Connections). |
| `PRINTIFY_SHOP_ID` | Numeric shop id (from `GET /v1/shops.json`). Required. |
| `PRINTIFY_AUTO_CONFIRM` | `true` = webhook sends Printify orders to production automatically; unset/`false` = create orders to review and send yourself. |

**Stripe — checkout**
| Variable | Notes |
| --- | --- |
| `STRIPE_SECRET_KEY` | Server-side Stripe key. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Client publishable key. |
| `STRIPE_WEBHOOK_SECRET` | Verifies incoming Stripe webhooks. |

### 3. The store

**Products and stock** live in Supabase and are managed at `/admin/products`: photos,
options, prices, stock, features, specs, FAQs and Apex AIO tie-ins. The Printify
catalogue and the hand-coded Tapstitch list still show alongside them, until a product
with the same web address exists in `/admin`, which then replaces it. "Move merch here"
on the products page copies the Tapstitch list across.

**Checkout** is Stripe-hosted. Prices and stock are checked on the server. Delivery is
the highest rate among the basket's items (`lib/merch/shipping.ts`).

**Stripe webhook:** register `https://<your-domain>/api/webhooks/stripe` for
`checkout.session.completed`, `checkout.session.async_payment_succeeded` and
`charge.refunded`. A paid order is saved, its stock comes off in the same database
transaction, the operator and customer are emailed, and any Printify items go to
Printify (as drafts unless `PRINTIFY_AUTO_CONFIRM=true`). If saving fails, the operator
is emailed straight away and Stripe retries.

**Orders** are worked through at `/admin`: status, courier, tracking number, and an
optional email to the customer. Customers follow theirs at `/orders/track`. Customer
emails need `ORDER_EMAIL_FROM` on a domain verified in Resend; until then only the
operator is emailed.

**Google Merchant Center:** add `https://<your-domain>/google-products.xml` as a
scheduled product file. Drafts, coming-soon items and anything with "List on Google"
unticked are left out.

### 4. Apply the database schema

Once Supabase is configured, apply the schema (join submissions, cached
standings, replays cache) via the Supabase SQL editor or CLI:

```bash
# e.g. with the Supabase CLI / psql against your project
psql "$SUPABASE_DB_URL" -f supabase/schema.sql
psql "$SUPABASE_DB_URL" -f supabase/migrations/20261231_store.sql   # products, stock, tracking
```

## Build notes

- TypeScript type-checking runs during `next build` and **is** enforced.
- ESLint does **not** fail the production build (`eslint.ignoreDuringBuilds`)
  to keep a multi-author scaffold shippable; run `npm run lint` locally.

---

_Built by the Apex & Chill team. Clean racing. Real community._
