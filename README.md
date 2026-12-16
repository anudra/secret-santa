# Dear Santa

A warm, animated Secret Santa app for your team. React + Vite + Supabase. **No custom Node server, paid APIs, or email-invitation service.** Node is only needed for development/build tooling.

## Run locally

Requires Node 22.12+ (or a newer supported release).

```powershell
npm install
npm run dev
```

The interface and explicitly labeled reveal preview work before configuration. Real authentication and exchanges require the Supabase setup below; there is no pretend login or local-storage game backend.

## Connect your free Supabase project

1. Create a **Free** organization/project at [Supabase](https://supabase.com). Do not select Pro or enable paid add-ons.
2. Open **SQL Editor**, paste [supabase/schema.sql](supabase/schema.sql), and run it **once** in a fresh project.
3. In project settings, copy the **Project URL** and **publishable key** (the legacy public `anon` key also works). Never use a secret or `service_role` key in this application.
4. Create `.env.local` yourself in the project root:

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLIC_PUBLISHABLE_KEY
   ```

5. In **Authentication → URL Configuration**, set the Site URL to your deployed app URL. Add `http://127.0.0.1:5173/**` and your deployed origin's `/**` pattern to the allowed redirect URLs. Invitations use `?invite=...`, so allow query-string redirects too. Use your actual Vite port if 5173 is occupied.
6. Enable the **Email/password** authentication provider. Set its minimum password length to **10** to match the signup form.
7. Restart `npm run dev` after adding connection settings.

### Important: free authentication emails

Shareable game links do **not** send email and need no SMTP. However, **account confirmation emails are separate**:

- **Recommended for your real company game:** keep email confirmation enabled and configure custom SMTP in Supabase Auth using your company's mail service or an SMTP provider's free tier (subject to that provider's limits, sender/domain verification, and approval). SMTP works on Supabase Free. This verifies invited email ownership before someone can claim a player's place.
- **Local testing only:** turn off **Confirm email** in the Email provider settings. Signup then logs in immediately without sending email. **Do not use this for a real company game:** without verification, someone could register another teammate's email and claim their invite.
- Supabase's default mailer only sends to members of your Supabase organization and currently allows approximately **2 messages/hour**. It is not a production team-signup solution. Upgrading Supabase alone does not remove that restriction.

There is no required paid dependency in the app, but verified email delivery needs a working SMTP account. If you have no free SMTP option, a project administrator can instead create and auto-confirm accounts for verified teammates in the Supabase Auth dashboard and distribute temporary credentials privately.

Sources: [Supabase pricing](https://supabase.com/pricing), [Auth SMTP restrictions](https://supabase.com/docs/guides/auth/auth-smtp).

### Free-tier limits

As checked December 2026: 50,000 monthly active users, 500 MB database, 5 GB egress, and up to two active free projects. Free projects may pause after **one week of inactivity**; resume yours before your event. These limits can change. Stay on Free and avoid paid upgrades/add-ons. Typical small-team exchanges use a tiny fraction of these limits. Hosting and email providers have their own terms/limits.

## Play

1. Sign up or log in using your work email.
2. Create an exchange with a title, budget, date, and at least two teammates. The organizer is also a player and is added automatically.
3. Copy the invitation link into your team chat. Each listed teammate joins with their invited email. Unlisted emails cannot join.
4. Everyone can save a private wishlist. Only their assigned Santa receives it after revealing.
5. When everyone has joined, the organizer confirms **lock & start**. The guest list is final; assignments cannot be reset or redrawn.
6. Each player opens their secret envelope. Refreshing or clicking again always returns the same person.

Names may be identical; identities are unique by email/account. Guest lists are intentionally immutable after creation; create a new exchange if you entered an incorrect address. The game panel has a refresh button, and the dashboard refreshes every 20 seconds. Existing panel details refresh when reopened or manually refreshed.

## How assignment safety works

- All game operations run as PostgreSQL functions in Supabase, not in the browser.
- Starting locks the exchange row (`FOR UPDATE`), checks organizer access and all joined players, samples a permutation with no self-picks, and stores all assignments in one transaction.
- Unique constraints prevent duplicate recipients/givers. Composite foreign keys keep assignments inside their own exchange.
- A second start request sees the locked state and fails, so competing browsers cannot redraw.
- RLS is enabled on every application table and all direct client table privileges are revoked. Only narrowly scoped RPC functions are callable.
- Every RPC validates membership/organizer identity via `auth.uid()`. Shared invite previews disclose only the event title, budget, date, and status.
- RPC results never include the full assignment list. Even the organizer only sees their own recipient, after revealing. Project administrators with database access can inherently read database data.
- Supabase manages password hashing, authentication sessions, and session refresh. React renders no HTML supplied by players.

## Validate

```powershell
npm run lint
npm test
npm run build
```

Tests execute the **actual SQL schema and functions** against PGlite (local PostgreSQL WASM), with simulated Supabase auth roles/claims. They cover permissions, invitation access, rollback, private results, unique/no-self assignments across multiple team sizes, overlapping start calls, repeat reveals, and wishlists. This does not substitute for checking your hosted Supabase Auth/SMTP configuration or testing truly separate network connections against hosted PostgreSQL.

## Deploy without a custom backend

Deploy the Vite app to a static host whose free plan permits your intended company/internal use. Cloudflare Pages is one option; check current terms and limits.

- Build command: `npm run build`
- Output directory: `dist`
- Set both `VITE_SUPABASE_*` variables in your hosting project's environment settings before building.
- Configure Supabase Site URL/redirect allow-list for the deployed HTTPS origin.
- Share invitation links from the deployed site, **not localhost**.
- Keep email confirmation enabled for the actual team.

The app uses query-string invitation URLs, so no client-side route rewrite is required. Fonts are requested from Google Fonts; system/Georgia fallbacks work if external fonts are blocked. Illustrations are local SVG/CSS. Supabase Free is the only backend.
