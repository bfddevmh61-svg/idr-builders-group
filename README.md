# IDR Builders website

Next.js 16 and PostgreSQL. Page content, menus and contact details live in the database; pages are pre-rendered from it. Contact form messages are saved to the database and read at `/admin`.

## First-time setup

Needs Node.js 22 or newer and PostgreSQL 15 or newer.

```
npm install
npm run db:local
npm run db:setup
npm run admin:create
npm run dev
```

Then open http://localhost:3000. The admin is at http://localhost:3000/admin.

`db:local` creates a private database in the `.postgres` folder on port 5433 and writes its connection to `.env`. `npm run dev` starts it again whenever it is not running.

**Using your own PostgreSQL server instead** (always do this on a live server): skip `db:local`. In `psql`, as the `postgres` user, run

```sql
CREATE ROLE idr_app LOGIN PASSWORD 'choose-a-long-password';
CREATE DATABASE idr_builders OWNER idr_app;
```

then copy `.env.example` to `.env` and fill in `DATABASE_URL` and `APP_SECRET`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build`, `npm start` | Production build and server (the build needs the database) |
| `npm run typecheck`, `npm run lint`, `npm test` | Checks to run before deploying |
| `npm run db:local` | Create or start the private development database |
| `npm run db:generate`, `npm run db:migrate` | Create a migration after editing `src/db/schema.ts`, then apply it |
| `npm run db:seed -- --force` | **Replaces all pages, menus and settings** with `db/seed/content.json`. Enquiries and admin logins stay |
| `npm run admin:create` | Add an admin login, or reset its password and sign it out everywhere |

## Where things are

```
db/seed/content.json      All page content, menus and settings
db/migrations/            Database changes, in order
public/images/            Photos and logos
scripts/                  Database and admin commands
src/app/(site)/           Public pages: one route renders every page from the database
src/app/admin/            Login and enquiry inbox
src/components/blocks/    One file per page section (hero, gallery, FAQ, ...)
src/components/layout/    Header, menus, footer, floating contact buttons
src/components/ui/        Small shared pieces
src/db/                   Tables and connection (including Supabase settings)
src/lib/                  Helpers with no database access, and their tests
src/server/               Queries, sign-in, rate limits and form actions
src/styles/               Brand colours, shared styles
src/proxy.ts              Strict script policy for the admin area
```

A page is a row in `pages` plus an ordered list of rows in `page_blocks`. Each block has a `type` (which component draws it) and `data` (its text and images), checked against `src/lib/blocks.ts`.

## Common changes

**Edit text, or add a page.** Edit `db/seed/content.json`, run `npm test` (it finds invalid blocks, broken links and missing images), then `npm run db:seed -- --force` and `npm run build`. New pages need a build. Edits made directly in the database appear within an hour without one.

**Add a new kind of section.** Add its schema to `src/lib/blocks.ts` and a component in `src/components/blocks/`, then register it in that folder's `index.tsx`. TypeScript reports an error until all three match.

**Change colours or fonts.** Edit `src/styles/globals.css`.

The addresses `/renovation/tailing` and `/renovation/demolation` keep their old spelling so that existing links and search results still work.

## Going live on Vercel with Supabase

1. In Supabase, open **Connect** and copy the **Transaction pooler** address (port 6543). Put your database password in it, with special characters URL-encoded (`@` becomes `%40`).
2. Fill the Supabase database from your computer, in PowerShell. These values replace `.env` in that window only:

   ```powershell
   $env:DATABASE_URL = "postgresql://postgres.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres"
   $env:DATABASE_SSL = "verify-full"
   npm run db:setup
   npm run admin:create
   ```

3. In Vercel, under **Settings > Environment Variables**, set `DATABASE_URL` (the same address), `SITE_URL` and a new `APP_SECRET`. If Vercel's Supabase integration has already added `POSTGRES_URL`, `DATABASE_URL` is not needed.
4. Deploy. Run step 2 before the first deployment, because the build reads the pages from the database. After adding a migration, run `npm run db:migrate` the same way before deploying.

Every table has row level security on and no policies, so Supabase's public API keys cannot read them. Keep `.enableRLS()` on any table you add.

## Going live on your own server

1. On the server, set `.env` with `SITE_URL=https://your-domain` and a new `APP_SECRET`. For a database on another machine, leave `DATABASE_SSL` empty or set it to `verify-full`.
2. Run `npm ci`, `npm run db:setup`, `npm run admin:create`, `npm run build`, then keep `npm start` running with a process manager such as systemd or PM2.
3. Put a reverse proxy with HTTPS in front. The app listens only on `127.0.0.1:3000`, because its rate limits trust the address the proxy reports:

   ```nginx
   location / {
       proxy_pass http://127.0.0.1:3000;
       proxy_set_header Host $host;
       proxy_set_header X-Forwarded-Proto $scheme;
       proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
   }
   ```

   The app sends an HSTS header that also covers subdomains, so every subdomain must support HTTPS. If one does not, remove `includeSubDomains` in `src/lib/security-headers.ts`.
4. Back up the database regularly with `pg_dump`. For later releases, run `npm run db:migrate` instead of `db:setup`.

## Security

- Admin passwords are hashed with scrypt; session tokens are stored only as hashes and expire after 12 hours.
- Limits: 5 enquiries an hour and 10 sign-in attempts per 15 minutes, per address.
- All input is validated on the server, queries are parameterised, and HTML from the database is sanitised.
- Every page sends a Content-Security-Policy and related headers. A new outside service (analytics, video) must be allowed in `src/lib/security-headers.ts`.
