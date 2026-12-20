# Solenne Estates — luxury real estate website + admin dashboard

A full-stack website for a fictional Dubai property developer that sells its own projects and individual homes. Built as a portfolio piece: everything works end to end, and all the data is dummy.

**Stack:** Next.js 15 (App Router, Server Actions) · React 19 · TypeScript · Tailwind CSS 4 · Prisma 6 · PostgreSQL · JWT sessions (jose) · Zod

---

## What's inside

### Public website

| Page | What it does |
|---|---|
| `/` | "Light study" hero: a drawn Dubai scene that moves through dawn, noon, dusk and night (sky, sun, stars and tower windows animate), or you pick the hour. District marquee, project strip, featured residences, film section, viewing form. |
| `/projects` | All developments, filter by *Under construction* / *Ready to move in*, with stats pulled live from the units table. |
| `/projects/[slug]` | Project page: photo + YouTube gallery with lightbox, amenities, progress, **Pick your home**, payment plan, nearby places, viewing form. |
| ↳ **Pick your home** | 1. Pick a floor (each floor shows a dot per home: available / reserved / sold). 2. Pick a door on the drawn floor plan. 3. See the home's size, view and price, book a viewing for that exact home, or watch the film. Bedroom filter dims everything that doesn't match. Top floor can be a penthouse. |
| `/residences`, `/residences/[slug]` | Individual villas/penthouses with gallery, features, a mortgage calculator and a viewing form. |
| `/films` | Every YouTube film from every project and residence. |
| `/about`, `/contact` | Company story and the main contact / viewing form. |

Every form saves a **lead** to the database (with a honeypot field against spam bots).

### Admin dashboard (`/admin`)

| Section | What it does |
|---|---|
| Overview | New leads, homes available / reserved / sold, sales bar per project, latest leads. |
| Projects | Create / edit / delete projects. Creating one generates every home automatically from the floor count. |
| ↳ Photos & films | Upload photos **or paste a YouTube link** — the thumbnail previews instantly, and the film shows inside the same gallery as the photos. Drag (or use the arrows) to reorder; the first photo becomes the cover. Edit captions inline. |
| ↳ Homes & floors | A floor-by-floor grid of every home. Click one to change price, size, bedrooms, view or status. Set a whole floor to sold/reserved in one go. Regenerate all homes with a new base price per m². Changes show on "Pick your home" immediately. |
| Residences | Same as projects, for individual homes. |
| Leads | Filter by status, search, update status (New → Contacted → Viewing booked → Won/Lost), add call notes. |
| Settings | Company details, social links, homepage film, change password. |

YouTube films are never uploaded to your server: the admin pastes any YouTube link (`watch?v=`, `youtu.be/`, `shorts/`, `embed/`), the id is extracted and stored, and the site plays it with the privacy-friendly `youtube-nocookie.com` player.

---

## Quick look — no database needed

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. With no `DATABASE_URL` set, the site runs in **demo mode** on the built-in sample data (`src/lib/sample-data.ts`): every public page, Pick your home, the galleries and films all work. Forms show a thank-you message but nothing is saved, and the admin dashboard explains that it needs a database.

## Run it with a database (full version + admin)

You need **Node.js 20+** and a **PostgreSQL** database (local, Docker, or a free one from [Neon](https://neon.tech) / Supabase).

```bash
cp .env.example .env        # then set DATABASE_URL and AUTH_SECRET
npx prisma migrate deploy   # create the tables
npm run db:seed             # load the Dubai dummy data + admin account
npm run dev
```

Open <http://localhost:3000> for the site and <http://localhost:3000/admin> for the dashboard.

**Demo admin login:** `admin@solenne.example` / `solenne-admin` (change it in `.env` before seeding, or in Settings → Your password).

Quick Postgres with Docker:

```bash
docker run -d --name solenne-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=solenne -p 5432:5432 postgres:16
```

### Useful scripts

| Command | |
|---|---|
| `npm run dev` | Dev server |
| `npm run build && npm start` | Production build |
| `npm run db:migrate` | Create a new migration after editing `prisma/schema.prisma` |
| `npm run db:seed` | Reset content to the demo data (keeps admin accounts) |
| `npx prisma studio` | Browse the database in the browser |

---

## Deploy to Vercel

1. Push the repo to GitHub and import it in Vercel.
2. Add a Postgres database (Vercel Postgres / Neon) and set the environment variables from `.env.example`. Set `AUTH_SECRET` to a long random string (`openssl rand -base64 32`).
3. Photo uploads: Vercel's disk is read-only, so create a **Vercel Blob** store and add `BLOB_READ_WRITE_TOKEN`. Without it, uploads go to `public/uploads` (fine locally or on a normal server).
4. Build command: `prisma migrate deploy && npm run build`. Run `npm run db:seed` once against the production database for demo data.

---

## Project structure

```
prisma/
  schema.prisma        Projects, Units, Residences, Media (IMAGE | YOUTUBE), Leads, Settings, AdminUser
  seed.ts              Loads the sample data into the database
src/
  app/(site)/          Public pages
  app/admin/           Login, dashboard pages and all server actions (actions.ts)
  app/actions.ts       Public lead form action
  components/site/     LightHero, PickYourHome, MediaGallery (+ lightbox), LeadForm, MortgageCalculator
  components/admin/    MediaManager, UnitsManager, forms, LeadRow
  lib/                 sample-data + demo mode, db, auth/session (JWT cookie), storage (Blob or disk), youtube parser, floor plan + unit generator
  middleware.ts        Protects every /admin route
```

## Notes

- **Security:** passwords are hashed with bcrypt; the session is a signed, httpOnly JWT cookie; every admin page and server action checks the session again (not only the middleware); all inputs are validated with Zod; uploads are limited to JPG/PNG/WebP/AVIF under 8 MB.
- **Accessibility:** real buttons and labels throughout, keyboard-friendly lightbox (Esc, ← →), visible focus, and all animation stops when the visitor has *reduce motion* turned on.
- **Demo content:** the company, people, prices and projects are fictional. Photos come from Unsplash; the two sample YouTube films are third-party videos used as placeholders — replace them with your own from the admin.
