# Tappify

A trust-first marketplace for renting tools, reselling second-hand goods and
booking local services — built around a **DigiVerified** badge so every
listing carries a real, checked identity instead of an anonymous one.

This repo is a working full-stack implementation of the concept from the
Tappify venture deck: a verified peer-to-peer platform tackling the
scams-and-distrust problem in India's ~$29B unorganized second-hand market.

```
tappify/
├── server/     Node.js + Express API (JSON file database, JWT auth)
└── client/     React + Vite frontend
```

## Features

- **Auth** — sign up, log in, JWT-based sessions
- **Listings** — create, browse, search and filter rent / resell / service
  listings by category, city or keyword
- **DigiVerified badge** — a verification flow (Aadhaar for individuals,
  GSTIN for businesses) that marks a user's profile and every listing they
  post as verified. Ships as a working *simulated* check so the product flow
  can be demoed immediately — see [Going live with real verification](#going-live-with-real-verification)
  below for wiring up the real DigiLocker/GST APIs.
- **Profile** — manage your own listings, see your verification status
- A seed script with two demo accounts and three demo listings

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or later (for native `fetch` and ESM support)
- npm (comes with Node)

No database server, Docker, or other infrastructure is required — the API
stores data in a local JSON file via [lowdb](https://github.com/typicode/lowdb).

## Running it locally

Open two terminals, one for the API and one for the frontend.

**Terminal 1 — API server**
```bash
cd server
cp .env.example .env
npm install
npm run seed      # creates demo users + listings (safe to skip)
npm run dev        # starts the API on http://localhost:4000
```

**Terminal 2 — frontend**
```bash
cd client
cp .env.example .env
npm install
npm run dev        # starts the app on http://localhost:5173
```

Open **http://localhost:5173**. The frontend's dev server proxies `/api/*`
requests to the backend automatically (see `client/vite.config.js`), so
there's no CORS setup needed in development.

**Demo login:** `priya@example.com` / `password123` (already DigiVerified)
or `rahul@example.com` / `password123` (a verified business/vendor account).
Sign up for a new account to try the verification flow from scratch — it's
unverified until you complete it from the Profile page.

## Environment variables

`server/.env`
| Variable | Purpose | Default |
|---|---|---|
| `PORT` | API port | `4000` |
| `JWT_SECRET` | Secret used to sign login tokens — **change this for anything beyond local dev** | a placeholder string |
| `CLIENT_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |

`client/.env`
| Variable | Purpose | Default |
|---|---|---|
| `VITE_API_URL` | Base URL the frontend calls for the API | `/api` (proxied in dev) |

## Pushing this to GitHub

```bash
cd tappify
git init
git add .
git commit -m "Initial commit: Tappify marketplace MVP"
git branch -M main
git remote add origin https://github.com/<your-username>/tappify.git
git push -u origin main
```

Both `server/.gitignore` and `client/.gitignore` already exclude
`node_modules`, `.env`, and the local `db.json` data file, so secrets and
generated files won't be committed.

## Deploying

- **API**: any Node host works (Render, Railway, Fly.io, a small VPS). Set
  `JWT_SECRET` and `CLIENT_ORIGIN` (your deployed frontend URL) as
  environment variables. The JSON file database is fine for a demo/MVP; for
  real production traffic, swap `server/src/db.js` for a proper database
  (Postgres via Prisma, or MongoDB via Mongoose) — the rest of the code
  talks to `db.data.users` / `db.data.listings` so the swap is contained to
  that one file plus each route's `await db.write()` calls.
- **Frontend**: `npm run build` in `client/` produces a static `dist/`
  folder you can deploy to Vercel, Netlify, GitHub Pages, or any static
  host. Set `VITE_API_URL` to your deployed API's URL before building.

## Going live with real verification

`server/src/routes/verify.js` currently **simulates** a successful
DigiLocker/GST check so the end-to-end flow can be demoed without
government API credentials. The file has step-by-step comments on what to
replace it with:

1. Register as a partner on the [DigiLocker partner portal](https://digilocker.meripehchaan.gov.in) to get OAuth client credentials.
2. Redirect users through DigiLocker's OAuth consent screen instead of the current form.
3. Exchange the OAuth code for an access token and pull the user's issued document to confirm identity.
4. For business sellers, verify the GSTIN against the [GST Public Search API](https://services.gst.gov.in) rather than trusting client input.
5. Only then set `verified: true` on the user record.

## Tech stack

- **Backend**: Node.js, Express, JWT (`jsonwebtoken`), `bcryptjs` for password hashing, `lowdb` for storage
- **Frontend**: React 18, React Router, Vite

## License

Built as a student venture-viability project for MIT WPU, Pune / Wadhwani
Foundation. Use and adapt freely for your own coursework or prototype.
