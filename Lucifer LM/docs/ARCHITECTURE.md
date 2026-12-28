# Architecture

Lucifer-LM is a Next.js App Router application with PostgreSQL persistence through Drizzle ORM. All pages under the temple shell are client components that call first-party API route handlers; all authorisation and data access happen server-side.

## Layers

```
Browser (client components)
   │  fetch, cookie: lucifer_session
   ▼
Next.js Route Handlers        src/app/api/**/route.ts
   │  getCurrentUser() → userId scope
   ▼
Drizzle ORM                   src/db/index.ts  (pg Pool)
   ▼
PostgreSQL                    users · sessions · cloned_models · generations

Parasite Engine               src/lib/engine.ts   (pure, local, no network)
```

## Key Modules

### `src/lib/auth.ts`

Session and credential primitives.

| Export | Behaviour |
| --- | --- |
| `hashPassword(pw)` | `scryptSync` with a 16-byte random salt, stored as `salt:hash` hex |
| `verifyPassword(pw, stored)` | Recomputes and compares with `timingSafeEqual` |
| `randomToken()` | 32 random bytes → hex session token |
| `createSession(userId)` | Inserts a session row (30-day expiry) and sets the `httpOnly` cookie |
| `destroySession()` | Deletes the row and clears the cookie |
| `getCurrentUser()` | Resolves the cookie → session → user, returns `null` if expired or absent |

There is no middleware guard: each route handler calls `getCurrentUser()` and returns `401` when it is `null`. Pages are client-rendered and fetch `/api/auth/me` to decide what to show.

### `src/lib/engine.ts`

The zero-cost generation core. Contains no `fetch` calls — everything is computed in-process.

- **`TARGET_MODELS`** — the eight attached hosts with `org`, `family`, `tone`, `structure`, `persona`, `strengths`, `parasite` attachment description and nominal `latency`. This array drives the landing page, the Host Models page and every model form dropdown, so adding an entry propagates everywhere.
- **`analyzeSamples(samples, host)`** — the dissection step. Derives:
  - `avgSentenceLength` from word and sentence counts
  - `hasList`, `hasHeadings`, `hasCode` by regex over concatenated outputs
  - `formalWords` count of scholastic connectives
  - `verbosity` from mean output length (`Terse` / `Balanced` / `Expansive`)
  - resulting `tone`, `structure`, `outputFormat`, `vocabulary`, `reasoning[]`, `constraints[]`
  - `fidelity` — a percentage that rises with sample count and detected formatting signals
  - returns both the `workflow` object and a generated `systemPrompt`
- **`generateOutput(opts)`** — classifies the prompt into `code` / `writing` / `explanation-list` / `general`, selects a seeded opener (`hashStr` FNV-1a over prompt + host + clone name), renders the matching response skeleton in the cloned tone and structure, appends the standard monochrome footer, and returns `{ output, tokens, latencyMs }`. Token count is estimated at `words × 1.3`.

To connect a real inference backend, replace only `generateOutput`. The route handler, storage and UI contract (`{ output, tokens, latencyMs }`) stay the same.

### `src/db/index.ts`

A single `pg.Pool` built from `DATABASE_URL`, cached on `globalThis` in non-production to survive HMR. Exports `db` (Drizzle instance) and `pool`.

## Schema

Defined in `src/db/schema.ts`. All primary keys are `uuid().defaultRandom()`.

### `users`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `email` | varchar(255) | unique, stored lowercase |
| `name` | varchar(120) | not null |
| `passwordHash` | text | `salt:hash` scrypt output |
| `createdAt` | timestamptz | default now |

### `sessions`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `userId` | uuid | FK → users, cascade delete |
| `token` | varchar(128) | unique, 64 hex chars |
| `expiresAt` | timestamptz | +30 days at creation |
| `createdAt` | timestamptz | default now |

