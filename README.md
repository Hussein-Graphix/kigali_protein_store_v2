# Kigali Protein Store

Online store for fitness supplements in Kigali.

## Local setup

Use Node.js 22.12 or newer.

```powershell
npm ci
Copy-Item .env.example .env
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env`, then start the app:

```powershell
npm run dev
```

Run the production checks before publishing:

```powershell
npm run typecheck
npm run lint
npm run build
```

The production files are written to `dist/`. The public anon key is expected in the client; never put a Supabase service-role key or email-provider secret in a `VITE_*` variable or commit it.

## Production deployment

1. Configure the production host with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. These values must point to the production Supabase project. A production build can complete without them, but sign-in, saved orders, and admin data remain unavailable until both are set. Render users should add them under **Environment → Environment Variables** and redeploy.
2. Set the build command to `npm run build` and the publish/output directory to `dist`.
3. Keep SPA route fallback enabled. `public/_redirects` supports Netlify and Cloudflare Pages; `vercel.json` configures Vercel rewrites.
4. In Supabase **Authentication → URL Configuration**, set the production Site URL and add the production origin to the allowed redirect URLs.
5. In the production project's SQL Editor, run all migrations in order as listed in [Supabase setup](./supabase/README.md). This includes server-side order pricing and approved-order cleanup permissions.
6. Create the intended administrator account, assign it the `admin` role using the SQL in the Supabase setup guide, and verify that it appears in the admin profile query. At least one admin profile is required for signed-in checkout.
7. Optionally configure the `send-order-email` Edge Function and Resend secrets as documented in the Supabase setup guide. In-app order inboxes do not depend on email delivery.
8. Test production sign-in, a customer order, admin approval, profile settings, and direct navigation to `/account` and `/admin`.

The store currently completes checkout through WhatsApp; it does not collect card payments. Set a production domain before adding absolute canonical or social-preview image URLs.
