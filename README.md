# Naveen Net Center — website + owner dashboard (Database V2)

A production-ready Next.js 14 + Supabase website for the shop:

- **Customers** see services & prices, a rotating pamphlet slideshow, a
  notice board of downloadable documents, submit a job request with UPI or
  pay-at-counter payment, and track it later from any device using just
  their phone number (no account needed).
- **Owner** logs in once (from any device) and manages everything: accept /
  deny / complete jobs, mark payments paid, add/edit services (price,
  description, estimated time, online on/off), and upload pamphlet images
  and notice documents for the homepage.
- A **WhatsApp button** lets customers send the actual photo/PDF of their
  document — a website form can't grab a WhatsApp attachment automatically,
  so we pre-fill the message text and the customer attaches the file
  themselves in WhatsApp.

This is **Database V2**: a single, clean `supabase/schema.sql` with no
patch history. Running it once sets up everything — tables, indexes,
triggers, storage buckets, storage policies, and Row Level Security.

---

## 1. One-time setup: Supabase

1. Go to https://supabase.com → create a free account → **New project**.
2. Open **SQL Editor** → **New query** → paste the **entire** contents of
   `supabase/schema.sql` → click **Run**.

   This single execution:
   - Creates the `services`, `tasks`, `admin_auth`, `pamphlets`, and
     `notices` tables, with indexes and `updated_at` triggers.
   - Creates the token-number generator (`NNC-0001`, `NNC-0002`, ...).
   - Creates two **public** storage buckets: `pamphlets` and `notices`,
     with explicit public-read storage policies.
   - Enables **Row Level Security** on every table with no anon/authenticated
     policies — meaning nothing is readable or writable directly from a
     browser. The app only ever talks to Supabase from server-side API
     routes using the **service role key**, which bypasses RLS.
   - Seeds 10 starter services (Xerox, printing, lamination, etc.) so the
     homepage isn't empty.

   > ⚠️ The script starts with `drop table if exists ...` for this app's own
   > tables, so it's safe to re-run on the same project to reset it, but
   > don't run it against a database that has unrelated tables named the
   > same thing.

3. Go to **Project Settings → API**. You'll need:
   - **Project URL**
   - **service_role key** (⚠️ NOT the anon/public key — keep this secret,
     never expose it to the browser)

## 2. Configure environment variables

Copy `.env.local.example` (or edit the included `.env.local`) and fill in:

| Variable | Where to get it |
|---|---|
| `SUPABASE_URL` | Project Settings → API → Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API → service_role key |
| `SESSION_SECRET` | Any long random string — generate with `openssl rand -hex 32` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | International format, no `+` or spaces, e.g. `919703333921` |
| `NEXT_PUBLIC_BUSINESS_NAME` | Shown in the header, e.g. `NAVEEN NET CENTER` |
| `NEXT_PUBLIC_BUSINESS_ADDRESS` | Shown in the header |
| `NEXT_PUBLIC_BUSINESS_PHONE` | Shown in the header (tel: link) |
| `NEXT_PUBLIC_BUSINESS_EMAIL` | Shown in the header (mailto: link) |
| `NEXT_PUBLIC_UPI_ID` | Your UPI ID for the payment QR code, e.g. `9703333921@upi` |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | For push notifications — see step 5 below. Optional: the app works fine without these, you just won't get push alerts. |

## 3. Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. The first time you open **/admin**, you'll be
asked to set an owner password — that's a one-time step; the hashed
password is stored in the `admin_auth` table.

## 4. Deploy (e.g. Vercel)

1. Push this project to a GitHub repo.
2. On https://vercel.com → **Add New → Project** → import the repo.
3. Add all the environment variables from step 2 under **Environment
   Variables** before deploying.
4. Click **Deploy**.

**Push notifications only work over HTTPS** (a requirement of the Push API
itself), so they won't fire on `http://localhost` — test them on your
deployed Vercel URL, not locally.

## 5. Push notifications setup (optional but recommended)