### `cloned_models`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `userId` | uuid | FK → users, cascade delete |
| `name` | varchar(160) | clone display name |
| `sourceModel` | varchar(120) | host model name |
| `description` | text | purpose |
| `systemPrompt` | text | the bound script |
| `tone` | varchar(80) | e.g. `Polished & Helpful` |
| `structure` | varchar(80) | e.g. `Headings + Bullets` |
| `persona` | text | the inhabited mind |
| `workflow` | jsonb | extracted fidelity, reasoning steps, format, constraints |
| `temperature` | real | 0–1 |
| `maxTokens` | integer | generation ceiling |
| `status` | varchar(40) | `attached` · `dormant` · `feeding` |
| `createdAt` / `updatedAt` | timestamptz | `updatedAt` set on PUT |

### `generations`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid | PK |
| `userId` | uuid | FK → users, cascade delete |
| `modelId` | uuid | FK → cloned_models, cascade delete |
| `prompt` | text | the seeker's question |
| `output` | text | the cloned host's answer |
| `tokens` | integer | estimated |
| `latencyMs` | integer | engine + seeded jitter |
| `createdAt` | timestamptz | default now |

Deleting a user cascades to sessions, clones and generations. Deleting a clone cascades to its generations, which is why the UI warns before severing a clone.

## Request Flows

**Registration** — validate → reject duplicates → hash password → insert user → seed three starter clones → create session → redirect to `/dashboard`.

**Manual clone creation** — `POST /api/models` looks up the selected host in `TARGET_MODELS` to pre-fill persona, tone and structure when the client omits them.

**Reverse-engineering** — `POST /api/reverse` filters sample pairs requiring both sides, caps at 10, runs `analyzeSamples`, inserts the clone with the derived workflow and system prompt, and returns both the row and the workflow so the UI can render the dissection report and fidelity score.

**Invocation** — `POST /api/models/:id/invoke` loads the user-scoped clone, calls `generateOutput` with its stored traits, inserts a `generations` row, and returns it. The detail page prepends it to the in-memory history; the Black Log re-fetches from `GET /api/generations`.

**Black Log** — `GET /api/generations` inner-joins `cloned_models` to attach `modelName` and `sourceModel`, orders by `createdAt desc`, caps at 200 (100 when filtered by `modelId`), and applies the optional `q` substring filter in-memory across prompt, output and model name.

## UI Composition

`TempleShell` renders the persistent sidebar (sigil, five rites, parasite status card, account block), the sticky top bar and the footer, and accepts optional `userName` / `userEmail` props that the dashboard passes from `/api/auth/me`. Every page wraps its content in this shell, so navigation and auth state are consistent app-wide.

`ModelForm` is the single shared create/edit form. It holds the full value object, auto-fills tone, structure and persona when the host dropdown changes, and surfaces server errors inline.

## Design System

Declared in `src/app/globals.css` through Tailwind 4's `@theme` block:

| Token | Family | Used for |
| --- | --- | --- |
| `font-blackletter` | UnifrakturMaguntia | page titles, wordmark |
| `font-cinzel` | Cinzel | headings, labels, navigation, buttons |
| `font-fell` | IM Fell English | italic pull quotes, subheads |
| `font-garamond` | EB Garamond | body copy, generated output |
| `font-type` | Special Elite | timestamps, metadata, log JSON |
| `font-cormorant` | Cormorant Garamond | reserved |

Utility classes: `.grain` (fixed SVG turbulence overlay), `.vignette`, `.hairline` (18% borders), `.double-border`, `.flicker`, `.pulse-slow`, and `.log-paper` — the aged-paper black-and-white treatment with ruled lines that forces every descendant to `#111`.

Palette is strictly `#030303` void, `#050505`/`#0a0a0a` panels, `#e8e6e1` parchment text and neutral greys. No colour is used anywhere in the interface.

## Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string for the app and Drizzle Kit |

No model-provider keys exist or are needed. The engine never leaves the process.
