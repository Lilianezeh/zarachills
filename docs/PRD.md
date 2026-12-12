# Zarachills Organic Blends — PRD & rebuild kit

Dec 12, 2026 · @Lilian Ezichi Ezeh

## Overview

This rebuild recreates zarachillsorganicblends.bolt.host feature-for-feature on your own domain (the site already declares **zarachills.com** as its canonical URL). It also fixes six problems in the current build, listed under *Issues to fix*. Everything below comes from inspecting the live site on 12 Dec 2026.

**Product.** A Nigerian D2C store selling organic functional fruit blends (fat burn, weight gain, energy, recovery, hydration, wellness), bundles and healthy snacks, with delivery across the Southeast and a growing list of states.

**Goals**

- Sell single blends and bundles online with card, bank transfer and cash on delivery.
- Guide undecided buyers to a product through a 3-question quiz.
- Capture leads: newsletter, wholesale/partner inquiries, contact messages.
- Let the owner manage products, bundles, blog posts, promo codes and orders from an admin dashboard.
- Rank for searches like "organic juice Enugu" and "weight gain drink Nigeria".

**Audience.** Gym-goers, runners and athletes; people trying to lose or gain weight; wellness and skincare-focused buyers; B2B partners (gyms, supermarkets, cafés, hotels, distributors). Mostly mobile users in Enugu, Anambra, Imo, Abia, Ebonyi and nearby states.

**In scope (v1):** every page and flow on the current site, admin dashboard, transactional emails, WhatsApp order hand-off, SEO basics.

**Out of scope (v1):** subscriptions, loyalty points, native apps, multi-vendor. The About page lists subscriptions as a 2026 goal, so the data model leaves room for it.

## Pages and requirements

The site has 17 routes. The current build uses hash URLs (`/#/shop`); the rebuild should use clean URLs (`/shop`) for SEO.

| Route | Page | Must include |
| --- | --- | --- |
| `/` | Home | Hero, goal chips, why-us, video/image band, featured blends, animated stats, testimonials, bundles, CTA, newsletter |
| `/shop` | Shop | Goal filter tabs (All, Fat Burn, Weight Gain, Energy, Recovery, Hydration, Wellness), `?goal=` URL param, sort (Featured, Price low-high, high-low, Name A-Z), product count, product grid |
| `/product/:slug` | Product detail | Breadcrumb, badge, "Save ₦X", rating + review count, price + strikethrough, qty stepper, Add to Cart, Wishlist, Share, trust row (100% Organic, Lab-Tested, Fast Delivery), tabs: Description / Ingredients / Nutrition / Benefits, "You May Also Like" |
| `/find-blend` | Quiz | 3 questions with progress bar and Back, result cards with Add to Cart, Retake Quiz, Browse All Blends |
| `/bundles` | Bundles | Bundle cards with badge, "Includes" list, price, strikethrough, "Save ₦X", Add Bundle to Cart; quiz CTA |
| `/about` | About | Story hero, mission, values (4), stats, 2023–2026 timeline, CTA |
| `/blog` | Blog list | Category tabs (All, Fitness, Wellness, Nutrition), featured post, post cards with date and read time |
| `/blog/:slug` | Blog post | Article body, author, category, read time, related posts |
| `/wholesale` | Wholesale | Partner types, benefits list, distributor program, inquiry form |
| `/contact` | Contact | Contact cards, socials, business hours, contact form, coverage areas, WhatsApp CTA |
| `/cart` | Cart | Line items with qty, Clear Cart, Continue Shopping, promo code field, summary |
| `/checkout` | Checkout | See *Commerce* |
| `/order-confirmation/:id` | Confirmation | Order number, status tracker, order details, next steps |
| `/account` | Account | Sign in / create account, tabs: My Orders, Profile, Addresses, Wishlist |
| `/wishlist` | Wishlist | Saved products, empty state |
| `/admin` | Admin | See *Admin dashboard* |
| `/privacy`, `/terms`, `/shipping` | Legal | Linked in footer; currently not built, so write them |

**Global layout**

