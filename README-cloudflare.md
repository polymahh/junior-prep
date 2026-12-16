# Running Junior-Prep on Cloudflare

The app runs as a Cloudflare Worker (Next.js via [OpenNext](https://opennext.js.org/cloudflare)) with a
D1 database. Email goes through [Resend](https://resend.com).

## Local development

```powershell
npm install
npm run db:migrate:local      # creates the local D1 in .wrangler/ and applies migrations/
npm run db:seed:local         # loads the built-in decks
node scripts/make-test-user.mjs   # optional: a local email/password login
npm run dev                   # http://localhost:3000, uses the local D1
npm run preview               # same app built as a Worker and run in workerd
```

Local values live in `.env.development.local` (copy `.env.example`). The OpenNext build bundles
every `.env*` file into the Worker, so `npm run deploy` builds with them moved aside
(`scripts/cf-build-production.mjs`) and refuses to deploy if any value was bundled. Don't deploy
with plain `opennextjs-cloudflare build`.

## First deploy

```powershell
npx wrangler login
npx wrangler d1 create junior-prep
```

Put the printed `database_id` into `wrangler.jsonc`, then:

```powershell
npm run db:migrate:remote
npm run db:seed:remote
npm run deploy
npx wrangler secret put NEXTAUTH_SECRET
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put GITHUB_ID
npx wrangler secret put GITHUB_SECRET
```

`NEXTAUTH_URL` and `EMAIL_FROM` are plain settings under `vars` in `wrangler.jsonc`; change them
there if the site moves to its own domain or you verify a domain in Resend.

Point the GitHub OAuth app's callback URL at `<NEXTAUTH_URL>/api/auth/callback/github`.
Until a domain is verified in Resend, `EMAIL_FROM` must use `onboarding@resend.dev` and mail only
reaches your own Resend account address.

## Changing the schema

Edit `prisma/schema.prisma`, then write the next migration from the current one:

```powershell
npx wrangler d1 migrations create junior-prep describe_change
npx prisma migrate diff --from-local-d1 --to-schema-datamodel prisma/schema.prisma --script --output migrations/<new file>.sql
npm run db:migrate:local
```
