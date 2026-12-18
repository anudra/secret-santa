# Dear Santa

A warm, animated Secret Santa app for your team. React + Vite + Supabase Free, with two separate entry paths:

- **Main portal:** email/password signup and login to create and manage exchanges.
- **Invitation link:** log in or create a player account using the invited email, then see the organizer-entered name and draw immediately. Signup asks for email, password, and confirm password. No email verification.

No custom backend or email-invitation service is required.

## The organizer portal

Anyone can sign up with their name, email, password, and confirm password, or log in to an existing account. Creating an exchange requires a non-anonymous account; the database enforces this, not just the UI.

The organizer is automatically included as a player using their account's name/email. Their games and organizer controls are associated with their account and return when they log in from another device.

## The player experience

1. Open the invitation link from the team chat.
2. Log in with email/password, or sign up with email/password/confirm password. Use the email the organizer added; passwords must have at least 10 characters.
3. See **"Hi [organizer-entered name], welcome!"**
4. Select **Reveal my person** for a cinematic gift-opening popup, a dramatic name reveal, and confetti. Select **Keep my secret** to return to the normal result page.

Nobody has to wait for other players to join or for the organizer to start the draw. Reloading, clicking twice, or reopening from another device always returns the same assigned person.

The celebration opens automatically only for an unrevealed draw, not on returning visits. Use **Replay reveal** on the result page to watch it again with the same saved recipient; replay makes no database call and never redraws your person. You can skip the suspense or close the popup without losing your saved result. Reduced-motion preferences bypass the suspense and disable celebration animations. Failed requests show an error instead of a successful reveal.

The exchange page uses a festive green frame, red tree-lined banner, and paired reveal/wishlist cards. After a draw, the result card starts concealed: **Show my person** displays the recipient's name, initials, email, and wishlist; **Hide my person** removes those details from the page again. They are concealed on reload, reopening the exchange, or closing the reveal popup. This is screen privacy for the signed-in player, not a new draw or additional account authentication; the deliberately opened reveal/replay popup still shows the name.

When Santa opens a revealed draw, an existing recipient wishlist triggers an in-app popup. If the recipient adds one while the draw is open, the page checks for updates every 10 seconds and shows the same popup. Choosing **See their wishes** opens the concealed recipient details. This is not an email or offline notification.

### Account access and the no-verification trade-off

Knowing another player's email is no longer enough to open their draw: an established account requires its password. The database derives the player's email from the authenticated account, never an arbitrary email supplied to the invitation RPC. Switching players requires signing out and authenticating the other account.

**Without email verification, someone could register a teammate's email before that teammate does.** Passwords protect established accounts, but do not prove ownership of unverified email addresses. Keep invitations within a trusted team and have players register their own addresses. Private per-player invitation links are not implemented yet.

The portal and invitations now use the same account session. Player games appear in that account's dashboard and return after login on another device. Exchanges open as dedicated pages, and can be reopened after a refresh while signed in. An organizer opening their own invitation retains organizer controls; another player's account cannot obtain those controls or receive the nice list.

## Run locally

Requires Node 22.12+ (or a newer supported release).

```powershell
npm install
npm run dev
```

The interface and explicitly labeled reveal preview work without a connection. Real games need the Supabase setup below.

## Connect your free Supabase project