- Header: logo ("Zarachills / ORGANIC BLENDS"), nav (Home, Shop, Find Your Blend, Bundles, About, Blog, Wholesale, Contact), theme toggle, search, wishlist and cart icons with counts, Shop Now button, mobile menu. Transparent over the hero, solid on scroll.
- Footer: brand blurb, Shop / Company / Support / Contact columns, socials, copyright, Privacy, Terms, Shipping Info, and an Admin link to /admin. Signed-in admins also see Admin in the header and mobile menu.
- Floating "Chat with us" WhatsApp button (wa.me/2347065927859).
- Newsletter form ("Join the Zarachills Wellness Circle") plus footer variant.
- Light and dark mode, saved in the browser.
- Cart, wishlist and recently viewed saved in the browser.
- Toast on add to cart.
- Per-page title and meta description.

**Contact details used on the site:** 07065927859 (phone and WhatsApp), zarachillsorganicblends@gmail.com, Instagram @zarachillsorganicblends, Facebook zarachillsorganicblends, X @Zarachills001. Hours: Mon–Fri 8am–6pm, Sat 9am–4pm, Sun closed.

## Commerce

Guest checkout with three payment methods, a flat ₦1,500 home-delivery fee and free pickup.

**Cart**

- Add, remove, change quantity, clear cart. Products and bundles can share one cart.
- Promo code: look up an active code, case-insensitive. Supports percent off or fixed amount off, plus an optional minimum order ("Minimum order of ₦X required"). Remove the "Try: WELCOME10, ZARA20, FIRSTORDER" hint before launch, or keep it as a deliberate offer.
- Summary: Subtotal, Discount, Delivery ("Calculated at checkout"), Total.

**Checkout fields**

1. Contact: Full Name\*, Phone\*, Email\*.
2. Delivery option: Home Delivery (₦1,500) or Pickup (free, "Collect from our store"; add the store address).
3. Home delivery: Address\*, Preferred Date, Preferred Time (8am–12pm, 12pm–4pm, 4pm–8pm).
4. Payment method:
   - **Pay with Card** (Visa, Mastercard, Verve): use Paystack or Flutterwave hosted checkout. Never collect card numbers on your own page.
   - **Bank Transfer**: show Globus Bank, account 2007444377, Zarachills Organic Blends. Optional transfer reference. Upload payment proof (JPEG/PNG/WebP, max 10 MB).
   - **Cash on Delivery**.
5. Order notes (optional).
6. Place Order.

**After Place Order**

- Save the order with a human-readable number, line items, totals, delivery and payment details.
- Bank transfer: open WhatsApp with the order summary and proof link pre-filled.
- Email the customer a confirmation and email the owner a new-order alert.
- Show the confirmation page: order number, status tracker (Confirmed → Processing → Delivered), details, "Expected delivery within 24–48 hours".
- Decrement stock if stock tracking is on.

**Order statuses:** pending, processing (shown to admin as Preparing), delivered, cancelled. Add `paid` / `awaiting_payment` as a separate payment status so a bank-transfer order can be confirmed once the money lands.

**Delivery coverage:** Enugu, Anambra, Imo, Abia, Ebonyi, Rivers, Delta, Akwa Ibom, Cross River, Edo, Lagos, FCT Abuja. Open question: does the ₦1,500 fee apply everywhere, or should fees vary by state?

## Admin dashboard

The owner runs the business from `/admin`. On the new domain this is zarachills.com/admin, reached from the Admin link in the footer (and in the header for signed-in admins). Visitors who aren't signed in go to /admin/login; signed-in non-admins see a no-access message. Sign-in must use a real account with an admin role, not one shared password. The admin has its own sidebar layout with Sign out and View site, and is hidden from search engines.