The owner gets a push notification for every new job request — even with
the browser/app fully closed. To turn this on:

1. Generate your own key pair (don't reuse anyone else's):
   ```bash
   npx web-push generate-vapid-keys
   ```
2. It prints a `Public Key` and a `Private Key`. Put them in your env vars:
   - `VAPID_PUBLIC_KEY` = the public key
   - `NEXT_PUBLIC_VAPID_PUBLIC_KEY` = the *same* public key (yes, both)
   - `VAPID_PRIVATE_KEY` = the private key — keep this secret, never commit it
   - `VAPID_SUBJECT` = `mailto:` plus your email
3. Redeploy (or restart `npm run dev` locally).
4. Open `/admin` on the phone/device you want alerts on → tap **"Enable
   alerts"** in the top bar → allow the notification permission prompt.
5. Test it by submitting a job request from the customer homepage on
   another device/browser — the owner's device should get a push within a
   few seconds.

If you ever see "Push notifications aren't configured yet" in Admin, it
means the VAPID env vars above aren't set.

## 6. Manual UPI payments (no payment gateway)

Customers can tap **Pay via UPI app** to open their installed UPI app with the shop UPI ID, amount, and service note prefilled. They can also scan the QR code. After paying, they tap **I've paid — request verification**. This only alerts the owner; it does not mark the payment paid. The owner must check the actual credit in the bank/UPI app and then tap **Confirm payment received** in Admin.

No payment gateway account or gateway API keys are needed for this flow. UPI apps may vary in how they handle app links. If the link does not open, customers can scan the QR code or copy the UPI ID.

For an existing Supabase database, run supabase/migration_payment_claim.sql once in the Supabase SQL Editor before deploying this version. It adds one nullable column without deleting existing data. For a brand-new database, supabase/schema.sql already includes the column.

The Razorpay API routes remain in the repository but are no longer used by the customer payment screen.
2. While KYC is pending, you can still test everything in **Test Mode**
   (toggle top-right of the dashboard) — it gives you separate test API keys
   and lets you simulate payments with no real money.
3. Go to **Settings → API Keys** → generate a key pair. Put them in your env:
   ```
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxx   (or rzp_live_xxxxxxxx once you go live)
   RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxx
   ```
4. Go to **Settings → Webhooks → Add New Webhook**:
   - Webhook URL: `https://your-deployed-domain.com/api/webhooks/razorpay`
   - Active events: check **`payment.captured`**
   - Set a secret (any random string) — put it in your env as:
     ```
     RAZORPAY_WEBHOOK_SECRET=xxxxxxxxxxxxxxxx
     ```
5. Redeploy with these env vars set. A "Pay Now" button will now appear on
   the customer's job confirmation screen.
6. Test it: submit a job request as a customer → tap "Pay Now" → complete a
   test payment (in Test Mode, Razorpay gives you dummy card/UPI details to
   use) → confirm the job flips to "Paid" in Admin within a couple of
   seconds, and the owner's device gets a push notification.
7. When ready for real payments, switch the dashboard out of Test Mode and
   swap in your live API keys (`rzp_live_...`) and a live-mode webhook.

If `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` aren't set, "Pay Now" simply
doesn't appear — customers just see the existing manual QR / pay-at-counter
flow, exactly as before.

## 7. Installing as an app (PWA)

No setup needed — this works automatically once deployed over HTTPS:

- **Android (Chrome)**: open the site → menu (⋮) → **"Add to Home screen"** /
  **"Install app"**.
- **iPhone (Safari)**: open the site → Share icon → **"Add to Home Screen"**.

It then opens full-screen with its own app icon, like a native app — but
it's the exact same website and database, so there's nothing separate to
keep in sync.

---

## What's in Database V2

