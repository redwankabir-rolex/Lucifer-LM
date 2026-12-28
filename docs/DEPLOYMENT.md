# Deployment

Lucifer-LM is a standard Next.js application plus a PostgreSQL database. Because the parasite engine is fully local and requires no model-provider keys, deployment needs exactly **one** environment variable.

## Required Environment

| Variable | Example | Notes |
| --- | --- | --- |
| `DATABASE_URL` | `postgresql://user:pass@host:5432/lucifer_lm` | Used by the app and by Drizzle Kit |

No `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` or any other provider secret exists in this project. Never add one.

## Local Production Run

```bash
npm ci
npx drizzle-kit push
npm run build
npm start
```

Validate before deploying:

```bash
npx next typegen
npm exec tsc -- --noEmit --pretty false
npm run build
```

## Docker Compose (database only)

A `docker-compose.yml` is provided for a throwaway PostgreSQL 16 instance:

```bash
docker compose up -d db
export DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/lucifer_lm
npx drizzle-kit push
npm run dev
```

Stop and destroy it with `docker compose down -v`.

## Vercel

1. Push the repository to GitHub.
2. Import it at **Add New → Project**.
3. Framework preset: **Next.js** (auto-detected).
4. Set `DATABASE_URL` in **Settings → Environment Variables** for Production, Preview and Development.
5. Deploy.
6. Run the schema push once against the production database from your machine:

   ```bash
   DATABASE_URL="<production url>" npx drizzle-kit push
   ```

Use a pooled connection string if your provider requires it.

## Managed PostgreSQL

Any of these work: Neon, Supabase, Railway, Render, Fly Postgres, or a self-hosted server.

- Create the database and a dedicated role with `CREATE`, `CONNECT`, `SELECT`, `INSERT`, `UPDATE`, `DELETE`.
- Copy the connection string into `DATABASE_URL`.
- Run `npx drizzle-kit push`.
- Confirm the four tables exist:

  ```sql
  \dt
  -- cloned_models, generations, sessions, users
  ```

## Reverse Proxy / HTTPS

Sessions use `httpOnly` cookies marked `secure` when `NODE_ENV=production`, so **HTTPS is required in production**. Behind nginx, Caddy or a platform proxy, forward the standard headers:

```nginx
location / {
  proxy_pass http://127.0.0.1:3000;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-Proto $scheme;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Real-IP $remote_addr;
}
```

## Hardening Checklist

This project is intended for personal use. If you expose it publicly:

- [ ] Serve over HTTPS only; redirect port 80
- [ ] Add rate limiting to `/api/auth/register`, `/api/auth/login` and `/api/models/:id/invoke`
- [ ] Restrict database network access to the app host
- [ ] Use a strong, unique `DATABASE_URL` password
- [ ] Schedule automated backups of `users`, `sessions`, `cloned_models`, `generations`
- [ ] Keep dependencies current (Dependabot is configured)
- [ ] Review the disclaimer in `README.md` regarding host model terms of service

## Backups

Logical dump:

```bash
pg_dump "$DATABASE_URL" --clean --if-exists > lucifer-lm-$(date +%F).sql
```

Restore:

```bash
psql "$DATABASE_URL" -f lucifer-lm-2026-01-01.sql
```

## Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| `DATABASE_URL is required` | The variable is unset at runtime — check platform env config and redeploy |
| `relation "users" does not exist` | Schema never pushed — run `npx drizzle-kit push` |
| Infinite redirect to `/login` | Cookies blocked or served over HTTP in production — enable HTTPS |
| `The seal does not match` | Wrong password, or the account was created before a database reset |
| Empty Black Log | Generations cascade-deleted with their clone — invoke the clone again |
| Fonts render as system serif | Offline environment blocking Google Fonts — self-host the six families |