| Area | Requirements |
| --- | --- |
| Overview | Cards: Total Revenue, Total Orders, Pending Orders, Cancelled, Products, Subscribers, Wholesale Inquiries, Contact Messages. Revenue chart for the last 7 days. Top-selling products. |
| Orders | Filter by status (Pending, Preparing, Delivered, Cancelled). Search by order #, name or email. Detail view: items, customer, phone, delivery type, address, date, time, payment, transaction ref, promo, notes, "View payment proof", subtotal, discount, total. Change status. Delete with confirmation. |
| Products | Create and edit: image upload (drag and drop, PNG/JPG/WebP up to 5 MB) or image URL; name; slug; tagline; full description; category; badge (Best Seller, Popular, New, Trending); goals (multi-select); price; compare-at price; barcode (EAN/UPC); auto QR code linking to the product page; ingredients; how to use; nutrition facts; benefits; active/hidden; sort order. |
| Bundles | Same pattern: image, name, description, included products, price, compare-at price, badge. |
| Blog | Create and edit posts: title, slug, excerpt, body, cover image, category, author, read time, featured, published date. |
| Promo codes | Code, percent or amount off, minimum order, active, optional expiry and usage limit. |
| Inbox | Newsletter subscribers (export CSV), wholesale inquiries, contact messages, each with a read/handled flag. |
| Settings | Delivery fee, pickup address, bank details, WhatsApp number, delivery states. These are hard-coded today; move them to the database. |

## Design system

The look is dark charcoal sections alternating with white sections, with leaf-green as the brand color and amber-to-orange for highlights. These values were read from the live site's styles.

| Token | Value | Use |
| --- | --- | --- |
| primary-500 | #2E7D32 | Brand green: buttons, links, icons |
| primary-600 | #25702A | Hover, gradients |
| primary-700 | #1B5E20 | CTA gradient end |
| primary-400 / 200 | #66BB6A / #A5D6A7 | Accents on dark backgrounds |
| primary-50 | #E8F5E9 | Light section tints, card backgrounds |
| accent-400 | #FFCA28 | Gradient start, stars |
| accent-500 | #FFB300 | Badges, highlights |
| accent-600 | #FF8F00 | Hover |
| orange | #FF6F00 | Gradient end (amber → orange headline text) |
| cream | #FFF8E1 | Card gradient end |
| dark-600 | #121212 | Dark sections, footer, body text |
| dark-500 | #2C2C2C | Dark cards |
| dark-200 | #757575 | Muted text |
| border | #E5E7EB | Borders, dividers |
| sale red | #BF360C | Discount badges |

**Gradients**

- Hero overlay: left-to-right #121212 at 90% → 70% → 30% over a photo.
- Headline highlight text: #FFCA28 → #FF6F00.
- Brand bar: #2E7D32 → #25702A → #FFB300.
- Card backgrounds: #E8F5E9 → #FFF8E1 diagonal.
- CTA section: #2E7D32 → #1B5E20.

**Type:** Poppins 400–800 for headings, Inter 300–700 for body (Google Fonts). Theme color #1A1A1A.

**Components:** pill buttons (solid green, outline white on dark), rounded-2xl cards with soft shadow, badge chips, star rating + review count, quantity stepper, tabbed panels, progress bar, toasts, count-up stats on scroll, fade/slide-in on scroll (Framer Motion), Lucide icons.

**Imagery:** product bottle shots on transparent PNG, athlete lifestyle hero photo, process/craft photo band, round testimonial avatars. Swap the current Pexels stock avatars for real customer photos taken with permission.

## Content and seed data

The store launches with 6 signature blends, 7 snacks and 4 bundles. All blends cost ₦3,500, down from ₦4,500 (22% off).

**Signature blends**

