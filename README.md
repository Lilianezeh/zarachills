# Zarachills Organic Blends — starter kit

Everything Claude Code needs to rebuild zarachillsorganicblends.bolt.host as a proper
Next.js + Supabase site on Netlify.

| File | What it is |
|---|---|
| `CLAUDE.md` | Project rules Claude Code reads automatically: stack, security rules, design tokens |
| `PROMPTS.md` | Seven prompts (phase 0–6), pasted one at a time |
| `docs/PRD.md` | Full requirements, content, prices, quiz, issues to fix |
| `supabase/schema.sql` | Tables, security rules, storage buckets, seed data |
| `netlify.toml` | Netlify build settings |
| `.env.example` | Keys to fill in |

## Steps

1. Unzip into an empty folder, `git init`, create a GitHub repo and push.
2. Create a Supabase project (in the client's account). Open SQL Editor, paste
   `supabase/schema.sql`, run it.
3. Copy `.env.example` to `.env.local` and fill in the Supabase keys. Paystack and Resend keys
   can wait until phase 3.
4. Open Claude Code in the folder and run the prompts in `PROMPTS.md`, starting with Phase 0.
   Commit and push after each phase.
5. In Netlify: Add new site → Import from GitHub → pick the repo. Add the environment variables,
   deploy. Each push to `main` redeploys.
6. Sign up on the site with the client's email, then in Supabase run
   `update profiles set is_admin = true where id = (select id from auth.users where email = '<their email>');`
7. Connect the domain in Netlify (Domain management) and update DNS at the registrar.
8. In Paystack, set the webhook URL to `https://zarachills.com/api/paystack/webhook`.

## Images to collect from the client

Logo, hero photo, "craft" photo band, one bottle photo per blend (transparent PNG), bundle
photos, snack photos, real testimonial photos (with permission). Put them in `public/images/`
or upload through the admin once phase 5 is done.

## Still to confirm with the client

Pickup store address · whether the promo codes WELCOME10, ZARA20, FIRSTORDER are real ·
which awards and lab tests can be named · NAFDAC number · real customer count and reviews.
