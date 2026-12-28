# Contributing to Lucifer-LM

The cult welcomes acolytes. Keep the rites consistent and the code monochrome.

## Ground Rules

- **Never commit secrets.** `.env` is git-ignored; add new variables to `.env.example` instead.
- **Keep the aesthetic.** Black & white only. No coloured UI accents, no gradients in hues.
- **TypeScript strict mode must pass.** No `any` leaks across module boundaries.
- **Scope every query to the signed-in user.** Never return another user's clones or generations.
- **Small, focused commits** with imperative messages.

## Development Setup

```bash
cp .env.example .env          # set DATABASE_URL
npm install
npx drizzle-kit push
npm run dev
```

With Docker for the database:

```bash
docker compose up -d db
export DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/lucifer_lm
npx drizzle-kit push
```

## Before You Submit

Run all three — CI will enforce them:

```bash
npx next typegen
npm exec tsc -- --noEmit --pretty false
npm run build
```

## Commit Messages

```
feat: add export for the black log
fix: scope generation delete to session user
docs: document the reverse endpoint
refactor: extract sample analysis helpers
```

## Pull Requests

1. Fork the repository and branch from `main`.
2. Make your changes and validate locally.
3. Fill in the PR template completely.
4. Keep the diff tight — no unrelated formatting sweeps.

## Where Things Live

| Concern | Path |
| --- | --- |
| Database tables | `src/db/schema.ts` |
| Session & password logic | `src/lib/auth.ts` |
| Parasite engine | `src/lib/engine.ts` |
| Route handlers | `src/app/api/**/route.ts` |
| Shared chrome | `src/components/TempleShell.tsx` |
| Reusable clone form | `src/components/ModelForm.tsx` |
| Fonts, grain, paper | `src/app/globals.css` |

## Adding a New Host Model

Append an entry to `TARGET_MODELS` in `src/lib/engine.ts` with `id`, `name`, `org`, `family`, `tone`, `structure`, `persona`, `strengths`, `parasite` and `latency`. It will appear automatically on the landing page, the Host Models page, and every model form dropdown.

## Adding a Database Column

1. Edit `src/db/schema.ts`.
2. Run `npx drizzle-kit push` locally to verify.
3. Update `docs/ARCHITECTURE.md`.
4. Mention the migration in your PR description.

## Code of Conduct

Be precise, be kind, be brief. See [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).