| Blend (slug) | Tagline / badge | Ingredients | Nutrition per bottle | Benefits |
| --- | --- | --- | --- | --- |
| Slim Rush (`slim-rush`) | Fat Burn Formula · Best Seller | Pineapple, grapefruit, lemon, ginger, cayenne, green apple | 65 kcal, 15g carbs, 2g fiber, 11g sugar, 1g protein, 120% vit C | Boosts metabolism, curbs appetite, fat oxidation, detox, energy |
| Mass Up (`mass-up`) | Weight Gain Blend · Popular | Banana, mango, dates, avocado, coconut water, honey | 220 kcal, 48g carbs, 5g fiber, 38g sugar, 4g protein, 18% potassium | Muscle growth, sustained energy, caloric density, potassium, recovery |
| VoltActive (`voltactive`) | Energy Surge Blend · New | Orange, passion fruit, guava, lime, ginger, turmeric | 95 kcal, 22g carbs, 3g fiber, 18g sugar, 2g protein, 200% vit C | Instant energy, mental clarity, no crash, antioxidants, performance |
| Revive+ (`revive-plus`) | Recovery & Repair | Watermelon, tart cherry, beetroot, lemon, ginger, turmeric | 80 kcal, 18g carbs, 2g fiber, 14g sugar, 2g protein, 15% potassium | Faster recovery, less inflammation, electrolytes, less soreness |
| AquaFuel (`aquafuel`) | Deep Hydration Blend | Cucumber, watermelon, coconut water, mint, lime, aloe vera | 45 kcal, 10g carbs, 1g fiber, 8g sugar, 1g protein, 4% sodium | Hydration, electrolytes, cooling, kidney support, clear skin |
| VivaSkin (`vivaskin`) | Glow & Wellness · Trending | Carrot, papaya, hibiscus, rosehip, orange, beetroot | 70 kcal, 16g carbs, 2g fiber, 12g sugar, 1g protein, 180% vit A | Radiant skin, collagen support, hormonal balance, antioxidants, immunity |

**Snacks:** Mixed Nuts ₦1,500 · Greek Yogurt Parfait ₦1,800 · Protein Wrap ₦2,200 · Chicken & Avocado Sandwich ₦2,500 · Fresh Fruit Cup ₦1,200 · Donuts ₦1,500 (the description says "oat and honey energy bites", so fix the name or the text) · Protein Smoothie ₦2,000.

**Bundles**

| Bundle | Contents | Price | Was | Badge |
| --- | --- | --- | --- | --- |
| Weight Loss Pack | Slim Rush + AquaFuel | ₦6,000 | ₦8,000 | Save 25% |
| Muscle Gain Pack | Mass Up + Revive+ | ₦6,000 | ₦8,000 | Save 25% |
| Wellness Pack | VivaSkin + AquaFuel + VoltActive | ₦9,000 | ₦12,000 | Popular |
| Athlete Pack | VoltActive + Revive+ + AquaFuel | ₦9,000 | ₦12,000 | Best Value |

**Find Your Blend quiz**

1. *What's your primary fitness goal?* Lose fat & get lean · Gain weight & build muscle · Boost energy & performance · Recover faster from workouts · Stay hydrated all day · Improve overall wellness & glow
2. *How active is your lifestyle?* Sedentary · Lightly active · Active (3–4x/week) · Very active (daily) · Athlete (2x/day)
3. *What's your biggest challenge?* Low energy & fatigue · Slow metabolism · Hard to gain weight · Muscle soreness · Dehydration · Dull skin & low vitality

Scoring rule for the rebuild: Q1 picks the primary blend; Q3 adds a second blend; "Very active" or "Athlete" adds Revive+ or AquaFuel. Show 1–3 blends and the matching bundle. The live quiz returned only Revive+ for a fat-loss answer, so the current logic needs fixing.

**Blog posts (4):** The Science Behind Fat-Burning Fruit Blends (Fitness, 7 min, featured) · Hydration 101: Why Water Alone Isn't Enough for Athletes (Wellness, 6 min) · Building Muscle the Natural Way: A Nigerian Athlete's Guide (Fitness, 8 min) · 5 Reasons Organic Juice Blends Outperform Sports Drinks (Nutrition, 5 min).

**Homepage copy:** eyebrow "Functional Nutrition. Naturally Crafted."; headline "Fuel Your Body. Transform Your Lifestyle."; why-us cards 100% Organic, Lab-Tested, Award-Winning, Fast Delivery; three testimonials (Chidinma O., Enugu; Emeka N., Onitsha; Amara I., Owerri).

## Tech stack and data model

Recommended: keep Supabase, which the current site already uses, and move the front end to Next.js so pages are server-rendered for Google.

