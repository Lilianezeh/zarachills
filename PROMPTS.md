# Build prompts for Claude Code

Paste one prompt at a time into Claude Code from the project folder. Wait for each phase to
finish, check it in the browser (`npm run dev`), then commit and push before the next one.
CLAUDE.md is loaded automatically, so the prompts stay short.

---

## Phase 0 — Set up

```
Create a new Next.js app (App Router, TypeScript, Tailwind, ESLint, src dir: no, import alias @/*).
This folder already has files, so scaffold it in a temporary folder and move everything in here,
merging .gitignore. Keep the existing CLAUDE.md, PROMPTS.md, docs/, supabase/, netlify.toml and
.env.example. Install @supabase/supabase-js @supabase/ssr framer-motion lucide-react resend zod.
Set up Poppins + Inter with next/font, the design tokens and gradients from CLAUDE.md, the
.container-x and .section-pad utilities, and light/dark mode (class strategy, saved in
localStorage, no flash on load). Create lib/supabase/server.ts, lib/supabase/client.ts and
lib/supabase/admin.ts (service role, server only). Add .env.local to .gitignore.
Run build, lint and typecheck.
```

## Phase 1 — Layout and home page

```
Read docs/PRD.md sections "Pages and requirements" (Global layout), "Design system" and
"Content and seed data" (Homepage copy). Build:
- Header: logo (public/images/logo.png, fallback text "Zarachills / ORGANIC BLENDS"), nav links
  Home, Shop, Find Your Blend, Bundles, About, Blog, Wholesale, Contact; theme toggle, search,
  wishlist and cart icons with live counts, Shop Now button, mobile menu. Transparent over the hero,
  solid after scroll.
- Footer with Shop / Company / Support / Contact columns, socials, legal links, copyright.
  The Support column ends with an "Admin" link to /admin (it shows a 404 until phase 5
  builds the admin).
- Floating WhatsApp "Chat with us" button using settings.whatsapp_number.
- Home page sections in this order: hero (eyebrow, two-line headline with gradient second line,
  subtext, Shop Now + Find Your Blend), goal chips row linking to /shop?goal=..., "Why Zarachills"
  4 cards, image band "Pure Nutrition, Beautifully Crafted", featured blends (4 products from the
  database), count-up stats from settings.stats, testimonials (3), bundles preview (2), CTA band,
  ONE newsletter block that inserts into newsletter_subscribers.
Fetch data on the server from Supabase. Use placeholder images in public/images until real ones
are added. Make it look like a premium wellness brand, mobile first.
```

## Phase 2 — Shop, product, bundles, quiz

```
Read docs/PRD.md "Pages and requirements" rows for /shop, /product/:slug, /bundles and
/find-blend, plus "Content and seed data". Build:
- /shop: goal tabs synced with ?goal=, sort (Featured, Price low-high, high-low, Name A-Z),
  product count, responsive grid. ProductCard: image, badge, discount %, rating + review count
  from approved reviews (hide when zero), name, tagline, price + strikethrough, wishlist and
  add-to-cart buttons. Never render a stray "0".
- /product/[slug]: breadcrumb, gallery image, badge, "Save ₦X", rating, price, quantity stepper,
  Add to Cart, Wishlist, Share (Web Share API with copy-link fallback), trust row, tabs
  Description / Ingredients / Nutrition / Benefits (hide empty tabs), "You May Also Like" from the
  same goal, record recently viewed. generateMetadata + Product JSON-LD. generateStaticParams.
- /bundles: bundle cards with "Includes" list from bundle_items, prices, "Save ₦X",
  Add Bundle to Cart, quiz CTA.
- /find-blend: the 3-question quiz from the PRD with progress bar and Back. Scoring: Q1 picks the
  primary blend; Q3 adds a second blend when different; "Very active" or "Athlete" adds Revive+
  (or AquaFuel if Revive+ is already chosen). Show 1–3 blends plus the bundle that best matches,
  with Add to Cart, Retake Quiz and Browse All Blends. Put scoring in lib/quiz.ts with unit tests.
```

## Phase 3 — Cart, checkout, payments, orders

