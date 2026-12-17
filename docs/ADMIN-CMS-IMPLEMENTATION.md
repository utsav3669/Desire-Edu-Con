# Desire admin CMS and backend

## Architecture

- Next.js 14 App Router, React 18 and TypeScript.
- Neon serverless PostgreSQL with parameterized SQL through `@neondatabase/serverless`. The project does not use an ORM.
- Vercel Blob for uploaded media. Existing files remain in `public/` at their current paths and are registered as protected local-media records by the importer.
- `/desireadmin` is the private CMS. Its APIs support content CRUD, draft/published/scheduled/archived states, revision restore, activity history, media metadata and uploads, account administration, and private enquiry and appointment inboxes.
- Twenty-six allowlisted content collections each have a PostgreSQL table. Module-specific fields live in JSONB. Admin users and revocable sessions, login limits, submission limits, revisions, activity logs, and media assets have separate tables.

## Public CMS connections

The seeded published content drives the homepage, About, destinations and destination FAQs, services, blog posts and categories, contact details, global site settings, team directory, financial guides, student support, departure and arrival guides, parent guides, interview content, testimonials, university and course directories, scholarships, general FAQs, image credits, the appointment page, privacy policy, main/footer navigation, and default SEO metadata. Public pages keep the current source content as a fallback when the database is unavailable or has not been seeded.

`pages` is a general content collection for route-specific copy. Appointment requests remain in the private `appointments` inbox collection; appointment page copy is stored separately in `pages` with slug `appointments`. Do not expose `appointments` or `enquiries` through a public content reader.

The generic admin editor supports editable title, slug, publication status, ordering, and structured JSON data. It is suitable for every listed module; fields and page layouts keep their current frontend design. Media references can be copied from the media library into a content record. Existing local assets are not deleted or moved.

Public enquiry and appointment forms validate required fields and consent, reject cross-origin requests, use a honeypot and rate limit, and store requests privately. The CMS does not send email or connect to an external calendar; staff confirm appointment availability manually. There are no PDF handbooks in the repository media inventory, so the importer does not invent or publish handbook files.

## Local setup