| Layer | Choice | Why |
| --- | --- | --- |
| Front end | Next.js (App Router) + TypeScript + Tailwind CSS | Clean URLs, SEO, fast on mobile |
| UI | Framer Motion, Lucide icons, Poppins + Inter | Same as the current site |
| Database, auth, files | Supabase (Postgres, Auth, Storage) | Same as today; row-level security protects data |
| Payments | Paystack (card, bank transfer, USSD) | Nigerian cards incl. Verve; card data never touches your server |
| Email | Resend, from orders@zarachills.com | The current build already calls Resend |
| Hosting | Netlify (Next.js runtime, deploys from GitHub) | Free tier is enough at launch; custom domain + SSL |
| Analytics | Google Analytics 4 + Meta Pixel; Search Console | Ads and SEO tracking |

A cheaper alternative is to keep the current Vite + React build and switch it from hash URLs to clean URLs. It works, but Google indexes product and blog pages less reliably.

**Database tables** (full SQL is in the `schema.sql` file sent with this doc)

| Table | Key fields |
| --- | --- |
| products | slug, name, tagline, description, category (blend/snack), badge, goals\[\], price, compare\_at\_price, image\_url, ingredients\[\], nutrition (json), benefits\[\], how\_to\_use, barcode, stock, is\_active, sort\_order |
| bundles | slug, name, description, price, compare\_at\_price, badge, image\_url, is\_active |
| bundle\_items | bundle\_id, product\_id, quantity |
| orders | order\_number, customer name/email/phone, user\_id (optional), delivery\_type, address, state, preferred\_date, preferred\_time, payment\_method, payment\_status, payment\_ref, proof\_url, promo\_code, subtotal, discount, delivery\_fee, total, status, notes |
| order\_items | order\_id, product\_id or bundle\_id, name, unit\_price, quantity |
| promo\_codes | code, discount\_percent, discount\_amount, min\_order, active, expires\_at, max\_uses, used\_count |
| blog\_posts | slug, title, excerpt, body, cover\_url, category, author, read\_minutes, featured, published\_at |
| reviews | product\_id, name, rating, body, approved (replaces the fixed "48 reviews") |
| newsletter\_subscribers, wholesale\_inquiries, contact\_messages | Form submissions |
| profiles, addresses | Customer accounts and saved addresses |
| settings | delivery fee, pickup address, bank details, WhatsApp number, delivery states |

Storage buckets: `product-images` (public), `payment-proofs` (private; admin-only signed links).

**Server-side functions:** create order and recompute prices on the server; Paystack webhook marks orders paid; new-order, contact and newsletter email alerts (these three exist today).

## Issues to fix

Keep the look and the flows, but don't copy these six things. The first two are security and legal risks.

