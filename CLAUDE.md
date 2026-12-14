# Zarachills Organic Blends — project guide for Claude Code

E-commerce site for a Nigerian organic functional-juice brand. Full requirements are in
`docs/PRD.md`. Read the relevant PRD section before starting each phase in `PROMPTS.md`.

## Stack

- Next.js (App Router) + TypeScript (strict) + Tailwind CSS
- Supabase: Postgres, Auth, Storage (`@supabase/ssr` for server and client helpers)
- Paystack for card payments (inline popup + server verification + webhook)
- Resend for transactional email
- Framer Motion for animation, lucide-react for icons
- Fonts via `next/font/google`: Poppins (400–800, headings) and Inter (300–700, body)
- Hosting: Netlify, deployed from GitHub (Netlify's Next.js runtime handles SSR and route handlers)
- Package manager: npm

## Commands

- `npm run dev` start locally
- `npm run build` must pass before every commit
- `npm run lint` and `npx tsc --noEmit` must pass

## Folder layout

```
app/                    routes (see PRD "Pages and requirements")
  (shop)/...            public pages
  admin/...             admin dashboard (protected)
  api/                  route handlers: orders, paystack/verify, paystack/webhook
components/             UI components, grouped by feature (layout, product, cart, checkout, admin)
lib/                    supabase clients, cart store, pricing, formatting, seo helpers
supabase/schema.sql     database schema, RLS and seed data (source of truth for tables)
public/images/          logo, hero and other static images
```

## Non-negotiable rules

1. **Never collect card numbers, expiry or CVV in our own inputs.** Card payments go through
   Paystack's popup only. Mark an order `paid` only after verifying the reference server-side
   (`GET https://api.paystack.co/transaction/verify/:reference`) or via the webhook, whose
   `x-paystack-signature` header must match an HMAC-SHA512 of the raw body with the secret key.
2. **Admin lives at `/admin`** (e.g. zarachills.com/admin), linked from the footer on every page
   and from the header for signed-in admins. Access = Supabase Auth user with
   `profiles.is_admin = true`. Check it in middleware and in every admin server action; the link
   being visible is fine because the login protects the page. No shared passwords, no
   client-side password checks.
3. **Prices and totals are computed on the server.** The order route reloads product/bundle prices
   from the database, applies the promo code and delivery fee from `settings`, and ignores any
   prices sent by the browser. Orders are inserted with the service-role key in a route handler.
4. **Secrets stay server-side.** Only `NEXT_PUBLIC_*` variables may reach the browser. Never import
   the service-role client into a client component.
5. **Clean URLs** (`/shop`, `/product/slim-rush`), no hash routing. Every page exports metadata;
   product and blog pages generate per-item title, description and Open Graph image.
6. Business values (delivery fee, bank details, WhatsApp number, delivery states, homepage stats)
   come from the `settings` table, never hard-coded.
7. Money is whole naira integers. Format with `Intl.NumberFormat('en-NG', { style: 'currency',
   currency: 'NGN', maximumFractionDigits: 0 })` → `₦3,500`.
8. Mobile first. Test every page at 375px wide.

9. **Visual match:** this is an exact rebuild of https://zarachillsorganicblends.bolt.host. Colours,
   fonts, spacing, layout, copy, images, video, logo, icons, buttons, animations and hover effects
   must match the old site. Do not redesign or "improve" anything visual. When unsure, check the
   old site's code (`reference/old-site/`).

10. Where PROMPTS.md asks for something that changes how the old site looks or behaves, the old site
    wins. The security, payment and admin-login rules still apply.

## Design tokens

Source of truth: the old site's compiled CSS (`reference/old-site/index-Bx6AMwF0.css`, Tailwind v3).
They live in the `@theme` block of `app/globals.css` (Tailwind v4). Only shades the old site uses are
defined. Class names such as `bg-secondary-500` or `text-dark-200` must keep working as on the old site.

| Token | Hex | Use |
|---|---|---|
| primary-50 | #E8F5E9 | light section tints, badge bg |
| primary-100 | #C8E6C9 | light borders, hover |
| primary-200 | #A5D6A7 | accents on dark, quote icons |
| primary-300 | #81C784 | |
| primary-400 | #66BB6A | accents on dark |
| primary-500 | #2E7D32 | brand green: buttons, links |
| primary-600 | #25702A | hover, headings accent |
| primary-700 | #1B5E20 | CTA gradient end |
| primary-900 | #0A2A0A | dark gradient tint |
| secondary-50 | #FFF8E1 | card gradient end |
| secondary-100 | #FFECB3 | badge bg |
| secondary-300 | #FFD54F | |
| secondary-400 | #FFCA28 | highlight gradient start, stats, icons |
| secondary-500 | #FFB300 | badges, stars, secondary button |
| secondary-600 | #FFA000 | secondary button hover |
| secondary-700 | #FF8F00 | badge text |
| accent-50 | #FFF3E0 | |
| accent-100 | #FFE0B2 | save badge bg |
| accent-300 | #FFB74D | |
| accent-400 | #FFA726 | |
| accent-500 | #FF6F00 | highlight gradient end, discount badge |
| accent-700 | #BF360C | save badge text |
| dark-100 | #BDBDBD | body text in dark mode |
| dark-200 | #757575 | muted text |
| dark-300 | #424242 | |
| dark-400 | #2C2C2C | |
| dark-500 | #1A1A1A | dark-mode borders, inputs |
| dark-600 | #121212 | dark sections, footer, body text, dark cards |
| dark-700 | #0A0A0A | page background in dark mode, theme-color |
| dark-800 | #050505 | footer in dark mode |
| gray-* | Tailwind v3 hex values | borders, hovers (v4 oklch grays overridden) |
| border (default) | #E5E7EB | default border colour |

Fonts: Poppins for headings (`font-heading`), Inter for body (`font-body`).

Gradients (Tailwind classes as on the old site; v3 sRGB interpolation is restored in `globals.css`):
- Hero overlay: `bg-gradient-to-r from-dark-600/90 via-dark-600/70 to-dark-600/30`
- Highlight text: `bg-gradient-to-r from-secondary-400 to-accent-500 bg-clip-text text-transparent`
- Brand bar / `.heading-gradient`: `#2E7D32 → #25702A → #FFB300`
- Cards: `bg-gradient-to-br from-primary-50 to-secondary-50`
- CTA section: `bg-gradient-to-br from-primary-500 to-primary-700`

Look and feel: dark charcoal sections alternate with white ones; pill buttons; `rounded-2xl`
cards with soft shadows; badge chips; count-up stats on scroll; fade/slide-in on scroll;
header transparent over the hero and solid after scrolling; light/dark toggle saved in
localStorage; `.container-x` = centred max-width container with responsive side padding;
`.section-pad` = `py-16 md:py-24`.

## Rendering model

Standard Next.js rendering (`cacheComponents` and `partialPrefetching` are off in `next.config.ts`).
Pick per page:

- Public catalogue pages (home, `/shop`, `/product/[slug]`, blog): `export const revalidate = 300;`
  (ISR). Fetch with a cookie-less anon client so the page can be static. Call `revalidatePath` after
  admin product/blog/settings changes.
- Anything that reads the user session (admin, account, checkout, order status) or uses
  `lib/supabase/server.ts` (`cookies()`): dynamic. Add `export const dynamic = "force-dynamic";`
  when the page would otherwise be prerendered.
- Route handlers (`app/api/*`) that touch the DB or Paystack: `export const dynamic = "force-dynamic";`.

## Environment variables

See `.env.example`. Locally they live in `.env.local` (git-ignored); on Netlify under
Site configuration → Environment variables.

## Git workflow

- Never commit or push to main directly.
- For each phase or task, create a branch from the latest main, named like
  `phase-1-home`, `fix-cart-count`, `product-images`.
- Commit on that branch with clear messages, run build + lint + typecheck, then push the branch
  and open a pull request to main with `gh pr create`. The PR description lists what changed,
  how to test it, and anything not matched or not done.
- Never merge a PR, never use `gh pr merge`, never push to main. The owner reviews and merges.
- Before starting the next task, ask the owner whether the previous PR has been merged, then
  `git checkout main && git pull` and branch from there.

## Working style

- One phase at a time from `PROMPTS.md`. Finish, run build + lint + typecheck, then commit with a
  clear message before starting the next phase.
- When something in the PRD is unclear, ask rather than invent business facts (prices, claims,
  addresses, awards).