1. Create a Neon PostgreSQL project and copy its pooled connection string into the ignored `.env.local` file. Never paste it into source code or commit it.
2. Set `CMS_SESSION_SECRET` to a unique random value of at least 32 characters and `CRON_SECRET` to another unique random value. Generate them in a trusted local terminal (for example, with Node's `crypto.randomBytes`) and add them to `.env.local`.
3. Run `node scripts/prepare-cms-env.mjs` to generate missing session and cron secrets and set a default admin email/name without printing secrets. Run `npm run cms:blob-token` to enter `BLOB_READ_WRITE_TOKEN` through a masked terminal prompt from the Vercel Blob store. Local public images/videos remain usable without this token; uploads to Blob do not.
4. In an interactive terminal run `npm run cms:password-hash`; enter and confirm a password of at least 14 characters without echo. The command writes only the derived password hash to ignored `.env.local` and does not print it.
5. Run `npm run cms:migrate` to create and update the tables and indexes. It is safe to rerun.
6. Run `npm run cms:seed` once to provision the first Super Admin and import current website content, image credits, and local images/videos. The importer uses conflict-safe inserts and does not overwrite CMS edits when rerun.
7. Run `npm run cms:check`. It checks the connection, all expected CMS tables and a temporary content create/read/update/delete cycle, then removes its temporary record.
8. Start the site with `npm run dev` and sign in at `/desireadmin` using `CMS_ADMIN_EMAIL` and the password used to create the hash. If the initial content import was run before setting the admin hash, rerun `npm run cms:seed` afterward to provision the first Super Admin; the content importer leaves existing records intact.
9. To verify a running local production server, run `npm run cms:auth-check -- http://localhost:3101` in an interactive terminal. It requests the password without echoing it and checks incorrect-password rejection, unauthenticated access, login, session persistence and expiration, protected route access, logout, and session revocation.

`npm run cms:inventory` scans content and media without a database write. It updates `docs/cms-import-report.json` and is not evidence that records were imported to a database.

## Environment variables

| Name | Required for | Notes |
| --- | --- | --- |
| `DATABASE_URL` | CMS, authentication, public CMS reads, form submissions | Neon PostgreSQL pooled connection string with TLS enabled. |
| `CMS_SESSION_SECRET` | Sign-in, sessions, rate-limit digests and form submissions | Unique random value, minimum 32 characters. |
| `CMS_ADMIN_EMAIL` | First Super Admin seed | Email address used for initial account creation. |
| `CMS_ADMIN_NAME` | First Super Admin seed | Display name; defaults to Desire Super Admin. |
| `CMS_ADMIN_PASSWORD_HASH` | First Super Admin seed | Generated by `npm run cms:password-hash`; never store plaintext. |
| `BLOB_READ_WRITE_TOKEN` | CMS media uploads and deletion | Token for the intended Vercel Blob store. |
| `CRON_SECRET` | Scheduled publishing and retention cleanup | Long random value sent as a Bearer token by Vercel Cron. |
| `CMS_LEAD_RETENTION_DAYS` | Optional form inbox cleanup | Defaults to 365; bounded to 30–3650 days. |

`.env`, `.env.*`, and `.env.local` are ignored by Git; `.env.example` contains blank values only. Never add real credentials to source control.

## Authentication and data protection

- Passwords use Node `scrypt` with a per-password random salt and constant-time verification. Account passwords require at least 14 characters.
- Session cookies are HTTP-only, `SameSite=Strict`, scoped to `/`, and Secure in production. Sessions expire after 12 hours or 30 days when Remember me is selected.
- Signed cookies are backed by revocable server-side session rows. Deactivating an account or changing its password/role revokes its sessions. Sign-out removes both the cookie and its session row.
- Content mutation requests require a session and CSRF token. Role and collection permissions are checked in the API. An active Super Admin cannot be removed as the last Super Admin.
- Login attempts and public form submissions are rate limited using keyed digests; client IP addresses are not stored in those limit tables. Public enquiries and appointment requests are never in public CMS read collections.
- Upload type and size are restricted to JPG, PNG, WebP and MP4. Local files cannot be deleted through the CMS; a Blob asset cannot be deleted while current content references it.
- Public database reads use a five-second request deadline and fall back to current source content. Admin browser API calls use a twelve-second timeout and render recoverable errors rather than waiting forever.

## Production deployment

1. Configure the same required variables in the Vercel project for Production, Preview, and Development as appropriate. Use the encrypted Environment Variables UI; do not put secrets in `vercel.json`.
2. Run migrations against the production database once, then run the seed once with the first administrator values present. Use a trusted local terminal or a protected deployment job for these one-time commands.
3. Run `npm run cms:check` against the production database before deploying the app.
4. Deploy the Next.js project. `vercel.json` registers the daily scheduled endpoint. Scheduled publishing and lead retention require `CRON_SECRET` to match the Vercel Cron request.
5. Confirm that Blob uploads work with the production token, then review the imported media inventory and source credits in `/desireadmin`.

Development and production use separate Next.js output folders (`.next-dev` and `.next`) so a dev restart does not overwrite production manifests or CSS. Tailwind and PostCSS configuration remain project-local and the global stylesheet is imported by the root layout.

## Verification and external prerequisites

- `npm run typecheck` checks TypeScript.
- `npm run cms:inventory` checks that the local content/media importer can scan its inputs without a database.
- `npm run cms:check` verifies a live migrated database connection and content CRUD.
- `npm run build` creates the production build.
- Database auth/session, inbox, and CRUD checks require a real Neon database and a seeded Super Admin. Blob upload/delete checks additionally require a real Blob token. Do not report these live checks as passed until configured credentials have been used.

No external provider account or credentials are stored in this repository. Configure the actual Neon and Vercel resources before production use.