1. Create a **Free** organization/project at [Supabase](https://supabase.com). Do not select Pro or enable paid add-ons.
2. In **SQL Editor**, run [supabase/schema.sql](supabase/schema.sql). It supports fresh projects and upgrades without deleting existing games or changing existing assignments.
3. Under **Authentication → Sign In / Providers**, enable **Email/password** with new signups enabled. Set the minimum password length to **10** to match the form, and turn **Confirm email OFF**. Anonymous Sign-Ins are no longer used and can be disabled.
4. Copy the project's **Project URL** and **publishable key** (legacy public `anon` keys also work). Never put a secret or `service_role` key in the frontend.
5. Create `.env.local` yourself in the project root:

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLIC_PUBLISHABLE_KEY
   ```

6. Configure the Supabase Site URL and allowed redirect URLs for your deployed site and local development URL, then restart `npm run dev`.

### No verification emails

**Disable Confirm email before testing signup.** This applies to both organizers and players: signup should create a password-protected account and an immediate login session. No SMTP provider, verification step, or paid add-on is required.

The frontend cannot change this project setting. If it remains enabled, Supabase may send a confirmation email and return no session; the app reports the configuration problem instead of claiming signup succeeded. Existing accounts created while confirmation was required may still need administrator attention before they can log in.

### Upgrading an already-configured project

**Rerun the updated SQL script, enable Email/password, and turn Confirm email OFF.** The updated script is required for organizer-only deletion and to restrict the nice-list roster in database responses to organizers; the page hides it from other players even before the script is applied. No database reset is needed. Existing password accounts and their games remain available; previously assigned recipients remain unchanged. Old games waiting for everyone to join become drawable on the next entry or reveal, without waiting for the rest of the team.

The upgrade removes the old email-selecting join RPC and revokes anonymous or mismatched memberships. Account email matching is checked on every private read, reveal, and wishlist update, including old sessions. Former anonymous players must create an account with their invited email and reopen the same invitation; they regain their own permanent draw and wishlist, not another player's.

The intermediate version also allowed anonymous organizers. Their games and assignments remain, but a new account does not inherit that anonymous organizer identity. Existing Supabase users do not need to be deleted. Previously exposed results cannot be made secret retroactively; create a new exchange if earlier email-only access compromised a game.

### Free-tier limits

As checked December 2026: 50,000 monthly active users, 500 MB database, 5 GB egress, and up to two active free projects. Free projects may pause after **one week of inactivity**; resume yours before your event. Limits and terms can change. Stay on Free and avoid paid upgrades/add-ons. Typical small-team exchanges use a tiny fraction of these limits.

Supabase Auth has signup/login rate limits; have the project administrator check them before a company-wide event. CAPTCHA/Turnstile can be enabled for abuse protection on a public deployment, but the current app does not include a CAPTCHA widget; enabling it without adding that widget will block signup/login. Invitations are intended for a trusted private team.

Sources: [Supabase pricing](https://supabase.com/pricing), [Password authentication](https://supabase.com/docs/guides/auth/passwords), [Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits).

## Organize an exchange

1. Sign up or log in through the main portal.
2. Select **Create an exchange**. Enter the game title, budget, date, and at least two teammates. You are included automatically using your account profile.
3. Check the guest list before creating: names/emails are final when the game is created.
4. Copy the invitation link from the game panel into your group chat. This remains available after people draw.
5. Players log in or sign up with their invited email and draw individually, in any order. They can add a wishlist before or after drawing.

Log back into the organizer account to restore organizer controls, including the full email roster and invitation sharing.

Organizers can delete an exchange from its card or page after confirming. Deletion permanently removes the exchange, invitations, assignments, and wishlists for every participant; players cannot delete an exchange.

Two teammates can have the same display name; roster identities are distinguished by normalized email. Multiple browsers logged into the same account can independently revisit that player's permanent assignment.

## Assignment and database rules

- At game creation, PostgreSQL samples and reserves a full permutation with no self-picks. The roster and all assignments are committed atomically. Participants **reveal** their reserved assignment independently; they do not consume a shared pool of remaining names.
- This avoids duplicate picks and the "last person can only pick themselves" problem.
- A row lock (`FOR UPDATE`) serializes assignment for legacy pending games. Once assigned, games cannot be redrawn.
- Unique constraints prevent duplicate recipients/givers. Composite foreign keys keep assignments inside their own exchange.
- RLS is enabled on every application table; direct client table privileges are revoked. Clients can call only the exposed RPCs. The assignment helper is not callable by clients.
- Creating a game checks the actual account in `auth.users` and rejects anonymous users. Organizer name/email come from that account, not arbitrary fields supplied by a guest.
- Invite previews disclose only the event title, budget, date, and status. Joining requires a non-anonymous authenticated account whose email matches the roster.
- Every private response or update checks membership against the current account email. Even the organizer's ordinary game response includes only their own recipient after revealing, not the full assignment list. The private account-player helper is not callable by clients.
- Only organizers receive the nice-list roster. Other players receive an empty roster, plus their own recipient after revealing.
- Only the organizer can delete an exchange. The database removes its assignments and associated participant data atomically.
- Project administrators with database access can inherently read database data.
- Multiple browser sessions for the same account reuse the same player without creating extra players, consuming another recipient, or revoking the first browser's access.

The dashboard refreshes every 20 seconds; organizers can refresh the nice list on an open exchange page.

## Validate

```powershell
npm run lint
npm test
npm run build
```

The default tests execute the actual SQL schema and functions in PGlite (local PostgreSQL WASM), with simulated account and legacy anonymous Supabase identities. They cover account-only creation and entry, rejected email switching, invalidated anonymous/mismatched memberships, organizer identity and restored access, immediate individual draws, organizer-provided participant names, email normalization, transactional rollback, private views, unique/no-self assignments, overlapping reveals, stable account revisits, wishlists, and non-destructive upgrades.

### Real PostgreSQL concurrency verification (optional)

With Docker running, start a disposable, isolated database in one terminal:

```powershell
docker run --rm --name dear-santa-verify --network none --memory 512m --cpus 1 --pids-limit 100 -e POSTGRES_HOST_AUTH_METHOD=trust postgres:17-alpine
```

Once PostgreSQL is accepting connections, use another terminal:

```powershell
$env:SANTA_POSTGRES_CONTAINER = "dear-santa-verify"
npm run test:concurrency
docker stop dear-santa-verify
Remove-Item Env:\SANTA_POSTGRES_CONTAINER
```

Use **only a disposable test container**, never a production database container. No host ports or volumes are mounted. The test creates and drops its own database, then the container is removed when stopped. Without the environment variable, this opt-in suite is skipped.

This suite runs the actual schema in PostgreSQL with separate connections and independently scoped player identities. It deliberately keeps player A's transaction open, observes player B waiting on a database lock, then verifies that they receive distinct permanent recipients and that no assignments changed. It also checks that the database rejects a forced duplicate recipient and validates 64 randomized games, including 100 players. Random-output variation is a sanity check, not a statistical certification of the random generator.

These local checks do not configure or test your deployed Supabase Auth/SMTP settings. Apply the current SQL schema to your hosted project for the same database guarantees.

## Deploy without a custom backend

Use a static host whose free plan permits your intended company/internal use; Cloudflare Pages is one option (check current terms).

- Build command: `npm run build`
- Output directory: `dist`
- Set both `VITE_SUPABASE_*` variables in the host's environment before building.
- Run the current SQL script, enable Email/password, and disable Confirm email.
- Configure Auth redirect settings as above. Anonymous Sign-Ins are not required.
- Share invitation links from the deployed HTTPS site, not localhost.

Query-string invitations need no client-side route rewrite. Fonts use Google Fonts with system/Georgia fallbacks; illustrations are local SVG/CSS. No email delivery service is used for player invitations.
