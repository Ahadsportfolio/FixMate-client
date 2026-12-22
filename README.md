# FixMate Client

**Project Name:** FixMate — Verified Device & Appliance Repair Booking Platform (Frontend)  
**Purpose:** Next.js (App Router, TypeScript) web application where customers discover approved repair services, submit repair requests, track job status, and pay via Stripe after completion, while technicians manage listings/requests and admins moderate the platform.  
**Live URL:** https://fixmate-client-mu-dusky.vercel.app/

## Submission Details
- **Admin Email:** `admin@fixmate-demo.com`
- **Admin Password:** `Admin@123`
- **Technician Email:** `rahim.tech@fixmate-demo.com`
- **Technician Password:** `Tech@1234`
- **Customer Email:** `customer@fixmate-demo.com`
- **Customer Password:** `Customer@123`
- **Live Site Link:** https://fixmate-client-mu-dusky.vercel.app/
- **GitHub Repository (Server):** https://github.com/Ahadsportfolio/FitMate-server
- **GitHub Repository (Client):** https://github.com/Ahadsportfolio/FixMate-client

These demo logins were verified against the `fixmate` database. The live site
responds, but hosted sign-in still depends on the Vercel projects using the
matching database environment configuration.

## Key Features
- **Public Marketplace:** Hero with service search, 6 latest featured services, How It Works, 7 appliance/device categories, About page, and URL-driven `/services` search/filter/sort/pagination.
- **Role-Based Authentication & Route Protection:** BetterAuth (MongoDB adapter) with Customer/Technician sign-up role enforcement, Next.js `proxy.ts`, server-side `RoleGuard` dashboard layouts, and short-lived HS256 JWT bridge (`/api/express-token`).
- **Customer Dashboard:** Overview stats & Recharts analytics, My Bookings (cancel confirmation modal, post-completion Stripe Pay Now), Payment History, and `/payment/success` + `/payment/cancel`.
- **Technician Dashboard:** Overview stats & earnings chart, Add Service (ImgBB upload), My Services CRUD (edit modal resetting to pending, delete confirmation modal, availability toggle), and Repair Requests pipeline actions.
- **Admin Dashboard:** Platform overview with charts, User management (role updates, self-lock), Service moderation (pending-first Approve/Reject), Bookings filter view, and Transactions ledger with total revenue.
- **Profile Management:** `/dashboard/profile` updates profile fields + ImgBB avatar and refreshes the BetterAuth session live without logging out.

## NPM Packages Used
- `next`, `react`, `react-dom`, `typescript`
- `better-auth`, `mongodb`, `jose`
- `tailwindcss`, `shadcn`, `class-variance-authority`, `clsx`, `tailwind-merge`, `tw-animate-css`
- `lucide-react`, `react-icons`, `sonner`, `recharts`
- `react-hook-form`, `@hookform/resolvers`, `zod`

## Environment Variables
Copy `.env.example` to `.env.local` and configure:
`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_URL`, `BETTER_AUTH_URL`, `TRUSTED_ORIGINS`, `BETTER_AUTH_SECRET`, `MONGODB_URI`, `DB_NAME`, `JWT_SECRET`, `IMGBB_API_KEY`, and optional `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`.

## Google OAuth Setup

Create a Google OAuth client of type **Web application** and register these
authorized JavaScript origins:

- `http://localhost:3000`
- `https://fixmate-client-mu-dusky.vercel.app`

Register these exact authorized redirect URIs:

- `http://localhost:3000/api/auth/callback/google`
- `https://fixmate-client-mu-dusky.vercel.app/api/auth/callback/google`

Better Auth serves the Google callback at
`<BETTER_AUTH_URL>/api/auth/callback/google`. Keep `BETTER_AUTH_URL` set to the
origin currently serving the Next.js app (`http://localhost:3000` locally and
the production client origin in Vercel). Set `NEXT_PUBLIC_APP_URL` and
`TRUSTED_ORIGINS` to the corresponding client origin(s); do not use the Express
API URL for the OAuth base URL. Put `GOOGLE_CLIENT_ID` and
`GOOGLE_CLIENT_SECRET` in server-side environment configuration only, not in
`NEXT_PUBLIC_*` variables. Google account linking requires the existing local
account's email to be verified; public Google registrations are always Customers.

Vercel Preview deployments trust only their exact `VERCEL_URL` host and use it
as Better Auth's base URL. Google Cloud must also authorize that deployment's
exact callback URI (`https://<VERCEL_URL>/api/auth/callback/google`); Google
does not support wildcard redirect URIs. Preview URLs can change per deployment,
so use the stable production URL for Google sign-in unless the current preview
callback has been explicitly registered.
