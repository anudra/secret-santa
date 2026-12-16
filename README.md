# Dear Santa

A warm, animated Secret Santa app for your team. React + Vite + Supabase Free. **No passwords, signup screens, verification emails, SMTP, or custom server.**

## The player experience

1. Open the invitation link from the team chat.
2. Enter the email the organizer added.
3. See **"Hi [organizer-entered name], welcome!"**
4. Open your animated envelope and see your assigned person immediately.

Nobody has to wait for other players to join or for the organizer to start the draw. Reloading, clicking twice, or reopening from another device always returns the same assigned person.

### Important: email entry is not verified identity

This is deliberately low-friction **invitation-link + email access**, not secure email authentication. Anyone with the invitation link who knows a listed email can open that person's draw or change their wishlist. The UI does not claim email ownership is verified. Keep the link inside your trusted team; do not use this model for sensitive information.

Behind the scenes, Supabase creates a passwordless **anonymous browser session** automatically. Players never interact with an account screen. An anonymous session has no verified email; email entry only looks up the organizer's roster.

## Run locally

Requires Node 22.12+ (or a newer supported release).

```powershell
npm install
npm run dev
```

The interface and explicitly labeled reveal preview work without a connection. Real games need the Supabase setup below.

## Connect your free Supabase project

1. Create a **Free** organization/project at [Supabase](https://supabase.com). Do not select Pro or enable paid add-ons.
2. In **SQL Editor**, run [supabase/schema.sql](supabase/schema.sql). It supports both fresh projects and upgrades from the previous password-based version, without deleting existing games or changing existing assignments.
3. Under **Authentication → Sign In / Providers**, enable **Anonymous Sign-Ins**. There is no need to enable email/password signup, configure SMTP, or change email-confirmation settings.
4. Copy the project's **Project URL** and **publishable key** (legacy public `anon` keys also work). Never put a secret or `service_role` key in the frontend.
5. Create `.env.local` yourself in the project root:

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLIC_PUBLISHABLE_KEY
   ```

6. Restart `npm run dev`. The app creates anonymous sessions only when someone creates or enters an exchange, not on every page view.

### Upgrading an already-configured project

**Rerun the updated SQL script and enable Anonymous Sign-Ins.** No database reset is needed. Old joined accounts retain their existing browser-session access; previously assigned recipients remain unchanged. Old games waiting for everyone to join become drawable on the next entry or reveal, without waiting for the rest of the team.

The old password login/signup UI and manual start RPC are removed. Existing Supabase users do not need to be deleted.

### Free-tier limits

As checked December 2026: 50,000 monthly active users, 500 MB database, 5 GB egress, and up to two active free projects. Anonymous sessions count toward Auth usage. Free projects may pause after **one week of inactivity**; resume yours before your event. Limits and terms can change. Stay on Free and avoid paid upgrades/add-ons. Typical small-team exchanges use a tiny fraction of these limits.

Anonymous signup is rate-limited by Supabase (including per-IP limits). Many teammates on the same corporate network may need to stagger their first entries or have the project administrator check Auth rate limits. CAPTCHA/Turnstile can be enabled for abuse protection on a public deployment, but the current app does not include a CAPTCHA widget; enabling it without adding that widget will block session creation. Invitations are intended for a trusted private team.

Sources: [Supabase pricing](https://supabase.com/pricing), [Anonymous sign-ins](https://supabase.com/docs/guides/auth/auth-anonymous), [Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits).

## Organize an exchange

1. Select **Create an exchange**. Enter your name/email, game title, budget, date, and at least two teammates. You are included as a player automatically.
2. Check the guest list before creating: names/emails are final when the game is created.
3. Copy the invitation link from the game panel into your group chat. This remains available after people draw.
4. Players enter their email and draw individually, in any order. They can add a wishlist before or after drawing.

Keep the organizer's original browser session: it holds organizer access, including the full email roster and invitation-sharing controls. Entering the organizer's email from a new browser restores **only their player draw**, not organizer permissions. There is no verified account recovery. The **Leave this browser session** action warns before clearing access. Save the invitation link before leaving or clearing browser storage.

Two teammates can have the same display name; identities are distinguished by normalized email. A browser can reopen a different listed email through the invitation form; it then displays that player's view for that game. Multiple browsers may independently revisit the same player's permanent assignment.

## Assignment and database rules

- At game creation, PostgreSQL samples and reserves a full permutation with no self-picks. The roster and all assignments are committed atomically. Participants **reveal** their reserved assignment independently; they do not consume a shared pool of remaining names.
- This avoids duplicate picks and the "last person can only pick themselves" problem.
- A row lock (`FOR UPDATE`) serializes assignment for legacy pending games. Once assigned, games cannot be redrawn.
- Unique constraints prevent duplicate recipients/givers. Composite foreign keys keep assignments inside their own exchange.
- RLS is enabled on every application table; direct client table privileges are revoked. Clients can call only the exposed RPCs. The assignment helper is not callable by clients.
- Invite previews disclose only the event title, budget, date, and status. An email lookup must match the roster.
- Player-session membership controls the returned view. Even the organizer's ordinary game response includes only their own recipient after revealing, not the full assignment list. However, **link + known email can impersonate a player**, as explained above.
- Project administrators with database access can inherently read database data.
- Multiple browser sessions can map to the same player without creating extra players, consuming another recipient, or revoking the first browser's access.

The dashboard refreshes every 20 seconds; open game panels have a refresh button.

## Validate

```powershell
npm run lint
npm test
npm run build
```

Tests execute the actual SQL schema and functions in PGlite (local PostgreSQL WASM), with simulated anonymous Supabase auth sessions. They cover immediate individual draws, organizer-provided names, email normalization, invalid input and transactional rollback, private views, unique/no-self assignments across multiple team sizes, overlapping reveals, stable multi-device revisits, wishlists, and non-destructive schema upgrades. Local tests do not configure your hosted Supabase project or replace a multi-connection load test.

## Deploy without a custom backend

Use a static host whose free plan permits your intended company/internal use; Cloudflare Pages is one option (check current terms).

- Build command: `npm run build`
- Output directory: `dist`
- Set both `VITE_SUPABASE_*` variables in the host's environment before building.
- Run the current SQL script and enable Anonymous Sign-Ins in the connected Supabase project.
- Share invitation links from the deployed HTTPS site, not localhost.

Query-string invitations need no client-side route rewrite. Fonts use Google Fonts with system/Georgia fallbacks; illustrations are local SVG/CSS. No email delivery service is used.