| Table | Purpose |
|---|---|
| `services` | Price list: `name`, `description`, `eta_text`, `price`, `online_enabled`. |
| `tasks` | Customer job requests: status (`pending`/`accepted`/`denied`/`completed`) plus `payment_method` (`upi`/`counter`), `payment_status` (`unpaid`/`paid`), `payment_amount`, and `razorpay_order_id`/`razorpay_payment_id` (set automatically when a customer pays online). |
| `admin_auth` | Single row holding the owner's hashed password. |
| `pamphlets` | Homepage slideshow images: `image_url`, `caption`, `sort_order`, `active`. |
| `notices` | Homepage/download documents: `title`, `file_url`, `file_name`, `file_type`, `active`. Document/file based only — there is no separate free-text notice type. |
| `settings` | Single row holding shop details (`business_name`, `address`, `phone`, `whatsapp_number`, `email`, `upi_id`) and the chosen storefront `theme`. Editable live from Admin -> "Shop & Theme". |
| `push_subscriptions` | Owner devices subscribed to push notifications (endpoint + keys). Added/removed automatically when the owner taps "Enable alerts" / "Alerts on" in Admin — no customer data is ever stored here. |

Already have a live project and don't want to wipe your data by re-running
`schema.sql`? Run `supabase/migration_settings.sql`, `supabase/migration_push.sql`,
and `supabase/migration_razorpay.sql` instead — they only add the new
tables/columns and leave everything else untouched.

Storage buckets: `pamphlets` and `notices` (both public-read, service-role
write only).

## Features

- **Shop & Theme (Admin)** — edit the business name, address, phone,
  WhatsApp number, email, and UPI ID, and pick one of six color themes
  (Classic Ink & Gold, Ocean Blue, Forest Green, Royal Purple, Sunset Coral,
  Charcoal Mono). The `NEXT_PUBLIC_*` env vars in `.env.local` are now only
  the *first-run defaults* — once saved in Admin, the database values take
  over and changes appear on the live site within a few seconds, with no
  redeploy or hard refresh needed.
- **Installable app (PWA)** — on a phone, opening the site and choosing
  "Add to Home Screen" (Android/Chrome) or "Add to Home Screen" from the
  Share sheet (iOS/Safari) installs it as a real app icon that opens full
  screen, no browser bar. Same website, same database — there's nothing
  separate to keep in sync.
- **Push notifications** — the owner taps "Enable alerts" in the Admin
  dashboard once per device, and from then on gets a push notification for
  every new job request, even if the app/browser is fully closed or the
  phone is locked. Requires a one-time setup — see "Push notifications
  setup" below.
- **Automatic payment confirmation** — customers can tap "Pay Now" to pay
  via UPI/cards/netbanking through Razorpay, and the job is marked "paid"
  automatically the moment payment completes — no manual step, and the
  owner gets a push notification the instant it happens. If Razorpay isn't
  set up, customers still see the manual QR / pay-at-counter options like
  before — nothing breaks. See "Payment gateway setup" below.
- **Payments** — UPI QR code (scan to pay via any UPI
  app) or "Pay at Counter". Every task stores `payment_method`,
  `payment_status`, `payment_amount`, and `payment_claimed_at`; customer payment claims remain unconfirmed until the owner verifies them.
- **Services** — animated cards with hover-to-reveal description, an
  estimated-completion-time badge, and live price, editable from the owner
  dashboard.
- **Owner dashboard** — stat cards (Pending Jobs, Completed Jobs, Today's
  Revenue, Total Requests), task list with accept/deny/complete/mark-paid
  actions, editable services, and a Pamphlets & Notices manager for
  uploading slideshow images and documents.
- **Customer request flow** — service cards + form, payment method choice,
  and an improved success screen showing the token, payment status, and
  estimated time.
- **Customer status page** — look up by phone number, with a visual
  Pending → Accepted → Completed timeline for each request.
- **Homepage slideshow & notices** — owner-uploaded pamphlet images rotate
  automatically; owner-uploaded PDFs/Word docs/scanned notices appear as a
  downloadable list.

No manual editing is required after extraction beyond filling in your own
values in `.env.local` and running `supabase/schema.sql` once.