| # | Problem on the current site | Fix in the rebuild |
| --- | --- | --- |
| 1 | Checkout has its own card number, expiry and CVV fields. Collecting raw card data breaks card-network (PCI) rules, and the data has nowhere safe to go. | Use Paystack's hosted popup; confirm payment through Paystack's webhook. |
| 2 | Admin is unlocked by one password checked in the browser, so the password sits in the public JavaScript and anyone can read it. | Supabase Auth sign-in with an `admin` role, enforced by database row-level security. Change any password used today. |
| 3 | Trust numbers don't agree and some look invented: "14,847+ customers" vs "15,000+", "5 signature blends" vs 6 sold, "98% organic" vs "100% organic", every product shows "(48)" reviews, home stats animate from 0. | One source of truth in settings; real review counts; only claims you can back (lab-tested, award-winning). |
| 4 | Hash URLs (`/#/shop`) and one generic "Product \| Zarachills" title for every product. | Clean URLs, per-product title, description, Open Graph image, product schema, sitemap.xml. |
| 5 | Privacy, Terms and Shipping links lead nowhere; there are two newsletter blocks back to back on the home page. | Write the three legal pages (Nigeria's data-protection act, NDPA 2023, applies); keep one newsletter block. |
| 6 | Prices and totals are worked out in the browser; promo codes are shown in the cart; the quiz result is off-target; some snack cards show a stray "0". | Recompute totals on the server; hide codes; fix quiz scoring; fix product data. |

Health claims such as "fat burn", "suppresses appetite" and "hormonal balance" may need NAFDAC review once the products are registered. Get advice before running paid ads with them.

## Domain, hosting and launch

Buy **zarachills.com** (already set as the canonical URL) and, if budget allows, **zarachills.com.ng** pointed at the same site. Running costs at launch are about $25–45 a year plus Paystack fees per sale.

**Running costs (approximate, check at purchase)**

| Item | Cost | Notes |
| --- | --- | --- |
| zarachills.com | \~$10–15/yr | Namecheap, Cloudflare or Porkbun; confirm it's still free to register |
| zarachills.com.ng | \~$10/yr | e.g. [Dynadot](https://www.dynadot.com/domain/com.ng); prices vary by registrar |
| Hosting (Netlify) | Free to start | Upgrade only if build minutes or bandwidth run out |
| Supabase | Free to start | Pro \~$25/mo once you need daily backups (recommended after launch) |
| Resend email | Free up to its monthly cap | Enough for early order volume |
| Paystack | 1.5% + ₦100 per local payment; ₦100 waived under ₦2,500; capped at ₦2,000 ([Paystack pricing](https://paystack.com/pricing)) | A ₦5,000 order costs ₦175 in fees |
| Business email | Google Workspace or Zoho | Optional: hello@zarachills.com instead of Gmail |

**Launch checklist**

- [ ] Buy the domain in the client's name; turn on auto-renew and registrar lock. Open Supabase, Paystack, Resend and Netlify accounts under the client's business email too, and add yourself as a team member.
- [ ] Point DNS at the host (A/CNAME records); confirm SSL is on and `www` redirects to the bare domain.
- [ ] Create a new Supabase project you own; run `schema.sql`; set the admin user.
- [ ] Re-upload product and bundle images; seed products, bundles, blog posts.
- [ ] Open a Paystack account (CAC registration needed for a business account); add test keys, then live keys.
- [ ] Verify the domain in Resend (SPF, DKIM records) so emails don't land in spam.
- [ ] Set environment variables in Netlify (Site configuration → Environment variables): Supabase URL and keys, Paystack keys, Resend key.
- [ ] Test every flow on a phone: quiz, cart, promo, each payment method, proof upload, WhatsApp hand-off, emails, admin status changes.
- [ ] Publish Privacy, Terms and Shipping pages.
- [ ] Add Google Search Console, submit sitemap.xml; add GA4 and Meta Pixel.
- [ ] Create a Google Business Profile for Southeast Nigeria searches.
- [ ] Update Instagram, Facebook and X bios and the WhatsApp Business profile with the new link.
- [ ] Retire the bolt.host site or redirect it to the new domain.

The current site's data lives in a Supabase project created by Bolt. If you can sign in to it, export the products, orders and subscribers; otherwise re-enter them from the seed data above.

## Build plan

One developer can rebuild the site in about 4–5 weeks in six phases. Each phase ends with something you can click through.

1. **Foundation (week 1):** repo, Next.js + Tailwind, design tokens, header, footer, dark mode, Supabase project, `schema.sql`, seed data.
2. **Catalogue (week 1–2):** Home, Shop with filters and sort, Product detail, Bundles, quiz with fixed scoring.
3. **Commerce (week 2–3):** cart, wishlist, promo codes, checkout, Paystack, bank transfer + proof upload, cash on delivery, WhatsApp hand-off, confirmation page, emails.
4. **Content and forms (week 3):** About, Blog list and posts, Wholesale, Contact, newsletter, legal pages.
5. **Accounts and admin (week 3–4):** customer sign-in, orders, addresses; admin dashboard with orders, products, bundles, blog, promo codes, inbox, settings.
6. **Launch (week 5):** SEO, analytics, phone testing, domain, go live, redirect the old site.

**Ways to build it**

- **Hire a developer:** share this doc and `schema.sql` as the brief.
- **AI builder (Bolt, Lovable, Claude Code):** paste one section at a time, starting with phase 1. Tell it to use clean URLs, Supabase Auth for admin and Paystack for cards; those are the parts AI builders got wrong last time.

**Open questions**

- Pickup store address?
- One delivery fee for all states, or by state?
- Are the three promo codes real offers?
- Which awards and lab tests can be named on the site?
- Is the product registered with NAFDAC (number to show on product pages)?