```
Read docs/PRD.md "Commerce". Build:
- Cart store (React context + localStorage key zarachills_cart) holding products and bundles,
  plus wishlist and recently viewed. Toast on add.
- /cart: line items with quantity, remove, Clear Cart, Continue Shopping, promo code field
  (validated by a server action, error messages as in the PRD), summary with Subtotal, Discount,
  Delivery "Calculated at checkout", Total. No promo-code hints on the page.
- /checkout: contact fields, Home Delivery (fee from settings) or Pickup (free, show
  settings.pickup_address), address + state (from settings.delivery_states), preferred date and
  time slot, payment method Card / Bank Transfer / Cash on Delivery, order notes, live summary.
  Validate with zod on client and server.
- POST /api/orders: recompute everything on the server, insert orders + order_items with the
  service role, return order id and number.
- Card: open Paystack inline popup with the order total and order_number as reference;
  on success call /api/paystack/verify which verifies with Paystack and marks payment_status paid.
  Add /api/paystack/webhook (verify x-paystack-signature HMAC-SHA512 over the raw body) handling
  charge.success idempotently.
- Bank transfer: show bank details from settings with copy buttons, optional reference, proof
  upload to the payment-proofs bucket (JPEG/PNG/WebP, max 10 MB), then open WhatsApp with the
  order summary pre-filled.
- Cash on delivery: place order directly.
- Emails with Resend: customer confirmation and owner alert (ORDER_ALERT_EMAIL).
- /order-confirmation/[id]: order number, status tracker, details, next steps. Only show the
  order to the buyer (signed URL token or matching session), not to anyone who guesses the id.
Write tests for the pricing function (subtotal, percent promo, fixed promo, min order, delivery).
```

## Phase 4 — Content pages and forms

```
Read docs/PRD.md rows for /about, /blog, /blog/:slug, /wholesale, /contact and the legal pages.
Build them with the copy from the PRD. Blog posts are markdown from blog_posts.body rendered
safely (react-markdown). Wholesale and contact forms insert via server actions with zod
validation, honeypot spam field, and send an email alert. Contact page shows hours, socials,
coverage areas from settings, WhatsApp CTA. Create /privacy, /terms and /shipping with sensible
draft text for a Nigerian food business (mention NDPA 2023, delivery times 24–48h, the delivery
fee rule, refunds for damaged items) and a visible note at the top for the client to review.
Add sitemap.ts and robots.ts.
```

## Phase 5 — Accounts and admin

```
Read docs/PRD.md "Admin dashboard". Build:
- Customer auth with Supabase (email magic link or email + password): /account with My Orders,
  Profile, Addresses, Wishlist tabs. Link guest orders to the account by email on sign-up.
- Admin entry points on the main site: the footer "Admin" link (already added in phase 1) and,
  when the signed-in user is an admin, an "Admin" item in the header (desktop nav and mobile
  menu). Both go to /admin.
- /admin protected by middleware + server-side is_admin check. Anyone who is not signed in is
  sent to /admin/login (email + password, branded "Zarachills Admin"); after signing in they land
  on /admin. A signed-in user who is not an admin sees "You don't have admin access" with a link
  back to the shop. Add a Sign out button and a "View site" link in the admin sidebar.
- Admin layout: sidebar (Overview, Orders, Products, Bundles, Blog, Promo codes, Reviews, Inbox,
  Settings) that collapses to a menu on mobile; no shop header/footer inside /admin.
- Admin pages get `robots: noindex`, and /admin is disallowed in robots.ts.
- Overview cards and a 7-day revenue chart (simple SVG or recharts), top-selling products.
- Orders: status filter, search, detail drawer with all fields, signed link to payment proof,
  change status and payment status, delete with confirmation.
- Products and bundles CRUD with image upload to product-images (drag and drop, 5 MB limit),
  goals multi-select, nutrition rows editor, barcode, QR code linking to the product page.
- Blog CRUD with markdown editor and preview; promo codes CRUD; reviews moderation.
- Inbox: newsletter (CSV export), wholesale inquiries, contact messages with handled toggle.
- Settings form for every column in the settings table.
After any product/blog change, revalidate the affected pages.
```

## Phase 6 — Polish and launch

```
Audit the whole site: Lighthouse on mobile for home, shop and a product page (target 90+),
next/image everywhere with sizes, alt text, focus states, keyboard navigation, empty and error
states, loading skeletons, 404 page. Add GA4 and Meta Pixel behind env vars. Check every flow
end to end with Paystack test keys. Then list anything still using placeholder content.
```
