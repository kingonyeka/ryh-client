# ryh-client

The patient-facing web app for **Reclaim Your Health** (medical weight loss): the public marketing
site, sign-up and log-in, and the signed-in patient portal. Next.js 16 (App Router), React 19,
TypeScript (strict), Tailwind CSS v4, TanStack Query 5 and Zod 4, managed with pnpm 10 on Node 22.

This README is the project reference: what's built, every route, the backend calls, how the code
is organised, the quality gates and what's still open. The step-by-step guide for new developers
(tools, Git workflow, how-tos) is in [docs/ONBOARDING.md](docs/ONBOARDING.md).

---

## Contents

1. [Quick start](#1-quick-start)
2. [Status at a glance](#2-status-at-a-glance)
3. [Routes](#3-routes)
4. [Backend API](#4-backend-api)
5. [Architecture](#5-architecture)
6. [Design system and layout rules](#6-design-system-and-layout-rules)
7. [Quality gates and tests](#7-quality-gates-and-tests)
8. [Build, run and deploy](#8-build-run-and-deploy)
9. [Open items](#9-open-items)
10. [Conventions](#10-conventions)

---

## 1. Quick start

**Requirements:** Node `>=22.11 <25` (`.nvmrc` says 22; `engine-strict` refuses others) and pnpm 10
(pinned in `package.json` → `packageManager`). Docker only to run the production image.

```bash
pnpm install
cp .env.example .env.local   # then edit if needed
pnpm dev                     # http://localhost:3100
```

**Environment variables** (validated at start-up by `src/env.ts`; the app refuses to start if one
is missing or invalid). Both are public and inlined at build time, so set them before
`pnpm build` / `docker build`.

| Variable                       | Local value                | Notes                                                                                                    |
| ------------------------------ | -------------------------- | -------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`          | `http://localhost:3100`    | This app's own URL                                                                                       |
| `NEXT_PUBLIC_API_URL`          | `http://localhost:8000/v1` | Kong gateway. Staging: `https://ryh-gateway.onrender.com/v1`                                             |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | empty                      | Google sign-in Client ID from the backend team (public). Empty: the Google button shows as "coming soon" |

**Scripts**

| Command                        | What it does                                                 |
| ------------------------------ | ------------------------------------------------------------ |
| `pnpm dev`                     | Dev server on port 3100 (Turbopack)                          |
| `pnpm build` / `start`         | Production build / serve it on 3100                          |
| `pnpm lint` / `lint:fix`       | ESLint (flat config, Next + TypeScript rules)                |
| `pnpm format` / `format:check` | Prettier (with Tailwind class sorting)                       |
| `pnpm typecheck`               | `next typegen` (typed routes) + `tsc --noEmit`               |
| `pnpm test` / `test:watch`     | Jest + React Testing Library                                 |
| `pnpm test:coverage`           | Jest with the 80% coverage gate                              |
| `pnpm test:e2e`                | Playwright (Chromium); starts `pnpm dev` itself or reuses it |

---

## 2. Status at a glance

| Area                                                     | Status                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Marketing site (9 pages)                                 | **Built** to the Figma frames at 1440 and 393, responsive 320–2880+. Content is typed constants                                                                                                                                                                                                                                                                                                                                                   |
| Sign-up (3 steps + done)                                 | **Built**, wired to the identity API                                                                                                                                                                                                                                                                                                                                                                                                              |
| Log in (password, sign-in link), forgot / reset password | **Built**, wired to the identity API                                                                                                                                                                                                                                                                                                                                                                                                              |
| Google / Apple sign-in                                   | Google **built** (Google's own button + `POST /auth/google`), live once `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is set; Apple "coming soon"                                                                                                                                                                                                                                                                                                                |
| Session handling                                         | **Built**: access token in memory, refresh token in an httpOnly cookie, silent refresh                                                                                                                                                                                                                                                                                                                                                            |
| Portal home                                              | **Built** for a new member with nothing booked (D·00); real dashboard to come                                                                                                                                                                                                                                                                                                                                                                     |
| Profile & settings (4 pages)                             | **Built**, wired to the account API; billing history and receipts on the orders API (commerce)                                                                                                                                                                                                                                                                                                                                                    |
| Contact form                                             | **Built**, sends to `POST /contact` (signed-in members send their token)                                                                                                                                                                                                                                                                                                                                                                          |
| Assessment, profile, booking and checkout                | **Built** on the API: questions, profile, choose, pick a time (holds), details, pay (Stripe embedded / Paystack redirect), processing, declined, confirmation, and the booking email's sign-in link (`/auth/booking-link`); the 12-week program (start date and plan, payment, you're in, waitlist); sign-up and log-in return to `?next=`. Linked from the landing pages and the portal; care-team bookings are paid at `/consultations/:id/pay` |
| Courses, messaging, video, real-time (Socket.IO), CSP    | Not started                                                                                                                                                                                                                                                                                                                                                                                                                                       |

---

## 3. Routes

Route groups (folders in brackets) share a layout and don't appear in the URL.

| Group         | Layout                                                                                                                                          | Access                                                                                                             |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `(marketing)` | `MarketingHeader` (pinned to the top) + `MarketingFooter`                                                                                       | Public; `/` sends logged-in members to `/home`                                                                     |
| `(auth)`      | `AuthFrame` (split screen that fits one laptop viewport); sign-up and log-in each keep their state in a context provider                        | Public; `/login`, `/signup` and `/forgot-password` send signed-in members to `/home`                               |
| `(portal)`    | `PortalShell` (portal header); `/profile/*` adds the settings side menu                                                                         | Signed in; signed-out visitors are sent to `/login`                                                                |
| `(checkout)`  | `(questions)`: assessment header + footer; `(steps)`: `CheckoutHeader` (stepper, Secure checkout, Help); `(confirmation)`: logo + Help + footer | Public; the 12-week program (`/enroll/*`) needs an account (signed-out people go to `/signup?next=/enroll/cohort`) |
| `(dev)`       | None                                                                                                                                            | Development and test builds only; **404 in production**                                                            |

Every page exports `metadata`; titles use the template `"%s | Reclaim Your Health"`.

### 3.1 Marketing (public)

All copy, prices and images are typed constants in `src/features/landing/content/` until the
catalogue API exists. The calls to action go into the flows below ("Take the free assessment" →
`/assessment`, "Book a Consultation" → `/book`, the consultation cards → their times, the
program → `/enroll/cohort`; `CTA_ROUTES` in `src/features/landing/constants.ts`). Only the
course player's buttons are still `ComingSoonButton`s: drawn as designed, announced as
"coming soon" and inert.

| Route                 | Page                           | What's on it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| --------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                   | Landing                        | Hero with rotating member reviews; "six drivers" explorer (tabs, ←/→ arrows; no auto-advance); consultations (`#consultations`: 30-min Fit and 75-min Strategy, each → its times at `/book/time`); 12-week teaser with the next cohort on a patterned navy background; courses (two course cards, "Every course includes", "Browse all courses" → `/courses`); member stories carousel; FAQ; closing band. "Create an Account" → `/signup`                                                                                                                                  |
| `/about`              | About                          | Values, Dr. Dieter's story timeline, physician section (`#physician`), how we work, contact band                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `/coaching`           | The 12-Week Metabolic Reset    | Hero + next-cohort card (cohorts start the 2nd Monday of Jan / Apr / Jul / Oct; the site moves on to the next one when a cohort's month arrives), fit check, "15 places" steps, 12 modules (`#modules`), a typical week, coach and quote, FAQ                                                                                                                                                                                                                                                                                                                               |
| `/courses`            | Courses                        | Featured course, search over the course cards (with empty state), comparison table, free video                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `/contact`            | Contact us                     | Contact details and the request form (`POST /contact`; signed-in members send their token too); "Message sent" dialog with the API's reference                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `/products`           | Products (Unicity supplements) | Unicity's own category chips with counts (a product can be in several), name search, all 34 products in Unicity's US store with their names, pack sizes, one-time prices and photos (checked 2026-12-10; "plus tax and shipping"; member-only packs show the member price, out-of-stock items say so), 16 to a page; each "Get on Unicity" opens that product's page and the hero's "Shop all on Unicity" opens the store, both with Dr. Dieter's referral code (`unicityProductUrl` / `UNICITY_SHOP_URL` in `content/products.ts`), in a new tab; pager hidden at one page |
| `/privacy`            | Privacy policy                 | Legal template: tabs between the three documents, sticky "On this page" with scroll-spy, help card                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `/terms`              | Terms of use                   | Same template                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `/medical-disclaimer` | Medical disclaimer             | Same template                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

Header (pinned to the top while scrolling; full width with the portal header's padding): Home,
About, Coaching, Courses, Products, Contact (the current page is marked `aria-current`), then an
outline "Sign in" → `/login`, or "Dashboard" → `/home` for a signed-in member (`HeaderAccountLink`),
and "Book a Consultation" → `/book`. Signed-in members can read the marketing pages; the logo
always goes to `/`. Below 1200px the links move into a menu
panel (Esc closes it). Footer columns: Services (both consultations → `/#consultations`, 12-Week
Metabolic Reset → `/coaching`), Courses (all → `/courses`), Company (About, Our physician →
`/about#physician`, Contact) and Legal; social icons are shown but not linked until the profile
URLs arrive.

### 3.2 Sign-up and log-in (public)

| Route                          | Screen                                         | Backend calls                                                                        |
| ------------------------------ | ---------------------------------------------- | ------------------------------------------------------------------------------------ |
| `/signup`                      | Step 1: name, email, mobile (optional); Google | `POST /auth/register` (phone left out when empty); `POST /auth/google`               |
| `/signup/verify`               | Step 2: 6-digit code (resend with countdown)   | `POST /auth/register/verify`, `POST /auth/register/resend`                           |
| `/signup/password`             | Step 3: password with strength meter           | `POST /auth/register/complete` → starts the session                                  |
| `/signup/done`                 | Account ready                                  | None (links to `/home`)                                                              |
| `/login`                       | Password, sign-in link, or Google              | `POST /auth/login` → session; `POST /auth/magic-link`; `POST /auth/google` → session |
| `/login/link-sent`             | Check your inbox (resend)                      | `POST /auth/magic-link`                                                              |
| `/auth/sign-in-link?token=…`   | Opened from the email                          | `POST /auth/magic-link/verify` → session                                             |
| `/forgot-password`             | Ask for a reset link                           | `POST /auth/password/forgot`                                                         |
| `/forgot-password/sent`        | Check your inbox (resend)                      | `POST /auth/password/forgot`                                                         |
| `/auth/reset-password?token=…` | Opened from the email: choose a new password   | `POST /auth/password/reset/check`, `POST /auth/password/reset`                       |

The in-between steps (`/signup/verify`, `/signup/password`, `/login/link-sent`,
`/forgot-password/sent`) need the email held in memory by the flow's provider; opened directly,
they send the visitor back to the flow's first step. The email-link routes use the identity
service's link format (`?token=…`).

### 3.3 Assessment, booking and checkout (public)

The assessment and booking work for guests: their assessment, booking and order tokens live in
sessionStorage through `src/features/checkout/guest-tokens.ts` only (the approved exception; no
answers or health data), and are cleared once the booking is confirmed. Members send their access
token. Pages that come from the URL (`?booking=`, `?order=`) read it in the browser.

| Route                                    | Screen                                                   | Backend calls                                                                                                                    |
| ---------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `/assessment`                            | Intro                                                    | `POST /assessments` (creates or resumes)                                                                                         |
| `/assessment/[question]`                 | The 6 questions (`main-goal` … `emotional-eating`)       | `GET /assessment/questions`, `PUT /assessments/:id/answers/:key` (saved as they change)                                          |
| `/assessment/done`, `/assessment/review` | All done, review the answers                             | `GET /assessments/:id`, `POST …/submit`                                                                                          |
| `/assessment/profile`                    | Profile, radar, recommendation                           | `GET …/profile`, `GET …/profile/pdf`, `POST …/profile/email`, `GET /products`                                                    |
| `/book`                                  | Choose how to start (`?option=`)                         | `GET /consultations/types`, `GET /products`, `GET /coaching/program`                                                             |
| `/book/time?type=`                       | Pick a time (10-minute hold)                             | `GET /consultations/availability`, `POST` / `PATCH /bookings`, `DELETE /bookings/:id/hold`                                       |
| `/book/details?booking=`                 | Your details                                             | `GET /bookings/:id`, `PUT /bookings/:id/details`                                                                                 |
| `/book/payment?booking=`                 | Pay securely; Payment declined (`&declined=1`)           | `GET /checkout/quote`, `POST /checkout`, `POST /orders/:id/installments/1/pay` (Retry)                                           |
| `/checkout/complete?order=`              | Processing (the provider's return page)                  | `POST /orders/:id/sync`, `GET /orders/:id`, then the booking or `GET /coaching/me`                                               |
| `/checkout/cancelled?order=`             | Back from the provider without paying                    | `GET /orders/:id` → the payment page, or Payment declined                                                                        |
| `/book/confirmed?booking=`               | You're booked                                            | `GET /bookings/:id`, `GET /orders/:id`                                                                                           |
| `/auth/booking-link?token=`              | Sign in from the booking email (code, optional password) | `POST /auth/booking-link`, `…/resend`, `…/confirm`; expired → `POST /auth/magic-link`                                            |
| `/consultations/:id/pay?token=`          | Pay for a call the care team booked                      | As `/book/payment` (the guest's `token` is the booking token)                                                                    |
| `/enroll/cohort`                         | Start date and payment plan (members)                    | `GET /coaching/cohorts`, `GET /checkout/quote` (1 and 3 payments), `POST /coaching/cohorts/:id/holds`, `POST /coaching/waitlist` |
| `/enroll/payment?hold=&plan=`            | Pay for the program (15-minute place hold)               | `GET /coaching/me`, `POST /checkout` (with `installments`), `DELETE /coaching/holds/:id`                                         |
| `/enroll/confirmed?order=`               | You're in                                                | `GET /orders/:id`, `GET /coaching/cohorts`, `POST /coaching/calendar`                                                            |

**Payments:** the country (guessed from the booking's time zone, or the member's address) picks
the currency. Nigeria, Ghana, Kenya and South Africa pay through Paystack (a redirect); everyone
else pays USD through Stripe, whose card form is embedded on the page (`@stripe/react-stripe-js`;
Stripe.js loads only when the form is shown). On staging, every payment goes to the API's test
checkout page.

### 3.4 Portal (signed in)

| Route                    | Screen                | Backend calls                                                                                                          |
| ------------------------ | --------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `/home`                  | Home (D·00)           | `GET /account/me` (all portal pages, through `useAccount`)                                                             |
| `/profile`               | Profile & settings    | `PATCH /account/profile`; photo: `PUT /account/photo` (multipart), `DELETE /account/photo`, `POST /account/photo/undo` |
| `/profile/security`      | Security              | `POST /account/password`                                                                                               |
| `/profile/notifications` | Notification settings | `GET`, `PUT` (save / undo), `DELETE` (reset to default) `/account/notification-preferences`                            |
| `/profile/payments`      | Payments & receipts   | `GET /orders`, `GET …/payments/:id/receipt` (+ `?format=pdf`), `POST …/receipt/email`                                  |

Log out (portal header menu) calls `POST /auth/logout` and clears the in-memory token.

### 3.5 Other

| Route            | What                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------ |
| `/design-system` | Living preview of tokens and components. Development and test only; production answers 404 |
| `/api/health`    | `GET` → `{"status":"ok"}`. Used by Docker's health check and monitoring; don't remove      |

---

## 4. Backend API

### 4.1 How the app talks to it

- Everything goes through **one function**, `api()` in `src/lib/api-client.ts`, to the Kong gateway
  at `NEXT_PUBLIC_API_URL`. REST + JSON; no raw `fetch` anywhere else.
- `api()` adds the bearer token (unless `auth: false`), `credentials: 'include'` for the refresh
  cookie, a request ID, and an `Idempotency-Key` when asked. Error responses (RFC 7807 problem
  details) become `ApiError` (`status`, `code`, `problem`); `getFieldErrors()` maps validation
  errors onto form fields.
- **Idempotency:** every POST that creates something sends a key made once per user intent
  (`useState(() => crypto.randomUUID())`) and reused on retry. 409 = still processing (retry with
  the same key); 422 = key reused with different data (a bug).
- Calls live in each feature's `api.ts`, typed, and are used through TanStack Query hooks
  (`useQuery` keys `['resource', ...inputs]`, `useMutation` + `invalidateQueries`).
- CORS errors are a gateway (Kong) configuration issue, not something to work around here.

### 4.2 Sessions

Decided and built (`src/lib/auth`):

- The **access token lives in memory only** (`token-store.ts`); never in localStorage or
  sessionStorage.
- The **refresh token is an httpOnly cookie** set by the API. On `token_expired`, `api()` calls
  `POST /auth/refresh` once (shared by concurrent requests) and retries.
- Sign-up step 3, password log-in, Google, the sign-in link and the booking email's link all start
  a session through `useStartSession()`. A page reload restores it through the refresh cookie.
  Starting a session also moves an assessment taken as a guest in this tab onto the account
  (`POST /assessments/:id/claim`).
- Pages that need an account send people to `/signup?next=…` (or `/login?next=…`); sign-up,
  log-in, Google and `RedirectIfSignedIn` come back to `next` when it's a path on this site
  (`src/lib/next-path.ts`).
- `useRequireAccount()` guards portal pages; `RedirectIfSignedIn` keeps signed-in members off the
  auth pages (log in, sign-up, forgot password), not off the marketing pages.

### 4.3 Endpoints in use

| Endpoint                                                        | Used by                                                        |
| --------------------------------------------------------------- | -------------------------------------------------------------- |
| `POST /auth/register`                                           | `/signup`                                                      |
| `POST /auth/register/verify`                                    | `/signup/verify`                                               |
| `POST /auth/register/resend`                                    | `/signup/verify`                                               |
| `POST /auth/register/complete`                                  | `/signup/password`                                             |
| `POST /auth/login`                                              | `/login`                                                       |
| `POST /auth/magic-link`                                         | `/login`, `/login/link-sent`                                   |
| `POST /auth/magic-link/verify`                                  | `/auth/sign-in-link`                                           |
| `POST /auth/google`                                             | `/login`, `/signup` (Google's button)                          |
| `POST /auth/password/forgot`                                    | `/forgot-password`, `/forgot-password/sent`                    |
| `POST /auth/password/reset/check`                               | `/auth/reset-password`                                         |
| `POST /auth/password/reset`                                     | `/auth/reset-password`                                         |
| `POST /auth/refresh`                                            | `api()` (silent refresh)                                       |
| `POST /auth/logout`                                             | Portal header                                                  |
| `GET /account/me`                                               | Every portal page                                              |
| `PATCH /account/profile`                                        | `/profile`                                                     |
| `PUT` / `DELETE /account/photo`, `POST /account/photo/undo`     | `/profile`                                                     |
| `POST /account/password`                                        | `/profile/security`                                            |
| `GET` / `PUT` / `DELETE /account/notification-preferences`      | `/profile/notifications`                                       |
| `GET /orders`, `GET` / `POST …/payments/:id/receipt[/email]`    | `/profile/payments`                                            |
| `POST /contact`                                                 | `/contact`                                                     |
| `POST /assessments/:id/claim`                                   | Any sign-in, with a guest assessment                           |
| Assessment, consultations, bookings, checkout, orders, coaching | The pages in [3.3](#33-assessment-booking-and-checkout-public) |
| `POST /auth/booking-link`, `…/resend`, `…/confirm`              | `/auth/booking-link`                                           |

Profile photos are served from `res.cloudinary.com` (allowed in `next.config.ts` →
`images.remotePatterns`).

### 4.4 Endpoints still to come

These screens are built against a typed stand-in and switch over by changing one function:

| Needed endpoint                                                                                                                                | Where it plugs in                                                                               |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Catalogue on the marketing pages: cohorts, course and consultation prices (the flows in 3.3 already use `GET /products` and `GET /coaching/*`) | `src/features/landing/content/{cohort,courses,coaching}.ts`, `src/features/portal/constants.ts` |
| Apple sign-in (`503 provider_not_configured` today)                                                                                            | `SocialButtons` (`src/components/ui/SocialButtons.tsx`)                                         |

---

## 5. Architecture

### 5.1 Folders

```
src/
├── app/                    Routes only (page, layout, metadata); thin wrappers over features
│   ├── (marketing)/        9 public pages
│   ├── (auth)/             sign-up, log-in, password reset
│   ├── (portal)/           home, profile & settings
│   ├── (checkout)/         assessment, booking, payment, confirmation, the 12-week program
│   ├── (dev)/design-system
│   ├── api/health/
│   ├── globals.css         Tailwind v4 @theme: every colour, type, shadow and breakpoint token
│   ├── layout.tsx          <html>, Plus Jakarta Sans, Providers, title template
│   └── providers.tsx       TanStack Query (60s fresh, 1 retry, no refetch on focus), toasts
├── features/<area>/        components/, hooks/, api.ts, schemas.ts, types.ts, content/, index.ts
│   ├── landing/            marketing site (pages, content constants, contact form, filters)
│   ├── signup/             3-step sign-up
│   ├── auth/               log in, sign-in link, forgot / reset password
│   ├── portal/             portal shell and home
│   ├── profile/            profile & settings, photo crop/upload, security, notifications, billing
│   ├── assessment/         the questions, review, profile and recommendation
│   ├── booking/            choose, pick a time, details, pay, processing, booked
│   ├── checkout/           quotes, checkout, orders, guest tokens, the shared payment card (Stripe)
│   ├── enrollment/         the 12-week program: start date, plan, payment, waitlist, you're in
│   └── design-system/      the /design-system preview
├── components/ui/          Generic UI with no domain knowledge (+ icons/)
├── assets/marketing/       Content photos, imported in code for blur-up placeholders
├── hooks/                  Hooks shared by 2+ features (account, session, countdown, hold timer, next path, logout, accordion)
├── lib/                    api-client, auth/ (session), money, schemas, next-path, save-file, utils (cn, FONT_SIZES)
├── test/render.tsx         renderWithClient(): fresh QueryClient + ToastProvider for tests
└── env.ts                  Validated env vars (import { env } from '@/env')
e2e/                        Playwright specs + support/ (identity and checkout API mocks, log-in helper)
public/                     Static files served as they are (logos, icons)
docs/ONBOARDING.md          Onboarding guide for new developers
```

Routes import from `@/features/<area>` (each feature's `index.ts`), never from deep paths.

### 5.2 Server and client components

Pages and most sections are **server components**. `'use client'` is used only for leaf
components with state, effects or browser APIs: forms, carousels (`useAutoAdvance`), the drivers
explorer, scroll-spy, searches and filters, dialogs, the mobile menu, and anything using TanStack
Query hooks. Server-rendered children are passed into client wrappers where possible (for
example, the featured course inside `CourseBrowser`).

### 5.3 Shared UI (`src/components/ui`)

Accordion, Alert, AuthCard (with an optional step bar) / AuthFrame / AuthSidePanel, Avatar, Badge, Button / ButtonLink,
Checkbox, ChipButton, ComingSoonButton, Dialog (native `<dialog>`: focus trap, Esc, bottom sheet
on phones), Logo, NumberedList, OtpInput, PageLoader (each route group's `loading.tsx`), Pagination, PasswordField / PasswordStrength,
SearchField, SegmentedLinks, SelectField, Skeleton (content-shaped loading placeholders), SocialButtons, StarRating, Switch, TabLinks, TextField,
TextareaField, Toast / ToastProvider, and ~55 icons in `icons/`.

### 5.4 Forms

Zod schemas in each feature's `schemas.ts` (types via `z.infer`); validation on submit with
`z.flattenError`, messages under each field (`aria-describedby`), focus moves to the first
invalid field, and API validation errors land on the same fields. Buttons show a spinner and stay
disabled while a mutation is pending.

---

## 6. Design system and layout rules

- **Tokens only.** Colours, type sizes, shadows and breakpoints are defined in
  `src/app/globals.css` (`@theme`); Tailwind's default palette is removed. No hex values in
  components. New text sizes must also be added to `FONT_SIZES` in `src/lib/utils.ts` (so `cn()`
  merges them correctly) and to the `/design-system` lists.
- **Spacing** follows a 4px grid (Tailwind's scale, no arbitrary pixel values).
- **Breakpoints:** mobile first; `md` 768px, `lg` 1200px (`--breakpoint-lg: 75rem`), `xl` 1280px,
  `3xl` 1600px (`--breakpoint-3xl: 100rem`).
  Designs exist at 1440 (desktop) and 393 (mobile); everything between is checked for overflow.
- **Containers:** page content has no max width. Marketing sections use `px-6 md:px-10 lg:px-page`
  and portal screens `px-6 md:px-8 lg:px-page`. `page` is a spacing token (`--spacing-page`): a side
  margin of 80px up to 1600px (the 1440 frame as drawn), growing smoothly to 5% at 1920 and 10% at 3440. `lg:right-page` lines absolutely positioned items up with it. Focused columns (auth,
  checkout steps, profile, reports, conversations) keep their own `max-w-*`. Section rhythm is
  `py-16 md:py-20` (`lg:py-24` on the tallest sections).
- **Large screens:** the root font size is 16px up to 1920px wide, then grows with the width
  (2560 ≈ 1.33×, capped at 1.5× from 2880). Everything is sized in rem, so the layout scales.
- **Auth screens** fit one viewport from 1200px wide (`AuthFrame`, plus `short:` steps for windows
  1000px tall or less): 1440×900, 1366×768, 1536×730 and 1920×961 need no scrolling.
- **Motion:** wrap a section in `ScrollReveal` (`src/features/landing/components/shared`) and mark
  blocks with `data-reveal` to fade them up as they scroll in (staggered); `data-draw` lines draw
  in. `CountUp` / `CountUpText` count numbers up once in view, with the real number always in the
  DOM. The CSS is in `globals.css`; nothing moves for reduced motion or without JavaScript.
- **Toasts:** `useToast()`; 4 s, paused while hovered or focused, progress bar, swipe to dismiss
  on touch, at most 3 at a time (`TOAST_DURATION_MS`, `MAX_TOASTS` in `ToastProvider.tsx`).
- **Pointer cursor** on everything clickable comes from a base rule in `globals.css`; disabled and
  `aria-disabled` elements get `not-allowed`.
- **Accessibility:** one `<h1>` per page, headings in order, labelled fields, keyboard-operable
  controls with visible focus, WCAG AA contrast, `prefers-reduced-motion` respected (carousels
  don't auto-advance; smooth scrolling becomes instant).

**Design references are local only.** Screen references and the log of every deviation from the
Figma frames live in `references/` (excluded through `.git/info/exclude`, not in the repo):
`references/design-changes.md` lists rounding, token mapping, undrawn states, responsive
decisions and open questions for the designer, per flow. Ask for a copy if you need it.

---

## 7. Quality gates and tests

**Definition of done:** `pnpm lint`, `pnpm typecheck` and `pnpm test:coverage` (≥80%) pass.

| Gate                   | Where                                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------------------- |
| On commit              | Husky → lint-staged (`eslint --fix`, `prettier --write` on staged files) + commitlint          |
| On push                | Husky → typecheck + unit tests                                                                 |
| On every PR and `main` | GitHub Actions: format check → lint → typecheck → coverage → build → Playwright → Docker build |
| Weekly                 | Dependabot dependency PRs                                                                      |

**Current numbers:** 186 Jest suites / 1116 tests, 98.6% statement and 94.4% branch coverage;
18 Playwright specs / 72 tests passing (the design-system preview is skipped in CI), including a guest assessment and a guest booking paid end to end against a faked API.

- **Unit and component tests** sit next to the file (`X.test.tsx`), use React Testing Library
  (role queries first, `userEvent.setup()`), and wrap query components in `renderWithClient()`.
  `fetch` is mocked as in `src/lib/api-client.test.ts`.
- **E2E tests** (`e2e/`) use role-based locators. Auth and portal specs run against a mocked
  identity API (`e2e/support/mock-identity-api.ts`), so they need no backend.
  `e2e/assessment.spec.ts` and `e2e/booking.spec.ts` click through as a guest against a faked
  assessment, booking and checkout API (`e2e/support/mock-checkout-api.ts`, shaped like the API
  reference), paying on the staging test checkout page. `e2e/marketing.spec.ts` checks every
  marketing page's title and h1, that every internal link and `#section` exists, header / footer /
  mobile-menu click-throughs, the course player's coming-soon actions and no horizontal scroll at
  320px.

---

## 8. Build, run and deploy

- `next.config.ts`: `output: 'standalone'`, no `X-Powered-By`, strict mode, and security headers
  on every response (HSTS, `nosniff`, `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy
  allowing camera and microphone on our own origin only, for consultations).
- **Docker:** multi-stage, non-root Node 22 Alpine image with a health check on `/api/health`.
  Pass the `NEXT_PUBLIC_*` values as build args (`NEXT_PUBLIC_GOOGLE_CLIENT_ID` is optional).
  They're baked in at build time, so changing one needs a new build, not a restart.
  `docker compose up --build` runs it on 3100.
- **Hosting:** Render (`render.yaml`), live at `https://ryh-client.onrender.com`, against the
  staging API. GitHub Actions deploys it after CI passes on `main`.
- **No Content Security Policy yet:** add one once the video and analytics scripts are known. It
  must allow Stripe (`js.stripe.com` for scripts and frames, `api.stripe.com` for requests), the
  only third-party script today, loaded on the payment pages only.

---

## 9. Open items

Search the code for the tag to find each spot.

| Tag / item        | Waiting on       | What                                                                                                                                                                                                                     |
| ----------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `TODO(catalogue)` | Backend          | Cohorts, course and consultation prices (currently constants)                                                                                                                                                            |
| `TODO(auth)`      | Backend / client | Google Client ID for `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (and test users while Google is in test mode); Apple (API returns 503 until configured)                                                                              |
| `TODO(content)`   | Client           | Real contact, privacy and legal addresses and phone; social profile URLs (footer icons shown, not linked); Unicity prices and products re-checked when Unicity changes them; photos for 3 reviewers and 2× driver photos |
| `TODO(copy)`      | Client           | Draft FAQ answers (landing 2–4, coaching 2–5); cookie wording in the privacy policy                                                                                                                                      |
| Google origins    | Backend          | `http://localhost:3100` and `https://ryh-client.onrender.com` in the Google console's "Authorized JavaScript origins" (staging CORS already allows both)                                                                 |
| Not started       | Planning         | Course player, messaging and notifications (Socket.IO), video consultations, CSP (Stripe needs js.stripe.com)                                                                                                            |

---

## 10. Conventions

The full rules, with examples, are in [docs/ONBOARDING.md](docs/ONBOARDING.md) (parts 4 and 6).
The ones that matter most in review:

- **Branches** `<type>/<kebab-description>`; never commit to `main`. **Commits** follow
  Conventional Commits, `type(scope): lower-case summary`, ≤72 characters, no full stop. Scopes:
  landing, auth, assessment, booking, consultation, checkout, orders, learning, portal, messaging,
  notifications, reviews, ui, layout, api, deps, ci. Never `--no-verify`.
- **No new dependencies** without the team lead's approval. pnpm only.
- **TypeScript:** strict with `noUncheckedIndexedAccess`; no `any`; `import type` for types;
  named exports (default only where Next requires); components under ~200 lines.
- **Data:** only through `api()` and the feature's `api.ts`; every data screen handles loading,
  error, empty and success; friendly error text, never raw errors.
- **Privacy (health product):** no real patient data in code, tests or fixtures (use "Jane Test",
  test@example.com); never log personal or health data or tokens; no tokens or health data in
  localStorage / sessionStorage; no secrets in the repo or in `NEXT_PUBLIC_*`; no
  `dangerouslySetInnerHTML`; no third-party scripts.
- **Next.js 16** has breaking changes from earlier versions: check `node_modules/next/dist/docs/`
  before using an API you haven't used here.
