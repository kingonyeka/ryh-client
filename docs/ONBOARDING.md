# ryh-client: onboarding guide

The patient-facing web app for **Reclaim Your Health (RYH)**. It's built with **Next.js 16**, **React 19**, **TypeScript** in strict mode and **Tailwind CSS v4**, and managed with **pnpm**. It ships as a **Docker** image and is checked on every pull request by **GitHub Actions**.

> **Read this first.** This document is your onboarding guide (moved here from the README; the README is now the project reference for the lead developer). It explains what the product is, how this repo was set up and why, every package and file in it, and how to use each tool (pnpm, Git, Prettier, ESLint, TypeScript, Jest, Playwright, Docker, CI). You don't need to have used any of them before.
>
> **First day:** read Parts 1 to 4 in order and get the app running. **First week:** read the rest. After that, use it as reference.

---

## Contents

**Part 1: The project**

- [1.1 What we're building](#11-what-were-building)
- [1.2 Where this app fits in the system](#12-where-this-app-fits-in-the-system)
- [1.3 The three codebases](#13-the-three-codebases)
- [1.4 Where to find designs and specs](#14-where-to-find-designs-and-specs)

**Part 2: What has been done so far**

- [2.1 Setup summary](#21-setup-summary)
- [2.2 Tech stack at a glance](#22-tech-stack-at-a-glance)
- [2.3 Every package installed, and why](#23-every-package-installed-and-why)
- [2.4 Every file in the repo, explained](#24-every-file-in-the-repo-explained)
- [2.5 What is not done yet](#25-what-is-not-done-yet)

**Part 3: Set up your machine**

- [3.1 Install the tools](#31-install-the-tools)
- [3.2 Clone and run the app](#32-clone-and-run-the-app)
- [3.3 Run the backend (when you need real data)](#33-run-the-backend-when-you-need-real-data)

**Part 4: How we work**

- [4.1 The daily workflow, step by step](#41-the-daily-workflow-step-by-step)
- [4.2 Branches](#42-branches)
- [4.3 Commit messages](#43-commit-messages)
- [4.4 Git hooks: what runs automatically](#44-git-hooks-what-runs-automatically)
- [4.5 Pull requests and code review](#45-pull-requests-and-code-review)
- [4.6 Keeping your branch up to date](#46-keeping-your-branch-up-to-date)

**Part 5: Tool guides**

- [5.1 pnpm](#51-pnpm)
- [5.2 Prettier (formatting)](#52-prettier-formatting)
- [5.3 ESLint (linting)](#53-eslint-linting)
- [5.4 TypeScript (type checking)](#54-typescript-type-checking)
- [5.5 Jest and React Testing Library (unit and component tests)](#55-jest-and-react-testing-library-unit-and-component-tests)
- [5.6 Playwright (end-to-end tests)](#56-playwright-end-to-end-tests)
- [5.7 Docker](#57-docker)
- [5.8 GitHub Actions CI](#58-github-actions-ci)
- [5.9 Dependabot](#59-dependabot)
- [5.10 Deployment (CD)](#510-deployment-cd)

**Part 6: Writing code here**

- [6.1 Project structure and where things go](#61-project-structure-and-where-things-go)
- [6.2 Routing with the App Router](#62-routing-with-the-app-router)
- [6.3 Server vs client components](#63-server-vs-client-components)
- [6.4 Styling with Tailwind v4](#64-styling-with-tailwind-v4)
- [6.5 Environment variables](#65-environment-variables)
- [6.6 Calling the backend API](#66-calling-the-backend-api)
- [6.7 Fetching data with TanStack Query](#67-fetching-data-with-tanstack-query)
- [6.8 Forms and validation with Zod](#68-forms-and-validation-with-zod)
- [6.9 Coding conventions](#69-coding-conventions)
- [6.10 Security and privacy rules](#610-security-and-privacy-rules)
- [6.11 Accessibility rules](#611-accessibility-rules)

**Part 7: Reference**

- [7.1 All scripts](#71-all-scripts)
- [7.2 Troubleshooting](#72-troubleshooting)
- [7.3 Cheat sheets](#73-cheat-sheets)
- [7.4 Glossary](#74-glossary)
- [7.5 Who to ask](#75-who-to-ask)

---

# Part 1: The project

## 1.1 What we're building

**Reclaim Your Health** is a medical weight-loss platform for Kaltech. It replaces and modernises the existing site at https://reclaimyourhealthsolutions.com/ (use it as a reference for the brand and content).

It has two main products.

**1. Consultations**

- A client books a **30-minute** or **75-minute** consultation. The 75-minute one is a more in-depth assessment, and the two are priced differently.
- The client fills in an assessment, picks a date and time (the slot is held for a short time while they pay), pays, and gives consent.
- The consultation runs over **video** inside the app. AI transcribes it and produces a summary, records the client's answers to the consultant's questions, and helps produce an assessment with next steps.
- The client receives emails and receipts, and can see their results in their portal.

**2. The 12-week program (courses)**

- A full e-commerce flow: a catalogue, checkout, payment (Stripe and Paystack), receipts, order history and refunds.
- On-demand video lessons and live video sessions, progress tracking and certificates.

Around both products, there are:

- **Accounts:** registration, login with a password or a one-time code, Google and Apple sign-in, and forgot password.
- **A client portal:** bookings, orders, program progress, messages, notifications, documents and health tracking.
- **Reviews and feedback.**

**This repo (`ryh-client`)** is everything the **client (patient)** sees: the public landing pages, the booking and checkout flows, the learning experience and the portal. Staff use a separate admin app (section 1.3).

## 1.2 Where this app fits in the system

```mermaid
flowchart LR
    user["Patient's browser"]
    client["ryh-client<br/>(this repo, Next.js)<br/>localhost:3100"]
    admin["ryh-admin<br/>(staff console)"]
    cf["Cloudflare<br/>CDN · firewall"]
    kong["Kong API gateway<br/>localhost:8000/v1"]
    svcs["19 backend microservices<br/>(ryh-api, NestJS)"]
    ext["Stripe · Paystack · video ·<br/>AI · email · SMS providers"]

    user --> client
    client -- "REST calls: /v1/..." --> cf --> kong --> svcs
    admin --> cf
    svcs <--> ext
```

What this means for you:

- The frontend **only ever talks to one URL**: the Kong gateway (`NEXT_PUBLIC_API_URL`, which is `http://localhost:8000/v1` locally). Kong forwards each request to the right service.
- The API is **REST + JSON**, not GraphQL.
- The backend is split into **19 services**. Each one owns one area and has its own path under `/v1/`. The main ones you'll call:

| Area          | Service                  | What it does for the frontend                                            |
| ------------- | ------------------------ | ------------------------------------------------------------------------ |
| Access        | **Identity & Access**    | Register, login, one-time codes, Google/Apple, forgot password, sessions |
|               | **Client Profile**       | The patient's profile and personal details                               |
| Clinical      | **Assessment**           | The intake questionnaire before a consultation                           |
|               | **Scheduling & Booking** | Available slots, slot holds, bookings, rescheduling                      |
|               | **Consultation**         | Consultation details, summaries and reports                              |
|               | **Real-time Video**      | Joining a video consultation                                             |
|               | **Health Tracking**      | Weight and progress check-ins                                            |
| Commerce      | **Catalogue & Pricing**  | Consultation types, programs, prices, promo codes                        |
|               | **Orders & Checkout**    | Carts, orders, receipts, refunds                                         |
|               | **Payments**             | Starting and confirming payments with Stripe / Paystack                  |
| Learning      | **Learning**             | Programs, lessons, progress, certificates                                |
|               | **Media & Streaming**    | Video playback for lessons and live sessions                             |
|               | **Reviews & Feedback**   | Ratings and reviews                                                      |
| Communication | **Messaging**            | Chat between the patient and the care team                               |
|               | **Notifications**        | In-app notifications (plus email and SMS on the backend)                 |
|               | **Files & Documents**    | Downloads: reports, receipts, certificates                               |

The others (AI, Audit, Reports & Analytics) are internal or admin-only.

- Real-time features (messages, notifications, live consultation status) will use **WebSockets (Socket.IO)**. They aren't wired up yet.

## 1.3 The three codebases

| Repo                                               | What it is                                                                                              | Stack                                         |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| [`ryh-api`](https://github.com/kingonyeka/ryh-api) | The backend: 19 NestJS microservices, the Kong gateway, Postgres, Redis, RabbitMQ, and all backend docs | NestJS, Drizzle ORM, Docker, pnpm + Turborepo |
| **`ryh-client`** (this repo)                       | The patient web app                                                                                     | Next.js, React, Tailwind                      |
| `ryh-admin`                                        | The staff and admin console                                                                             | Planned                                       |

This repo uses the **same tooling rules as `ryh-api`**: the same Node and pnpm versions, ESLint 9, Prettier, Jest, Husky, commitlint and Conventional Commits. Once you know one repo, you know how to work in the other.

## 1.4 Where to find designs and specs

| What                                            | Where                                                                                                                  |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **UI designs** (what you build)                 | The Figma design file **"Reclaim your Health"**. Ask the team lead for access.                                         |
| Brainstorming board (context only, not designs) | The FigJam board **"System Work flow"**                                                                                |
| Every user journey, step by step                | `ryh-api/docs/flows/`: one file per flow, with a sequence diagram, the steps, the failure cases and the test scenarios |
| How the backend services work together          | `ryh-api/docs/architecture/`                                                                                           |
| Each service's endpoints                        | The README in each service folder in `ryh-api`                                                                         |
| The current website, for reference              | https://reclaimyourhealthsolutions.com/                                                                                |

**A good habit:** before building a screen, read the matching flow in `ryh-api/docs/flows/`. It tells you which endpoints the screen calls, what can go wrong, and what states you need to design for (loading, empty, error, success).

---

# Part 2: What has been done so far

## 2.1 Setup summary

The repo has been **set up from scratch with production-grade tooling**. It contains **no product screens yet**: building those is your job. Here's what was done, in order:

| #   | Step                                   | Result                                                                                                                                                   |
| --- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Created the app with `create-next-app` | Next.js 16, App Router, TypeScript, Tailwind v4, ESLint, `src/` folder, `@/` import alias, pnpm                                                          |
| 2   | Pinned versions and added scripts      | Node `>=22.11 <25` enforced, pnpm version pinned, dev server on port **3100**, all scripts in `package.json`                                             |
| 3   | Installed the tooling                  | Data fetching, validation, formatting, testing and git-hook packages (section 2.3)                                                                       |
| 4   | Added git hooks                        | Husky runs lint-staged on commit, commitlint on the message, and typecheck + tests on push                                                               |
| 5   | Created the folder structure           | `src/components/ui`, `src/features`, `src/hooks`, `src/types`, `e2e/`                                                                                    |
| 6   | Configured formatting and linting      | `.editorconfig`, `.gitattributes`, Prettier, ESLint flat config, lint-staged, commitlint, stricter `tsconfig.json`, VS Code settings                     |
| 7   | Built the app foundation               | Env validation (`src/env.ts`), API client, `cn()` helper, TanStack Query provider, root layout, placeholder home page, health endpoint, security headers |
| 8   | Set up testing                         | Jest + React Testing Library with an 80% coverage gate and sample tests; Playwright with sample e2e tests                                                |
| 9   | Set up Docker                          | A multi-stage, non-root production image with a health check, plus `docker-compose.yml`                                                                  |
| 10  | Set up CI and GitHub                   | GitHub Actions pipeline, Dependabot, PR template, CODEOWNERS                                                                                             |
| 11  | Verified everything                    | Format, lint, typecheck, tests, build, e2e and Docker all pass                                                                                           |
| 12  | Pushed                                 | First commit on `main` of `kingonyeka/ryh-client` (private)                                                                                              |

**In short:** you can clone the repo, run one command and start building screens. Formatting, linting, type checking, testing, Docker and CI are already done for you.

## 2.2 Tech stack at a glance

| Concern                      | Choice                                         | Version                |
| ---------------------------- | ---------------------------------------------- | ---------------------- |
| Runtime                      | Node.js                                        | 22 LTS (`>=22.11 <25`) |
| Package manager              | pnpm                                           | 10                     |
| Framework                    | Next.js (App Router, Turbopack)                | 16                     |
| UI library                   | React                                          | 19                     |
| Language                     | TypeScript (strict)                            | 5                      |
| Styling                      | Tailwind CSS                                   | 4                      |
| Server state / data fetching | TanStack Query                                 | 5                      |
| Validation                   | Zod                                            | 4                      |
| Lint                         | ESLint (flat config) with `eslint-config-next` | 9                      |
| Format                       | Prettier + Tailwind class sorting              | 3                      |
| Unit and component tests     | Jest + React Testing Library                   | 30 / 16                |
| End-to-end tests             | Playwright                                     | 1.x                    |
| Git hooks                    | Husky + lint-staged + commitlint               | 9 / 16 / 20            |
| Container                    | Docker (multi-stage, Node 22 Alpine)           | n/a                    |
| CI                           | GitHub Actions + Dependabot                    | n/a                    |

> The exact installed versions are in `package.json` and `pnpm-lock.yaml`. The table above shows the major versions.

## 2.3 Every package installed, and why

### Runtime dependencies (`dependencies`: shipped to users)

| Package                 | What it's for                                                          | You'll use it when…                                             |
| ----------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------- |
| `next`                  | The framework: routing, rendering, builds, image optimisation          | Always                                                          |
| `react`, `react-dom`    | The UI library                                                         | Always                                                          |
| `@tanstack/react-query` | Fetching, caching and refetching server data; loading and error states | Loading or sending data from client components (section 6.7)    |
| `zod`                   | Schemas that validate data at runtime and generate TypeScript types    | Validating forms, API responses and env variables (section 6.8) |
| `clsx`                  | Joins class names, with conditions                                     | Through `cn()`                                                  |
| `tailwind-merge`        | Resolves conflicting Tailwind classes (`p-2` vs `p-4`)                 | Through `cn()`                                                  |

### Development dependencies (`devDependencies`: tooling only, never shipped)

**Language and styling**

| Package                                           | What it's for                                                     |
| ------------------------------------------------- | ----------------------------------------------------------------- |
| `typescript`                                      | The TypeScript compiler (`pnpm typecheck`)                        |
| `@types/node`, `@types/react`, `@types/react-dom` | Type definitions for Node and React                               |
| `tailwindcss`, `@tailwindcss/postcss`             | Tailwind v4 and its PostCSS plugin (used by `postcss.config.mjs`) |

**Linting and formatting**

| Package                       | What it's for                                                                                 |
| ----------------------------- | --------------------------------------------------------------------------------------------- |
| `eslint`                      | The linter                                                                                    |
| `eslint-config-next`          | Next.js lint rules: React, React Hooks, accessibility (jsx-a11y), Core Web Vitals, TypeScript |
| `eslint-config-prettier`      | Turns off ESLint rules that would clash with Prettier                                         |
| `prettier`                    | The code formatter                                                                            |
| `prettier-plugin-tailwindcss` | Sorts Tailwind classes in the official order                                                  |

**Testing**

| Package                       | What it's for                                                                  |
| ----------------------------- | ------------------------------------------------------------------------------ |
| `jest`                        | The test runner for unit and component tests                                   |
| `jest-environment-jsdom`      | A fake browser (DOM) so React components can render inside Jest                |
| `@types/jest`                 | Types for `describe`, `it`, `expect`…                                          |
| `@testing-library/react`      | Renders components and finds elements the way a user would                     |
| `@testing-library/dom`        | The core DOM queries that React Testing Library is built on                    |
| `@testing-library/jest-dom`   | Extra matchers: `toBeInTheDocument()`, `toBeVisible()`, `toHaveTextContent()`… |
| `@testing-library/user-event` | Realistic clicks and typing in tests                                           |
| `@playwright/test`            | End-to-end tests in a real browser                                             |

**Git workflow**

| Package                                              | What it's for                                                |
| ---------------------------------------------------- | ------------------------------------------------------------ |
| `husky`                                              | Runs scripts on git events (commit, push)                    |
| `lint-staged`                                        | Runs ESLint and Prettier only on the files you're committing |
| `@commitlint/cli`, `@commitlint/config-conventional` | Checks that commit messages follow Conventional Commits      |

> **Adding a package:** ask the team lead first. Every dependency adds bundle size, security risk and maintenance. If it's approved, install it with `pnpm add <pkg>` (or `pnpm add -D <pkg>` for tooling) and commit the `pnpm-lock.yaml` change in the same commit.

## 2.4 Every file in the repo, explained

```
ryh-client/
├── .github/
│   ├── workflows/ci.yml            CI pipeline (section 5.8)
│   ├── dependabot.yml              Weekly dependency update PRs (section 5.9)
│   ├── pull_request_template.md    The form every PR fills in
│   └── CODEOWNERS                  Who must review changes
├── .husky/
│   ├── pre-commit                  Runs lint-staged
│   ├── commit-msg                  Runs commitlint
│   └── pre-push                    Runs typecheck + unit tests
├── .vscode/
│   ├── settings.json               Format on save, fix lint on save, LF line endings
│   └── extensions.json             Recommended extensions
├── e2e/
│   └── home.spec.ts                Sample Playwright tests
├── public/                         Static files served from /
├── src/
│   ├── app/
│   │   ├── api/health/route.ts     GET /api/health → {"status":"ok"}
│   │   ├── favicon.ico
│   │   ├── globals.css             Tailwind import, theme tokens, global styles
│   │   ├── layout.tsx              Root layout: <html>, fonts, metadata, providers
│   │   ├── page.tsx                Home page (placeholder)
│   │   └── providers.tsx           TanStack Query provider
│   ├── components/ui/              Shared UI components (empty: .gitkeep)
│   ├── features/                   Product areas (empty: .gitkeep)
│   ├── hooks/                      Shared hooks (empty: .gitkeep)
│   ├── lib/
│   │   ├── api-client.ts           The one way to call the backend
│   │   ├── api-client.test.ts      Its tests
│   │   ├── utils.ts                cn() class-name helper
│   │   └── utils.test.ts           Its tests
│   ├── types/                      Shared types (empty: .gitkeep)
│   └── env.ts                      Validates environment variables
├── .dockerignore                   What Docker leaves out of the image
├── .editorconfig                   Indentation, line endings, charset
├── .env.example                    Template for your .env.local (committed)
├── .env.test                       Env values used by Jest (committed)
├── .gitattributes                  Forces LF line endings in git
├── .gitignore                      What git ignores
├── .lintstagedrc.mjs               What runs on staged files at commit time
├── .npmrc                          engine-strict=true (refuses the wrong Node version)
├── .nvmrc                          "22", for nvm users
├── .prettierignore                 What Prettier skips
├── .prettierrc.json                Prettier rules
├── commitlint.config.mjs           Commit message rules
├── docker-compose.yml              Runs the production image locally
├── Dockerfile                      How the production image is built
├── eslint.config.mjs               ESLint rules
├── jest.config.mjs                 Jest configuration
├── jest.setup.ts                   Runs before every test file
├── next.config.ts                  Next.js configuration and security headers
├── next-env.d.ts                   Generated by Next.js (don't edit)
├── package.json                    Scripts, dependencies, engines
├── playwright.config.ts            Playwright configuration
├── pnpm-lock.yaml                  Exact dependency versions (don't edit by hand)
├── postcss.config.mjs              Loads Tailwind into the CSS pipeline
├── README.md                       Project reference (routes, API, status)
└── tsconfig.json                   TypeScript settings
```

### The important files in detail

**`package.json`**

- `"engines": { "node": ">=22.11 <25" }` together with `.npmrc` (`engine-strict=true`) means `pnpm install` **refuses to run** on the wrong Node version. This avoids "works on my machine" bugs.
- `"packageManager": "pnpm@10.x"` pins pnpm, so CI and Docker use exactly the same version.
- `"scripts"`: every command you'll run (section 7.1).

**`next.config.ts`**

- `output: 'standalone'` makes the build produce a minimal, self-contained server. This keeps the Docker image small.
- `poweredByHeader: false` stops the app from advertising that it runs Next.js.
- `reactStrictMode: true` catches unsafe React patterns in development. This is why effects run twice in dev, and that's expected.
- **Security headers** on every response:
  - `Strict-Transport-Security`: always use HTTPS
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`: the app can't be embedded in other sites (protects against clickjacking)
  - `Referrer-Policy`
  - `Permissions-Policy`: the camera and microphone are allowed **only on our own site**, because consultations use them; geolocation is off
- `images.remotePatterns`: empty for now. When images come from object storage or a CDN, add that host here, or `next/image` will refuse to load them.

**`src/env.ts`**: reads `NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_API_URL`, validates them with Zod, and **stops the app with a clear error** if one is missing or invalid. Import values from here (`import { env } from '@/env'`) instead of reading `process.env` directly. See section 6.5.

**`src/lib/api-client.ts`**: the single function (`api()`) used to call the backend. It adds the base URL, cookies, a request ID and an optional idempotency key, and turns error responses into an `ApiError`. See section 6.6.

**`src/lib/utils.ts`**: `cn()` combines class names and resolves Tailwind conflicts. See section 6.4.

**`src/app/providers.tsx`**: sets up TanStack Query for the whole app with sensible defaults:

- data is treated as fresh for 60 seconds
- a failed query is retried once
- no automatic refetch when the window regains focus

**`src/app/layout.tsx`**: the root layout. It sets the page title template (`"%s | Reclaim Your Health"`) and description, loads the Geist fonts (to be replaced with the design's fonts), and wraps every page in `<Providers>`.

**`src/app/api/health/route.ts`**: `GET /api/health` returns `{"status":"ok"}`. Docker, load balancers and monitoring use it to check that the app is alive. Don't remove it.

**`tsconfig.json`**: TypeScript in **strict** mode, plus three extra safety checks:

- `noUncheckedIndexedAccess`: `arr[0]` might be `undefined`, so you have to handle that
- `noImplicitOverride`
- `noFallthroughCasesInSwitch`

The `@/*` alias maps to `src/*`.

**`eslint.config.mjs`**: Next.js core-web-vitals rules, TypeScript rules and Prettier compatibility, plus our own rules:

- unused variables are errors, unless the name starts with `_`
- type-only imports must use `import type`
- `console.log` gives a warning (`console.warn` and `console.error` are allowed)

**`.prettierrc.json`**: single quotes, semicolons, trailing commas, 100-character lines, LF line endings, and Tailwind class sorting.

**`.lintstagedrc.mjs`**: at commit time:

- `.ts/.tsx/.js/.mjs/.cjs` files get `eslint --fix`, then `prettier --write`
- `.json/.md/.css/.yml` files get `prettier --write`

**`commitlint.config.mjs`**: uses the standard Conventional Commits rules (section 4.3).

**`jest.config.mjs`**: uses Next.js's Jest preset (`next/jest`). It:

- compiles TypeScript and JSX with SWC
- loads `.env.test`
- maps `@/` imports
- runs in jsdom (a fake browser)
- skips the `e2e/` folder
- measures coverage on `src/`, except route files in `src/app` and `env.ts`
- **fails if coverage drops below 80%**

**`jest.setup.ts`**: loads the `jest-dom` matchers, and makes `crypto.randomUUID()` available in tests.

**`playwright.config.ts`**:

- tests live in `e2e/`
- the base URL is `http://localhost:3100`
- tests run in Chromium
- it starts the app for you (`pnpm dev` locally, `pnpm start` in CI)
- in CI, failed tests retry twice and keep a trace

**`Dockerfile` / `docker-compose.yml` / `.dockerignore`**: see section 5.7.

**`.github/workflows/ci.yml`**: see section 5.8.

**`.editorconfig` + `.gitattributes`**: everyone uses 2-space indentation, UTF-8 and **LF** line endings, even on Windows. Without them, Windows (CRLF) and Mac/Linux (LF) line endings make every line look changed in git.

## 2.5 What is not done yet

These are open on purpose. They're the next pieces of work, and some need a decision first.

| Item                                                     | Status       | Notes                                                                                                                                                                                                                                                                                      |
| -------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Product screens**                                      | Not started  | Your work. Build from the Figma "Reclaim your Health" file.                                                                                                                                                                                                                                |
| **Design tokens** (colours, fonts, spacing, radius)      | Not started  | Take them from Figma and put them in `src/app/globals.css` under `@theme`. Replace the Geist fonts with the design's fonts in `layout.tsx`.                                                                                                                                                |
| **Shared UI components** (Button, Input, Select, Modal…) | Not started  | Put them in `src/components/ui`. You can start from shadcn/ui (`pnpm dlx shadcn@latest init`), but agree it with the team lead first.                                                                                                                                                      |
| **Auth on the frontend**                                 | **Decided**  | Access token in memory, refresh token in an httpOnly cookie (`references/api-reference.md` → Sessions and tokens). `src/lib/auth` holds the session; `api()` refreshes once on `token_expired`. Sign-up and log in start sessions this way; signed-out visitors to `/home` go to `/login`. |
| **CORS for localhost:3100**                              | Backend task | Staging's gateway allows `http://localhost:3000` only; adding `localhost:3100` (and pointing local email links at it) has been asked for. If you see CORS errors, it isn't done yet.                                                                                                       |
| **WebSockets** (messages, notifications, live status)    | Not started  | Socket.IO client, later.                                                                                                                                                                                                                                                                   |
| **Payment UI** (Stripe / Paystack)                       | Not started  | Will use each provider's official frontend SDK.                                                                                                                                                                                                                                            |
| **Video consultation UI**                                | Not started  | Depends on the video provider SDK.                                                                                                                                                                                                                                                         |
| **Content Security Policy (CSP)**                        | Not started  | Add once the third-party scripts (payments, video, analytics) are known.                                                                                                                                                                                                                   |
| **Deployment**                                           | Not started  | Hosting is still being chosen. The Docker image is ready for it.                                                                                                                                                                                                                           |

---

# Part 3: Set up your machine

## 3.1 Install the tools

Install these in order. The commands are for **Windows PowerShell** (VS Code's terminal is fine). macOS notes are in _italics_.

### Git

Download it from https://git-scm.com/download/win and keep the default options. _macOS: `xcode-select --install`._

```powershell
git --version
```

Set your identity once, and stop git from changing line endings:

```powershell
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global core.autocrlf false
```

### Node.js 22 LTS

1. Download **22.x LTS** from https://nodejs.org and run the installer with the defaults.
2. **Close and reopen** the terminal, then check:

```powershell
node -v    # v22.x.x
```

> Need other Node versions for other projects? Use **nvm-windows** (https://github.com/coreybutler/nvm-windows/releases): `nvm install 22`, then `nvm use 22`. _macOS: https://github.com/nvm-sh/nvm._

### pnpm 10

```powershell
npm install -g pnpm@10
pnpm -v    # 10.x.x
```

> If PowerShell says _"running scripts is disabled on this system"_, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, then try again.

### Docker Desktop

Only needed to run the backend and to test the production image (section 5.7).

1. Download it from https://www.docker.com/products/docker-desktop/.
2. Keep **"Use WSL 2"** ticked. If Windows asks to install or update WSL, accept and restart.
3. Open Docker Desktop and wait for **"Engine running"** in the bottom-left corner.

```powershell
docker --version
docker compose version
```

### VS Code and the extensions

Open the repo folder in VS Code. When it offers the **recommended extensions**, click **Install All**:

| Extension                 | Why                                                    |
| ------------------------- | ------------------------------------------------------ |
| ESLint                    | Shows lint problems as you type and fixes them on save |
| Prettier                  | Formats on save                                        |
| Tailwind CSS IntelliSense | Autocompletes Tailwind classes                         |
| EditorConfig              | Applies `.editorconfig`                                |
| Playwright Test           | Runs and debugs e2e tests from the sidebar             |

No other setup is needed: `.vscode/settings.json` already turns on format-on-save and fix-on-save.

## 3.2 Clone and run the app

```powershell
git clone https://github.com/kingonyeka/ryh-client.git
cd ryh-client
pnpm install
Copy-Item .env.example .env.local        # macOS: cp .env.example .env.local
pnpm exec playwright install chromium    # one-time: the browser for e2e tests
pnpm dev
```

Open **http://localhost:3100**. You should see the "Reclaim Your Health" heading. Edit `src/app/page.tsx`, save, and the page updates instantly.

Check your setup is complete. Every command should pass:

```powershell
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
```

> **Why port 3100?** The backend's emails (verify account, reset password, sign-in links) link to `localhost:3100`. Don't change it.

## 3.3 Run the backend (when you need real data)

Static screens (landing pages, layouts, components) don't need the backend. Screens that load or send data do.

1. Clone [`ryh-api`](https://github.com/kingonyeka/ryh-api) next to this repo.
2. Open Docker Desktop.
3. Follow `ryh-api`'s README. In short:
   - start the infrastructure (Postgres, Redis, RabbitMQ, Mailpit, Kong) with `docker compose`
   - run the services with `pnpm dev`
4. Kong is now at **http://localhost:8000**, and this app's `NEXT_PUBLIC_API_URL` already points at `http://localhost:8000/v1`.

### Or use staging

The backend also runs at **https://ryh-gateway.onrender.com**. To use it, set `NEXT_PUBLIC_API_URL=https://ryh-gateway.onrender.com/v1` in your `.env.local` (never commit it).

- **The first request after a quiet spell can take 1–2 minutes**: the free servers sleep after 15 minutes. Wait for it; don't retry in a loop.
- **Test in Chrome.** The refresh cookie is cross-site (`SameSite=None`), which Safari and Brave may block, so "stay logged in" fails after a reload there.
- Emails only reach the backend team's test inbox, and SMS codes are only in the backend logs: ask the backend team for a code or link.
- Sign-in attempts are rate-limited per IP (20 a minute). The app shows "Too many attempts" with the wait.

**Mailpit** catches every email the backend sends locally (verification codes, receipts…). Its URL is in the `ryh-api` README. Use it to read the codes when you test sign-up and login.

---

# Part 4: How we work

## 4.1 The daily workflow, step by step

```mermaid
flowchart LR
    A["git checkout main<br/>git pull"] --> B["pnpm install"]
    B --> C["git checkout -b feat/..."]
    C --> D["pnpm dev<br/>build the screen"]
    D --> E["write tests"]
    E --> F["git add + git commit<br/>(hooks run lint + format)"]
    F --> G["git push<br/>(hooks run typecheck + tests)"]
    G --> H["Open PR → CI → review"]
    H --> I["Squash and merge"]
```

```powershell
# 1. Start from the latest main
git checkout main
git pull

# 2. Install anything teammates added (safe to run every time)
pnpm install

# 3. Create a branch for your task (see 4.2 for naming)
git checkout -b feat/booking-slot-picker

# 4. Work
pnpm dev

# 5. Check your work (the hooks also do this)
pnpm lint
pnpm typecheck
pnpm test

# 6. Commit (see 4.3 for the message format)
git add -A
git commit -m "feat(booking): add slot picker with hold countdown"

# 7. Push. The first push of a new branch needs -u
git push -u origin feat/booking-slot-picker

# 8. Open a pull request on GitHub (see 4.5)
```

**Commit small and often.** Several focused commits per day are better than one huge one at the end.

## 4.2 Branches

**Never commit directly to `main`.** `main` must always be working and deployable. Every task gets its own branch, created **from an up-to-date `main`**.

### Naming

`<type>/<short-description-in-kebab-case>`

| Prefix      | Use for                                  | Example                                   |
| ----------- | ---------------------------------------- | ----------------------------------------- |
| `feat/`     | A new screen, component or feature       | `feat/landing-hero`, `feat/checkout-page` |
| `fix/`      | A bug fix                                | `fix/slot-picker-timezone`                |
| `refactor/` | Restructuring without changing behaviour | `refactor/booking-hooks`                  |
| `test/`     | Adding or fixing tests only              | `test/checkout-e2e`                       |
| `style/`    | Visual-only tweaks (spacing, colours)    | `style/footer-spacing`                    |
| `chore/`    | Tooling, config, dependencies            | `chore/add-shadcn`                        |
| `docs/`     | Documentation only                       | `docs/readme-api-section`                 |

### Creating a branch

```powershell
git checkout main
git pull
git checkout -b feat/landing-hero
```

### Checking which branch you're on

```powershell
git branch --show-current
```

VS Code also shows it in the bottom-left corner.

### Switching branches

Commit or stash your changes first:

```powershell
git stash                 # put your unfinished changes aside
git checkout fix/other
# ...
git checkout feat/landing-hero
git stash pop             # bring them back
```

**One branch = one task = one pull request.** If you notice an unrelated bug, finish your work, then fix it on a separate `fix/` branch.

## 4.3 Commit messages

We use **Conventional Commits**. The `commit-msg` hook **rejects** any message that doesn't match.

### Format

```
type(scope): short summary in lower case

Optional body: what changed and WHY, wrapped at about 100 characters.
```

| Part      | Rules                                                                                                                      |
| --------- | -------------------------------------------------------------------------------------------------------------------------- |
| `type`    | One of the types below                                                                                                     |
| `scope`   | The area you touched: `landing`, `auth`, `booking`, `checkout`, `learning`, `portal`, `ui`, `layout`, `api`, `deps`, `ci`… |
| `summary` | Present tense ("add", not "added"), lower case, no full stop at the end, under about 72 characters                         |

| Type       | When                                             |
| ---------- | ------------------------------------------------ |
| `feat`     | A new feature or screen the user can see         |
| `fix`      | A bug fix                                        |
| `refactor` | A code change that's neither a feature nor a fix |
| `style`    | Formatting or visual-only changes                |
| `test`     | Adding or changing tests                         |
| `docs`     | Documentation                                    |
| `chore`    | Tooling, config, dependencies                    |
| `perf`     | A performance improvement                        |
| `ci`       | CI workflow changes                              |
| `build`    | Build system or Docker changes                   |

✅ Accepted:

```
feat(landing): add hero section with consultation CTA
feat(booking): show 30 and 75 minute consultation options
fix(auth): show an error when the reset link has expired
test(checkout): cover a declined card payment
style(ui): align button padding with figma
chore(deps): add react-hook-form
```

❌ Rejected:

```
update                      (no type)
Fixed the bug               (no type; capitalised)
feat: Added Booking Page.   (past tense, capitals, full stop)
```

### A commit with a body

```powershell
git commit -m "feat(checkout): add payment method selection" -m "Paystack for NGN cards, Stripe for USD. Sends an idempotency key so a double click can't create two payments."
```

## 4.4 Git hooks: what runs automatically

Husky installs the hooks when you run `pnpm install`. You don't have to set anything up.

| Hook         | Runs when    | What it does                                                              | Takes          |
| ------------ | ------------ | ------------------------------------------------------------------------- | -------------- |
| `pre-commit` | `git commit` | **lint-staged**: ESLint `--fix` and Prettier on the files you staged only | Seconds        |
| `commit-msg` | `git commit` | **commitlint** checks the message format                                  | Instant        |
| `pre-push`   | `git push`   | `pnpm typecheck`, then `pnpm test` (all unit tests)                       | Under a minute |

### When a hook fails

- **ESLint errors at commit:** read the error (file, line, rule), fix it, `git add` the file again, and commit again. `pnpm lint:fix` fixes many problems automatically.
- **Prettier changed your files:** that's normal. The formatted versions are what get committed.
- **commitlint rejected the message:** the error says which rule failed. Rewrite the message in the format from 4.3.
- **The push was blocked by type errors or failing tests:** run `pnpm typecheck` or `pnpm test` to see the errors, fix them, commit, and push again.

**Don't use `--no-verify`** to skip the hooks. CI runs the same checks, so your PR would fail anyway, and the hooks catch problems minutes earlier.

## 4.5 Pull requests and code review

1. Push your branch, then open GitHub. Click **"Compare & pull request"** (or go to **Pull requests → New**).
2. Base: `main`. Compare: your branch.
3. **Title:** use the same format as a commit, for example `feat(booking): add slot picker`.
4. **Fill in the template:**
   - **What changed** and **why**
   - **A link to the Figma frame** you built
   - **Screenshots on desktop and mobile**
   - Tick the checklist honestly
5. Wait for **CI to go green** (section 5.8). Fix anything red.
6. Request a review. CODEOWNERS adds the team lead automatically.
7. Respond to comments by pushing new commits to the same branch. The PR updates by itself.
8. When it's approved and green, click **"Squash and merge"**. This turns all your commits into one clean commit on `main`.
9. Delete the branch (GitHub offers a button), then locally:

```powershell
git checkout main
git pull
git branch -d feat/booking-slot-picker
```

**A good PR is small**: ideally under about 400 changed lines, and one screen or feature. Big PRs are slow to review and hide bugs.

## 4.6 Keeping your branch up to date

If `main` moved on while you were working:

```powershell
git checkout main
git pull
git checkout feat/my-task
git merge main
```

If there are **conflicts**:

1. VS Code highlights them. Choose **Accept Current**, **Accept Incoming** or **Accept Both** for each one, or edit by hand.
2. Run `pnpm install` (in case `package.json` changed), then `pnpm lint` and `pnpm test`.
3. Commit the result:

```powershell
git add -A
git commit -m "chore(merge): merge main into feat/my-task"
```

Not sure how to resolve a conflict? Stop and ask. A wrong resolution can silently delete a teammate's work.

---

# Part 5: Tool guides

## 5.1 pnpm

**What:** the package manager. It installs dependencies and runs scripts, like npm.

**Why we use it instead of npm:**

- It's faster and uses much less disk space: each package version is stored once on your machine and linked into projects.
- It's **strict**: you can only import packages listed in `package.json`. With npm, code can accidentally use a package that only happens to be installed because something else needs it, and it breaks later.
- The backend repo uses it too.

**Golden rule:** **never run `npm install` or `yarn` in this repo.** They'd create `package-lock.json` or `yarn.lock` and the versions would drift. If one of those files ever appears, delete it.

### From npm to pnpm

| npm                                       | pnpm                              |
| ----------------------------------------- | --------------------------------- |
| `npm install`                             | `pnpm install` (or just `pnpm i`) |
| `npm ci`                                  | `pnpm install --frozen-lockfile`  |
| `npm install axios`                       | `pnpm add axios`                  |
| `npm install -D @types/x`                 | `pnpm add -D @types/x`            |
| `npm uninstall axios`                     | `pnpm remove axios`               |
| `npm run dev`                             | `pnpm dev` (`run` is optional)    |
| `npm test`                                | `pnpm test`                       |
| `npx eslint .` (installed in the project) | `pnpm exec eslint .`              |
| `npx create-something` (one-off)          | `pnpm dlx create-something`       |
| `npm outdated`                            | `pnpm outdated`                   |
| `npm update`                              | `pnpm update`                     |

### Good to know

- **`pnpm-lock.yaml`** records the exact version of every package. **Commit it** whenever it changes. Never edit it by hand.
- After every `git pull`, run `pnpm install`. If nothing changed, it finishes in a second.
- **"Ignored build scripts"** warning: pnpm 10 blocks package install scripts for security. Run `pnpm approve-builds`, approve the listed packages, then `pnpm install`.
- **`pnpm why <pkg>`** shows why a package is installed.
- **A clean reinstall** when things are weird:

```powershell
Remove-Item -Recurse -Force node_modules, .next
pnpm install
```

## 5.2 Prettier (formatting)

**What:** formats code automatically: quotes, spacing, line breaks, commas, and the order of Tailwind classes.

**Why:** nobody argues about style, and pull requests only show real changes, not formatting noise.

**Our rules** (`.prettierrc.json`): single quotes, semicolons, trailing commas everywhere, maximum 100 characters per line, LF line endings, and Tailwind classes sorted in the official order.

### How to use it

- **Automatically:** save a file in VS Code. With the Prettier extension, it's formatted on save.
- **At commit:** lint-staged formats your staged files.
- **By hand:**

```powershell
pnpm format          # format every file
pnpm format:check    # only report unformatted files (CI runs this)
pnpm exec prettier --write src/features/booking   # one folder
```

**Files Prettier skips** (`.prettierignore`): `.next`, `coverage`, test reports, `pnpm-lock.yaml`, `public`, `next-env.d.ts`.

**If format-on-save does nothing:** make sure the Prettier extension is installed. Then right-click in the file → **Format Document With… → Configure Default Formatter → Prettier**.

## 5.3 ESLint (linting)

**What:** finds bugs and bad patterns: unused variables, broken React hook rules, missing `alt` text, `any` types, unsafe patterns.

**Our config** (`eslint.config.mjs`, ESLint 9 "flat config"):

| Layer                                | Gives us                                                                                                                                    |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `eslint-config-next/core-web-vitals` | React, React Hooks, Next.js and accessibility (jsx-a11y) rules, and performance rules (for example, use `next/image` and `next/link`)       |
| `eslint-config-next/typescript`      | TypeScript rules                                                                                                                            |
| `eslint-config-prettier`             | Turns off style rules so ESLint never fights Prettier                                                                                       |
| Our rules                            | Unused variables are errors (prefix with `_` to ignore one); `import type` is required for type-only imports; `console.log` gives a warning |

### How to use it

- **In the editor:** problems are underlined as you type. Hover to see the rule. Saving fixes the auto-fixable ones.
- **At commit:** lint-staged lints your staged files.
- **By hand:**

```powershell
pnpm lint             # check everything
pnpm lint:fix         # fix what can be fixed automatically
pnpm exec eslint src/features/booking   # one folder
```

### Reading an error

```
src/features/booking/SlotPicker.tsx
  12:9  error  'selected' is assigned a value but never used  @typescript-eslint/no-unused-vars
```

This means: in that file, at **line 12, column 9**, there's an **error** from the rule `no-unused-vars`.

### Disabling a rule

Avoid it. If you truly must, disable it for **one line** and say why:

```ts
// eslint-disable-next-line @next/next/no-img-element -- third-party avatar URL, not optimisable
<img src={avatarUrl} alt="" />
```

Never disable rules for a whole file without the team lead agreeing.

## 5.4 TypeScript (type checking)

**What:** checks that values have the right types before the code runs.

```powershell
pnpm typecheck
```

This runs `next typegen` (which generates types for your routes) and then `tsc --noEmit` (which checks every file without producing output). VS Code shows the same errors as you type.

### Strict-mode habits

```ts
// 1. noUncheckedIndexedAccess: indexing can give undefined
const first = items[0]; // type: Item | undefined
first.name; // ❌ error
first?.name; // ✅
if (first) first.name; // ✅

// 2. Type-only imports must say so
import type { Metadata } from 'next'; // ✅
import { type ReactNode, useState } from 'react'; // ✅ mixed

// 3. No `any`. Use `unknown` and narrow it
function parse(input: unknown) {
  if (typeof input === 'string') return input.trim();
}

// 4. Type component props
interface ButtonProps {
  variant?: 'primary' | 'secondary';
  children: React.ReactNode;
}
export function Button({ variant = 'primary', children }: ButtonProps) {
  /* ... */
}

// 5. Derive types from Zod schemas instead of writing them twice (see 6.8)
type BookingForm = z.infer<typeof bookingSchema>;
```

Use the **`@/` alias** for imports (`@/lib/api-client`), never long `../../..` paths.

## 5.5 Jest and React Testing Library (unit and component tests)

**What:**

- **Jest** runs tests and checks results (`expect(...)`).
- **jsdom** is a fake browser, so components can render without a real one.
- **React Testing Library (RTL)** renders components and finds elements **the way a user does**: by role, label or text.
- **user-event** simulates real clicks and typing.

### Commands

```powershell
pnpm test                     # run all unit tests once
pnpm test:watch               # re-run tests when you save (press 'p' to filter by file name)
pnpm test:coverage            # run with a coverage report; fails under 80%
pnpm test -- SlotPicker       # only tests whose file name matches "SlotPicker"
pnpm test -- -t "holds slot"  # only tests whose name matches
```

After `pnpm test:coverage`, open `coverage/lcov-report/index.html` in your browser to see exactly which lines aren't tested.

### Where tests go

**Next to the file they test**, with `.test.ts` or `.test.tsx`:

```
src/features/booking/components/SlotPicker.tsx
src/features/booking/components/SlotPicker.test.tsx
```

### The coverage rule

`pnpm test:coverage` (and CI) **fails if lines, statements, functions or branches drop below 80%** across `src/`. Route files in `src/app/` and `src/env.ts` are excluded; e2e tests cover pages. **When you add a component or hook, add its tests in the same PR.**

### Anatomy of a test

```ts
describe('formatPrice', () => {
  // a group of related tests
  it('formats naira with two decimals', () => {
    // one test: "it should…"
    // Arrange: set things up
    const amount = 150000;
    // Act: run the code
    const result = formatPrice(amount, 'NGN');
    // Assert: check the result
    expect(result).toBe('₦150,000.00');
  });
});
```

### Testing a component

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ConsultationTypePicker } from './ConsultationTypePicker';

describe('ConsultationTypePicker', () => {
  it('shows both consultation lengths', () => {
    render(<ConsultationTypePicker onSelect={jest.fn()} />);

    expect(screen.getByRole('radio', { name: /30 minutes/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /75 minutes/i })).toBeInTheDocument();
  });

  it('calls onSelect with the chosen type', async () => {
    const user = userEvent.setup();
    const onSelect = jest.fn();
    render(<ConsultationTypePicker onSelect={onSelect} />);

    await user.click(screen.getByRole('radio', { name: /75 minutes/i }));

    expect(onSelect).toHaveBeenCalledWith('75-min');
  });
});
```

### Finding elements: use this order of preference

1. `getByRole('button', { name: /pay now/i })`: best, because it's how screen readers see the page
2. `getByLabelText('Email')`: for form fields
3. `getByText('Slot no longer available')`
4. `getByTestId('…')`: last resort only

| Query      | If not found       | Use for                                                                                            |
| ---------- | ------------------ | -------------------------------------------------------------------------------------------------- |
| `getBy…`   | Throws             | Elements that should be there                                                                      |
| `queryBy…` | Returns `null`     | Checking something is **not** there: `expect(screen.queryByText('Error')).not.toBeInTheDocument()` |
| `findBy…`  | Waits, then throws | Elements that appear **later** (after a fetch): `await screen.findByText('Booked!')`               |

### Testing code that calls the API

Mock `fetch`. `src/lib/api-client.test.ts` is a full working example:

```ts
const mockFetch = jest.fn();
beforeEach(() => {
  mockFetch.mockReset();
  globalThis.fetch = mockFetch as unknown as typeof fetch;
});

mockFetch.mockResolvedValueOnce({
  ok: true,
  status: 200,
  json: () => Promise.resolve({ id: '1' }),
});
```

### Testing components that use TanStack Query

Wrap them in a fresh `QueryClient` with retries off:

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

export function renderWithQuery(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}
```

(When you first need this, put it in `src/test/render.tsx` so everyone can reuse it.)

### What to test

- ✅ What the user sees and can do: text, buttons, form errors, the loading, empty and error states
- ✅ Logic: price formatting, date and time slot handling, validation schemas
- ❌ Implementation details: internal state, class names, how many times something rendered

## 5.6 Playwright (end-to-end tests)

**What:** a real browser (Chromium) opens the app and clicks through it like a real user. It catches what unit tests can't: routing, real rendering and full flows across pages.

### Commands

```powershell
pnpm test:e2e                                    # run all e2e tests (starts the app for you)
pnpm exec playwright test --ui                   # visual runner: watch, pause, time-travel
pnpm exec playwright test e2e/home.spec.ts       # one file
pnpm exec playwright test --headed               # see the browser while it runs
pnpm exec playwright test --debug                # step through line by line
pnpm exec playwright show-report                 # open the last HTML report
pnpm exec playwright codegen localhost:3100      # record your clicks into test code
```

**First time only:** `pnpm exec playwright install chromium` (downloads the browser).

**How the app is started:** `playwright.config.ts` has a `webServer` section. Locally it runs `pnpm dev` (or reuses one that's already running on 3100). In CI it runs `pnpm start` on the production build.

You can also use the **Playwright extension in VS Code** (the flask icon in the sidebar) to run, debug and record tests by clicking.

### Where tests go

`e2e/<flow-name>.spec.ts`, **one file per user flow**, named after the flows in `ryh-api/docs/flows/`:

```
e2e/home.spec.ts
e2e/book-consultation.spec.ts
e2e/program-checkout.spec.ts
e2e/sign-in.spec.ts
```

### Example

```ts
import { expect, test } from '@playwright/test';

test.describe('Book a consultation', () => {
  test('a visitor can choose a 75-minute consultation and reach checkout', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /book a consultation/i }).click();

    await page.getByRole('radio', { name: /75 minutes/i }).check();
    await page.getByRole('button', { name: /continue/i }).click();

    await expect(page).toHaveURL(/\/book\/schedule/);
    await expect(page.getByRole('heading', { name: /choose a time/i })).toBeVisible();
  });
});
```

### Tips

- Use the same role-based locators as RTL (`getByRole`, `getByLabel`, `getByText`).
- **Never use fixed waits** (`page.waitForTimeout(3000)`). Playwright's `expect` and actions already wait automatically.
- Flows that need the backend (payments, sign-in) need `ryh-api` running locally. Until we add API mocking, keep e2e tests to flows that work without it, or mark them `test.skip` with a reason.
- When a test fails in CI, download the **`playwright-report`** artifact from the Actions run. It has screenshots and a step-by-step trace.

## 5.7 Docker

### What it is, in plain English

Docker packages an app with **everything it needs** (the exact Node version, the built code, the settings) into an **image**. Running an image creates a **container**: a small, isolated machine running just that app. It behaves the same on your laptop, in CI and in production.

| Word               | Meaning                                                                       |
| ------------------ | ----------------------------------------------------------------------------- |
| **Image**          | A packaged, read-only snapshot of the app (like a class)                      |
| **Container**      | A running instance of an image (like an object)                               |
| **Dockerfile**     | The recipe for building the image                                             |
| **docker compose** | Runs one or more containers from a YAML file, so you don't type long commands |

### Do you need it every day?

**No.** For building screens, `pnpm dev` is faster and has hot reload. You need Docker to:

1. **Run the backend** (`ryh-api` runs its databases and Kong in Docker)
2. **Check the production build** of this app before a release, or when CI's Docker job fails

### How our image is built (`Dockerfile`)

It's a **multi-stage build**: several steps, and only the last one ends up in the final image.

| Stage     | What happens                                                                                                                                                                                                          |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `base`    | Starts from Node 22 Alpine (a tiny Linux) and turns on pnpm                                                                                                                                                           |
| `deps`    | Copies only `package.json` and `pnpm-lock.yaml`, then installs dependencies. Docker caches this step, so rebuilds are fast unless dependencies change. Husky is turned off here.                                      |
| `builder` | Copies the code and runs `pnpm build`. `NEXT_PUBLIC_*` values are passed in as **build arguments**, because Next.js bakes them in at build time.                                                                      |
| `runner`  | The final image: only the standalone server, the static files and `public/`. It runs as a **non-root user** (`nextjs`) for security, on port 3100, with a **health check** that calls `/api/health` every 30 seconds. |

The result is a small, secure image with no source code, dev tools or `node_modules` bloat.

`.dockerignore` keeps `node_modules`, `.next`, `.env*` files, tests and git data **out** of the build. This makes the build faster, and secrets never get into the image.

### Commands

Docker Desktop must be **running**. Stop `pnpm dev` first, because both use port 3100.

```powershell
docker compose up --build          # build the image and run it (Ctrl + C stops it)
docker compose up --build -d       # same, in the background
docker compose ps                  # is it running? is it healthy?
docker compose logs -f             # follow the logs (Ctrl + C to stop following)
curl.exe http://localhost:3100/api/health   # should print {"status":"ok"}
docker compose down                # stop and remove the container
```

- `--build` rebuilds from your current code. Without it, you get the last image you built.
- The first build takes a few minutes. Later builds reuse cached layers.
- To point the image at a different API, set the variable before building:

```powershell
$env:NEXT_PUBLIC_API_URL = "https://staging-api.example.com/v1"
docker compose up --build
```

### Housekeeping

```powershell
docker ps                 # every running container on your machine
docker images             # every image
docker system prune       # remove stopped containers and unused images (frees disk space)
```

**Don't edit `Dockerfile` or `docker-compose.yml`** without talking to the team lead. Deployments depend on them.

## 5.8 GitHub Actions CI

**What:** every pull request, and every push to `main`, runs the full check suite on a clean machine in GitHub. **A PR can't be merged until it's green.**

```mermaid
flowchart LR
    subgraph quality["Job 1: quality"]
        direction TB
        a["Install<br/>(frozen lockfile)"] --> b["format:check"] --> c["lint"] --> d["typecheck"] --> e["test:coverage<br/>(≥80%)"] --> f["build"] --> g["e2e<br/>(Playwright)"]
    end
    subgraph docker["Job 2: docker"]
        h["Build the<br/>Docker image"]
    end
    quality --> docker
```

| Step             | Fails when…                                                   | Reproduce locally with                      |
| ---------------- | ------------------------------------------------------------- | ------------------------------------------- |
| Install          | You changed `package.json` but didn't commit `pnpm-lock.yaml` | `pnpm install --frozen-lockfile`            |
| Format check     | A file isn't formatted                                        | `pnpm format:check`, fix with `pnpm format` |
| Lint             | ESLint errors                                                 | `pnpm lint`                                 |
| Typecheck        | Type errors                                                   | `pnpm typecheck`                            |
| Tests + coverage | A test fails, or coverage is under 80%                        | `pnpm test:coverage`                        |
| Build            | The production build breaks                                   | `pnpm build`                                |
| E2E              | A Playwright test fails                                       | `pnpm test:e2e`                             |
| Docker           | The image doesn't build                                       | `docker compose build`                      |

Other details:

- A newer push to the same branch **cancels** the older run, so it doesn't waste time.
- If e2e fails, the **`playwright-report`** is uploaded. Open the failed run → **Summary** → **Artifacts** to download it.

**When CI is red:** open the PR → click **Details** next to the red ✗ → expand the failed step → read the error → run the same command locally → fix → push.

## 5.9 Dependabot

`.github/dependabot.yml` makes GitHub open PRs **every week** to update:

- npm packages (minor and patch updates are grouped into one PR)
- GitHub Actions
- the Docker base image

These PRs go through the same CI. **The team lead reviews and merges them.** You don't need to act on them unless you're asked to.

## 5.10 Deployment (CD)

`main` deploys itself through GitHub Actions. **Nobody deploys by hand.**

```mermaid
flowchart LR
    m["PR merged to main"] --> ci["CI workflow<br/>(ci.yml)"]
    ci -- "success" --> cd["CD workflow<br/>(cd.yml)"]
    ci -- "failure" --> x["No deploy"]
    cd --> api["Render API: deploy this commit"]
    api --> wait["Wait until live"]
    wait --> smoke["Smoke test /api/health"]
```

| Piece                      | What it does                                                                                                                                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/ci.yml` | Checks every PR and every push to `main`                                                                                                                                                    |
| `.github/workflows/cd.yml` | Runs after CI succeeds on `main`. Asks Render to deploy that exact commit, waits for it to go live, then calls `/api/health`. Can also be run by hand from **Actions → CD → Run workflow**. |
| `render.yaml`              | Defines the Render web service as code: Docker runtime, free plan, health check, port 3100, env vars. Render's own auto-deploy is off, so only CD deploys.                                  |

Secrets and variables (set by the team lead in **GitHub → Settings → Secrets and variables → Actions**):

| Name                | Type     | Purpose                                  |
| ------------------- | -------- | ---------------------------------------- |
| `RENDER_API_KEY`    | Secret   | Lets CD call the Render API              |
| `RENDER_SERVICE_ID` | Secret   | Which Render service to deploy (`srv-…`) |
| `APP_URL`           | Variable | The live URL, used by the smoke test     |

What this means for you:

- **Everything merged into `main` goes live within minutes,** but only if CI is green. Only merge work that's ready to be seen.
- Branches and PRs never deploy.
- Deploy progress shows in **GitHub → Actions → CD**. A red CD run means the new version did **not** go live; the previous one is still running.
- `NEXT_PUBLIC_*` values are baked in at build time. When one changes in Render, the team lead redeploys with **Clear build cache & deploy**.
- Dev runs on Render's free plan and sleeps after a period of inactivity, so the first load after a quiet spell is slow. That's expected.

---

# Part 6: Writing code here

## 6.1 Project structure and where things go

| Folder                 | Put here                                                                                      | Don't put here                                           |
| ---------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `src/app/`             | Routes: `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, route handlers | Big components or business logic. Keep route files thin. |
| `src/components/ui/`   | **Generic**, reusable UI: Button, Input, Select, Modal, Card, Badge, Spinner                  | Anything that knows about bookings, orders, etc.         |
| `src/features/<area>/` | Everything for **one product area**: its components, hooks, API calls, schemas, types         | Code shared by several areas                             |
| `src/hooks/`           | Hooks used by several features (`useMediaQuery`, `useDebounce`)                               | Feature-specific hooks                                   |
| `src/lib/`             | App-wide helpers: the API client, `cn`, formatters, constants                                 | React components                                         |
| `src/types/`           | Types shared across features                                                                  | Types used by one feature only                           |
| `e2e/`                 | Playwright specs                                                                              | Unit tests                                               |
| `public/`              | Static files: images, icons, fonts, robots.txt                                                | Anything imported by code (put that in `src/`)           |

### Suggested feature areas

`landing`, `auth`, `assessment`, `consultation`, `booking`, `checkout`, `orders`, `learning`, `portal`, `messaging`, `notifications`, `reviews`.

### Inside a feature

```
src/features/booking/
├── components/
│   ├── SlotPicker.tsx
│   ├── SlotPicker.test.tsx
│   └── BookingSummary.tsx
├── hooks/
│   ├── useAvailableSlots.ts
│   └── useHoldSlot.ts
├── api.ts          All booking API calls (using api())
├── schemas.ts      Zod schemas for booking forms and responses
├── types.ts        Booking types (often z.infer from schemas)
└── index.ts        What the rest of the app may import
```

Route files import from the feature:

```tsx
// src/app/book/page.tsx
import { BookingFlow } from '@/features/booking';

export const metadata = { title: 'Book a consultation' };

export default function BookPage() {
  return <BookingFlow />;
}
```

**Rule of thumb:** if a second feature needs something, move it up to `components/ui`, `hooks` or `lib`.

## 6.2 Routing with the App Router

**A folder in `src/app` is a URL segment. `page.tsx` makes it a page.**

| File                                  | URL                                                                      |
| ------------------------------------- | ------------------------------------------------------------------------ |
| `src/app/page.tsx`                    | `/`                                                                      |
| `src/app/book/page.tsx`               | `/book`                                                                  |
| `src/app/book/schedule/page.tsx`      | `/book/schedule`                                                         |
| `src/app/programs/[slug]/page.tsx`    | `/programs/12-week-reset` (`params.slug`)                                |
| `src/app/(marketing)/about/page.tsx`  | `/about`. A folder in `( )` **groups** routes without adding to the URL. |
| `src/app/(portal)/dashboard/page.tsx` | `/dashboard`                                                             |

Special files in any route folder:

| File            | Purpose                                                                                         |
| --------------- | ----------------------------------------------------------------------------------------------- |
| `layout.tsx`    | Wraps every page below it (headers, sidebars). It stays mounted when you navigate between them. |
| `loading.tsx`   | Shown while the page loads                                                                      |
| `error.tsx`     | Shown if the page throws. It must be a client component.                                        |
| `not-found.tsx` | The 404 page                                                                                    |

**Suggested top-level layout:**

- `(marketing)`: public pages with the marketing header and footer
- `(auth)`: sign-in and registration pages with a minimal layout
- `(portal)`: signed-in pages with the portal navigation

**Linking and navigating:**

```tsx
import Link from 'next/link';
<Link href="/book">Book a consultation</Link>;

('use client');
import { useRouter } from 'next/navigation';
const router = useRouter();
router.push('/book/schedule');
```

**Images:** use `next/image` (not `<img>`). It resizes and lazy-loads images automatically:

```tsx
import Image from 'next/image';
<Image
  src="/images/hero.jpg"
  alt="Coach talking with a client"
  width={1200}
  height={800}
  priority
/>;
```

**Page titles:** export `metadata` from each `page.tsx`. The layout adds " | Reclaim Your Health" automatically.

## 6.3 Server vs client components

In the App Router, **components are server components by default**. They render on the server, send HTML, and add no JavaScript to the browser. That's fast and good for SEO, which matters for the landing pages.

Add `'use client';` at the **very top** of a file **only** when the component needs:

- state or effects (`useState`, `useEffect`, `useReducer`)
- event handlers (`onClick`, `onChange`, `onSubmit`)
- browser APIs (`window`, `localStorage`, the camera)
- TanStack Query hooks, or any other hook that uses the above

**Pattern:** keep pages and layouts as server components, and make **small interactive pieces** client components.

```tsx
// src/app/(marketing)/page.tsx: server component (no directive)
import { ConsultationCta } from '@/features/landing/components/ConsultationCta';

export default function Home() {
  return (
    <main>
      <h1>Reclaim your health</h1> {/* static: rendered on the server */}
      <ConsultationCta /> {/* interactive: a client component */}
    </main>
  );
}
```

```tsx
// src/features/landing/components/ConsultationCta.tsx
'use client';

import { useState } from 'react';
// ...
```

## 6.4 Styling with Tailwind v4

- Tailwind v4 is configured **in CSS**, not in a `tailwind.config.js`. Everything lives in `src/app/globals.css`, starting with `@import 'tailwindcss';`.
- **Design tokens from Figma go in `@theme`** in `globals.css`. Tailwind then creates the utility classes automatically:

```css
@import 'tailwindcss';

@theme {
  --color-brand-50: #f0f7f4;
  --color-brand-500: #2f7d5b;
  --color-brand-700: #1f5a40;
  --font-sans: var(--font-inter), ui-sans-serif, system-ui;
  --radius-card: 1rem;
}
```

Then use `bg-brand-500`, `text-brand-700`, `rounded-card` and so on. **Never hard-code hex colours** in components; add a token instead.

- **Combine classes with `cn()`**, especially conditional ones and components that accept a `className`:

```tsx
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost';
}

export function Button({ variant = 'primary', className, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'rounded-lg px-4 py-2 font-medium transition disabled:opacity-50',
        variant === 'primary' && 'bg-brand-500 hover:bg-brand-700 text-white',
        variant === 'ghost' && 'text-brand-700 hover:bg-brand-50 bg-transparent',
        className, // lets callers override, and tailwind-merge resolves conflicts
      )}
      {...props}
    />
  );
}
```

- **Mobile first:** unprefixed classes apply to every screen size, and prefixes apply **from that size up**: `text-base md:text-lg lg:text-xl`.
- Don't worry about class order. Prettier sorts it.

## 6.5 Environment variables

Your local values live in **`.env.local`**. Git ignores it, so never commit it.

| File           | Committed? | Used by                                 |
| -------------- | ---------- | --------------------------------------- |
| `.env.example` | ✅         | A template. Copy it to `.env.local`.    |
| `.env.local`   | ❌         | Your machine (`pnpm dev`, `pnpm build`) |
| `.env.test`    | ✅         | Jest                                    |

| Variable              | Local value                | Meaning            |
| --------------------- | -------------------------- | ------------------ |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3100`    | This app's own URL |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000/v1` | The Kong gateway   |

**Rules:**

1. `NEXT_PUBLIC_*` values are **public**: they end up in the browser's JavaScript. **Never put secrets in them.** This app should have no secrets at all; secrets belong to the backend.
2. They're **baked in when the app is built**. After changing `.env.local`, restart `pnpm dev`. For Docker, they're build arguments.
3. **Always import from `@/env`**, not `process.env`:

```ts
import { env } from '@/env';
const url = `${env.NEXT_PUBLIC_APP_URL}/book`;
```

### Adding a variable

1. Add it to the schema **and** to the object in `src/env.ts`. The object must spell out the full name (`process.env.NEXT_PUBLIC_X`), because Next.js only inlines names it can see.
2. Add it to `.env.example`, `.env.test` and your `.env.local`.
3. Tell the team lead so it's added to CI (`ci.yml`), the Docker build arguments and the deployments.

## 6.6 Calling the backend API

**Always go through `api()` from `@/lib/api-client`. Never call `fetch` directly.** It handles five things for you:

| It does                                                         | Why                                                                      |
| --------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Prefixes the gateway URL                                        | You only write `/orders`, not the full URL                               |
| `credentials: 'include'`                                        | Sends the auth cookies with each request                                 |
| Adds an `x-request-id` header (a new UUID)                      | The backend logs it, so any request can be traced across all 19 services |
| Adds an `Idempotency-Key` header when you pass `idempotencyKey` | Protects against double submissions (see below)                          |
| JSON in and out; turns errors into `ApiError`                   | Consistent error handling everywhere                                     |

### Usage

```ts
import { api, ApiError } from '@/lib/api-client';

// GET
const types = await api<ConsultationType[]>('/catalogue/consultation-types');

// POST that creates something: pass an idempotency key
const hold = await api<SlotHold>('/scheduling/holds', {
  method: 'POST',
  body: { slotId },
  idempotencyKey,
});

// PATCH / DELETE
await api(`/profile/me`, { method: 'PATCH', body: { firstName } });
await api(`/scheduling/holds/${hold.id}`, { method: 'DELETE' }); // 204 → undefined

// Extra headers if ever needed
await api('/something', { headers: { 'Accept-Language': 'en' } });
```

> The paths above are examples. **Check the real ones** in the service READMEs in `ryh-api` before you use them.

**Keep API calls in each feature's `api.ts`**, typed, so components never build URLs themselves:

```ts
// src/features/booking/api.ts
import { api } from '@/lib/api-client';
import type { Slot, SlotHold } from './types';

export const bookingApi = {
  availableSlots: (typeId: string, date: string) =>
    api<Slot[]>(`/scheduling/slots?consultationTypeId=${typeId}&date=${date}`),
  holdSlot: (slotId: string, idempotencyKey: string) =>
    api<SlotHold>('/scheduling/holds', { method: 'POST', body: { slotId }, idempotencyKey }),
};
```

### Idempotency keys: what they are and how to use them

**The problem:** a user double-clicks **Pay**, or the network drops after the request reached the server and the app retries. Without protection, the patient is charged twice or two slots are booked.

**The solution:** the client sends a unique `Idempotency-Key` with the request. If the backend receives the **same key again**, it doesn't repeat the action. It returns the **first result** again.

**The rules:**

1. Send one on **every POST that creates something**: orders, payments, slot holds, bookings, reviews.
2. Generate the key **once per user intent**, for example when the checkout step mounts, and **reuse it for retries** of that same action. A new key on every click defeats the purpose.
3. Generate a new key when the user starts a genuinely **new** action (for example, they change the cart and submit again).

```tsx
'use client';
import { useState } from 'react';

const [idempotencyKey] = useState(() => crypto.randomUUID()); // one per mount of this step
```

**What the backend may answer:**

| Status    | Meaning                                           | What the UI should do                                        |
| --------- | ------------------------------------------------- | ------------------------------------------------------------ |
| `200/201` | Done (or the original result, replayed)           | Continue                                                     |
| `409`     | The same request is still being processed         | Show "processing…", then retry shortly with the **same** key |
| `422`     | This key was already used with **different** data | It's a bug: generate a new key for the new data              |

### Errors

The backend returns errors as **problem details** (RFC 9457):

```json
{
  "type": "https://…/slot-unavailable",
  "title": "Slot no longer available",
  "status": 409,
  "detail": "Another client booked this slot."
}
```

`api()` throws an `ApiError` with:

- `err.status` (the HTTP code)
- `err.message` (the `title`)
- `err.problem` (the whole object, including any extra fields such as validation errors)

```ts
try {
  await bookingApi.holdSlot(slotId, key);
} catch (err) {
  if (err instanceof ApiError) {
    if (err.status === 409) return showToast('That time was just taken. Please pick another.');
    if (err.status === 401) return router.push('/sign-in');
  }
  showToast('Something went wrong. Please try again.');
}
```

**Never show raw error objects, stack traces or server messages you haven't checked to users.** Show friendly text.

### CORS

If the browser console shows a **CORS error**, the gateway isn't allowing `http://localhost:3100`. That's fixed in Kong's config in `ryh-api`, not here. Tell the team lead. **Don't** work around it with proxies or browser extensions.

## 6.7 Fetching data with TanStack Query

Use TanStack Query in **client components** for anything that loads or changes server data. It gives you caching, loading and error states, retries and refetching for free. The provider is already set up in `src/app/providers.tsx`.

### Reading data: `useQuery`

```ts
// src/features/booking/hooks/useAvailableSlots.ts
'use client';
import { useQuery } from '@tanstack/react-query';
import { bookingApi } from '../api';

export function useAvailableSlots(typeId: string, date: string) {
  return useQuery({
    queryKey: ['slots', typeId, date], // a unique key, including every input
    queryFn: () => bookingApi.availableSlots(typeId, date),
    enabled: Boolean(typeId && date), // don't run until the inputs exist
  });
}
```

```tsx
const { data: slots, isPending, isError, refetch } = useAvailableSlots(typeId, date);

if (isPending) return <Spinner />;
if (isError) return <ErrorState onRetry={refetch} />;
if (slots.length === 0) return <EmptyState message="No times left on this day." />;
return <SlotList slots={slots} />;
```

**Every data screen must handle four states: loading, error, empty and success.**

### Changing data: `useMutation`

```ts
'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingApi } from '../api';

export function useHoldSlot() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ slotId, key }: { slotId: string; key: string }) =>
      bookingApi.holdSlot(slotId, key),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['slots'] }); // refresh the slot lists
    },
  });
}
```

```tsx
const holdSlot = useHoldSlot();

<button
  onClick={() => holdSlot.mutate({ slotId, key: idempotencyKey })}
  disabled={holdSlot.isPending} // also stops double clicks
>
  {holdSlot.isPending ? 'Holding…' : 'Continue'}
</button>;
```

### Query keys

Start with the feature or resource name, then add every input: `['slots', typeId, date]`, `['orders']`, `['order', orderId]`. After a mutation, invalidate the keys whose data changed.

## 6.8 Forms and validation with Zod

Define the shape **once** as a Zod schema, and get both validation and the TypeScript type from it:

```ts
// src/features/auth/schemas.ts
import { z } from 'zod';

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(1, 'Enter your first name'),
    email: z.email('Enter a valid email'),
    password: z.string().min(12, 'Use at least 12 characters'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
```

```ts
const result = registerSchema.safeParse(formValues);
if (!result.success) {
  const errors = z.flattenError(result.error).fieldErrors; // { email: ['Enter a valid email'] }
}
```

Schemas are easy to unit test, so test them. A form library (such as React Hook Form with its Zod resolver) can be added when the first big form is built. Agree it with the team lead.

## 6.9 Coding conventions

**Naming**

| Thing                | Convention                                    | Example                            |
| -------------------- | --------------------------------------------- | ---------------------------------- |
| Components           | `PascalCase.tsx`, one main component per file | `SlotPicker.tsx`                   |
| Hooks                | `useCamelCase.ts`                             | `useAvailableSlots.ts`             |
| Other files          | `kebab-case.ts`                               | `api-client.ts`, `format-price.ts` |
| Tests                | Same name + `.test.ts(x)`                     | `SlotPicker.test.tsx`              |
| E2E                  | `kebab-case.spec.ts`                          | `book-consultation.spec.ts`        |
| Types and interfaces | `PascalCase`                                  | `ConsultationType`                 |
| Constants            | `UPPER_SNAKE_CASE`                            | `SLOT_HOLD_MINUTES`                |
| Booleans             | `is…`, `has…`, `can…`                         | `isLoading`, `hasPaid`             |
| Event handler props  | `on…`; the handlers themselves `handle…`      | `onSelect`, `handleSelect`         |

**General**

- Use **named exports** (`export function Button`), except where Next.js requires a default export (`page.tsx`, `layout.tsx`…).
- Import with `@/…`. Imports are grouped and sorted by the linter and formatter.
- Keep components **small**. Split anything over about 200 lines.
- **No magic numbers or strings.** Name them: `const SLOT_HOLD_MINUTES = 10`.
- Comments explain **why**, not what.
- Remove commented-out code and `console.log` before committing.
- **Match Figma** on desktop and mobile. If a state isn't designed (empty, error, loading), ask the designer; don't invent it.

**Dates, money and time zones**

- Patients and consultants may be in different time zones. **Always show slot times in the patient's local time zone, and say which zone it is.**
- Format money with `Intl.NumberFormat` and the right currency (NGN or USD). Never build currency strings by hand.

## 6.10 Security and privacy rules

This is a **health product**. These rules aren't optional.

- 🚫 **No real patient data**, ever, in code, test fixtures, mocks, seeds, screenshots, PR descriptions or logs. Use obviously fake data ("Jane Test", "test@example.com").
- 🚫 **Don't log** health information, personal details or tokens. Not even `console.log` while debugging: it's easy to forget to remove.
- 🚫 **Don't store** tokens or health data in `localStorage` or `sessionStorage`. Auth is handled with cookies and the backend.
- 🚫 **No secrets** in this repo or in `NEXT_PUBLIC_*` variables.
- 🚫 **No `dangerouslySetInnerHTML`.** If rich text is ever needed, it must be sanitised. Ask first.
- 🚫 **Don't add third-party scripts** (analytics, chat widgets, pixels) without approval. They can see everything on the page.
- ✅ Validate user input on the client for a good experience. The backend validates again, and its answer is the one that counts.
- ✅ Use `next/link` and `next/image`; don't build URLs from user input.
- ✅ Treat anything shown on health screens (assessments, reports, weight) as sensitive. Don't cache it in places other users of a shared computer could see.

## 6.11 Accessibility rules

Many users of a health product are older or use assistive technology. Lint (jsx-a11y) catches some issues, but not all.

- Use the right element: `<button>` for actions and `<Link>`/`<a>` for navigation. Never a clickable `<div>`.
- Every form field has a visible `<label>` (or `aria-label`). Error messages are linked to their field.
- Every meaningful image has descriptive `alt` text. Decorative images get `alt=""`.
- Everything works **with the keyboard alone** (Tab, Enter, Space, Esc), and focus is always visible.
- Colour contrast meets WCAG AA. Never use colour alone to show meaning (add an icon or text).
- Use one `<h1>` per page and headings in order (`h1 → h2 → h3`).
- Modals trap focus and close with Esc.

---

# Part 7: Reference

## 7.1 All scripts

| Command              | What it runs                   | Use it                                                 |
| -------------------- | ------------------------------ | ------------------------------------------------------ |
| `pnpm dev`           | `next dev -p 3100`             | Daily development, with hot reload                     |
| `pnpm build`         | `next build`                   | Check the production build                             |
| `pnpm start`         | `next start -p 3100`           | Run the production build (after `build`)               |
| `pnpm lint`          | `eslint .`                     | Check for code problems                                |
| `pnpm lint:fix`      | `eslint . --fix`               | Auto-fix code problems                                 |
| `pnpm format`        | `prettier --write .`           | Format everything                                      |
| `pnpm format:check`  | `prettier --check .`           | Check formatting (CI)                                  |
| `pnpm typecheck`     | `next typegen && tsc --noEmit` | Check types                                            |
| `pnpm test`          | `jest`                         | Unit and component tests                               |
| `pnpm test:watch`    | `jest --watch`                 | Tests on save                                          |
| `pnpm test:coverage` | `jest --coverage`              | Tests + coverage (≥80%)                                |
| `pnpm test:e2e`      | `playwright test`              | End-to-end tests                                       |
| `pnpm prepare`       | `husky`                        | Installs the git hooks (runs automatically on install) |

## 7.2 Troubleshooting

| Problem                                                               | Fix                                                                                                                                                    |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `'pnpm' is not recognized`                                            | `npm install -g pnpm@10`, then **close and reopen** the terminal                                                                                       |
| `running scripts is disabled on this system`                          | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` (once)                                                                                           |
| `Unsupported engine` / `ERR_PNPM_UNSUPPORTED_ENGINE`                  | Wrong Node version. Run `node -v`; you need 22.x.                                                                                                      |
| `Invalid environment variables` on start                              | You have no `.env.local`. Run `Copy-Item .env.example .env.local`, then restart.                                                                       |
| `Port 3100 is already in use`                                         | Stop the other `pnpm dev` or `docker compose down`. To find what's using it: `netstat -ano \| findstr :3100`, then `taskkill /PID <pid> /F`.           |
| Strange errors after `git pull`                                       | Run `pnpm install`. If that doesn't fix it: `Remove-Item -Recurse -Force node_modules, .next`, then `pnpm install`.                                    |
| "Ignored build scripts" warning                                       | `pnpm approve-builds`, approve them, then `pnpm install`                                                                                               |
| A `package-lock.json` appeared                                        | Someone ran npm. Delete the file and run `pnpm install`.                                                                                               |
| Commit rejected: `type may not be empty` / `subject may not be empty` | Fix the message format (section 4.3)                                                                                                                   |
| Commit rejected with ESLint errors                                    | `pnpm lint:fix`, fix the rest by hand, `git add`, commit again                                                                                         |
| Push blocked                                                          | `pnpm typecheck` / `pnpm test` show what's failing                                                                                                     |
| Format on save doesn't work                                           | Install the Prettier extension and set it as the default formatter (section 5.2)                                                                       |
| Every line shows as changed in git                                    | Line endings. `git config --global core.autocrlf false`, then `git checkout .` (this discards unsaved edits, so commit or stash first)                 |
| CORS error in the browser                                             | The backend's Kong config must allow `http://localhost:3100`. Tell the team lead.                                                                      |
| `Failed to fetch` on API calls                                        | The backend isn't running. See section 3.3.                                                                                                            |
| `hostname "…" is not configured under images`                         | Add the host to `images.remotePatterns` in `next.config.ts`                                                                                            |
| Playwright: `Executable doesn't exist`                                | `pnpm exec playwright install chromium`                                                                                                                |
| Playwright times out starting the server                              | Something else is on 3100, or `.env.local` is missing                                                                                                  |
| Coverage below 80%                                                    | Add tests for your new code. Open `coverage/lcov-report/index.html` to see which lines aren't covered.                                                 |
| `Cannot connect to the Docker daemon`                                 | Open Docker Desktop and wait for "Engine running"                                                                                                      |
| Docker build out of memory or very slow                               | Docker Desktop → Settings → Resources: give it more memory. Run `docker system prune`.                                                                 |
| Hydration error in the browser console                                | Server and client rendered different HTML. Common causes: using `Date.now()`, `Math.random()` or `window` while rendering. Move them into `useEffect`. |
| Effects run twice in development                                      | Expected: React Strict Mode. It doesn't happen in production.                                                                                          |

**Still stuck after 30 minutes?** Ask. Include:

1. what you were trying to do
2. the exact command
3. the **full** error output
4. what you've already tried

## 7.3 Cheat sheets

### pnpm

```powershell
pnpm install                 # install everything
pnpm add <pkg>               # add a dependency
pnpm add -D <pkg>            # add a dev dependency
pnpm remove <pkg>            # remove one
pnpm <script>                # run a package.json script
pnpm exec <bin>              # run a tool installed in the project
pnpm dlx <pkg>               # run a tool once without installing it
pnpm outdated                # list outdated packages
pnpm why <pkg>               # why is this installed?
```

### Git

```powershell
git status                              # what changed
git branch --show-current               # which branch am I on
git checkout main; git pull             # update main
git checkout -b feat/my-task            # create a branch and switch to it
git add -A                              # stage everything
git add src/features/booking            # stage one folder
git commit -m "feat(scope): message"    # commit
git push -u origin feat/my-task         # first push of a branch
git push                                # later pushes
git log --oneline -10                   # recent commits
git diff                                # unstaged changes
git restore <file>                      # discard changes to a file
git stash / git stash pop               # set changes aside / bring them back
git merge main                          # bring main into your branch
git branch -d feat/my-task              # delete a merged local branch
```

### Testing

```powershell
pnpm test                               # unit tests
pnpm test:watch                         # unit tests on save
pnpm test -- SlotPicker                 # one file
pnpm test:coverage                      # with coverage
pnpm test:e2e                           # e2e tests
pnpm exec playwright test --ui          # e2e visual runner
pnpm exec playwright codegen localhost:3100   # record a test
pnpm exec playwright show-report        # last e2e report
```

### Docker

```powershell
docker compose up --build               # build and run (Ctrl + C to stop)
docker compose up --build -d            # in the background
docker compose ps                       # status and health
docker compose logs -f                  # logs
docker compose down                     # stop
docker system prune                     # free disk space
```

### Before every push

```powershell
pnpm lint; pnpm typecheck; pnpm test
```

## 7.4 Glossary

| Term                           | Meaning                                                                                  |
| ------------------------------ | ---------------------------------------------------------------------------------------- |
| **App Router**                 | Next.js's routing system based on the `src/app` folder                                   |
| **Server component**           | A component rendered on the server that sends no JavaScript to the browser (the default) |
| **Client component**           | A component with `'use client'`; it runs in the browser and can use state and events     |
| **API gateway / Kong**         | The single entry point to the backend; it routes `/v1/...` requests to the right service |
| **Microservice**               | A small backend app that owns one area (bookings, payments…). We have 19.                |
| **REST**                       | The API style: resources at URLs plus HTTP methods (GET, POST, PATCH, DELETE)            |
| **Idempotency key**            | A unique ID sent with a request so that repeating it doesn't repeat the action           |
| **Problem details (RFC 9457)** | The standard JSON shape for API errors                                                   |
| **Request ID**                 | A unique ID per request (`x-request-id`) used to trace it through the backend logs       |
| **CORS**                       | The browser rule controlling which websites may call an API                              |
| **Lockfile**                   | `pnpm-lock.yaml`: the exact versions of every installed package                          |
| **Lint**                       | Static analysis that finds bugs and bad patterns                                         |
| **Coverage**                   | The percentage of code run by tests                                                      |
| **E2E**                        | End-to-end: testing a full flow in a real browser                                        |
| **Hook (git)**                 | A script that runs on a git event (commit, push)                                         |
| **Conventional Commits**       | The `type(scope): summary` commit message format                                         |
| **CI**                         | Continuous Integration: automated checks on every PR                                     |
| **Image / container**          | A packaged app / a running instance of it (Docker)                                       |
| **Multi-stage build**          | A Dockerfile with several steps, where only the final stage is shipped                   |
| **Standalone output**          | A Next.js build mode that produces a minimal self-contained server                       |
| **Design tokens**              | Named design values (colours, fonts, spacing) shared between Figma and code              |
| **Hydration**                  | React attaching interactivity to server-rendered HTML in the browser                     |
| **Slot hold**                  | Temporarily reserving a consultation time while the patient pays                         |

## 7.5 Who to ask

| About                                                                 | Ask / look at                                   |
| --------------------------------------------------------------------- | ----------------------------------------------- |
| Priorities, what to build next, approving packages, this repo's setup | **Team lead**                                   |
| Endpoints, request and response shapes, CORS, backend errors          | `ryh-api` docs first, then the **backend team** |
| Designs, missing states, copy                                         | The **Figma file** first, then the **designer** |
| A flow's steps and rules (booking, checkout, consent…)                | `ryh-api/docs/flows/`, then the team lead       |

---

_Keep this README up to date. If you add a tool, a script, a convention or a folder, update the matching section in the same PR._
