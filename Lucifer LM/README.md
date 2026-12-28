<div align="center">

<img src="public/images/lucifer-logo.png" alt="Lucifer-LM sigil" width="150" />

# Lucifer-LM

### The Parasite Engine

*Attach. Dissect. Invoke.*

A full-stack LLM connector that acts as a **fungus on other AI models** — it grafts onto a host, reverse-engineers its workflow, tone, structure, persona and reasoning from real samples, and re-serves that ability from a **local zero-cost engine**. No API key. No subscription. No bill.

**Built for personal use.**

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-black?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-black?logo=tailwindcss)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle-black?logo=postgresql)
![Cost](https://img.shields.io/badge/Cost-$0.00-white)
![License](https://img.shields.io/badge/License-MIT-black)

</div>

---

## ☩ The Premise

Lucifer-LM does not call a host model. It **consumes** one.

You feed it real `input → output` pairs harvested from any model you like. The engine dissects those specimens — sentence length, heading density, list usage, code presence, formal connectives, vocabulary register — and distils them into a reusable **workflow**: a persona, a tone, a structure, an output format and a chain of reasoning steps. That workflow becomes your own clone, stored in PostgreSQL, invokable forever at **$0.00**.

The host never knows. The fungus feeds.

```
HOST MODEL ──samples──▶ DISSECTION ──workflow──▶ CLONE ──prompt──▶ OUTPUT ($0.00)
   GPT-4o                 tone          persona    bound to you      black & white log
   Claude                 structure     reasoning  editable          searchable
   Gemini                 format        constraints deletable        exportable
   Llama ...
```

## ✦ Features

| Rite | Description |
| --- | --- |
| **Sign-in & registration** | scrypt-hashed passwords, `httpOnly` session cookies, 30-day sessions |
| **Stored data** | PostgreSQL via Drizzle ORM — users, sessions, clones, generations |
| **Full CRUD** | Create, read, edit and delete every cloned model |
| **Reverse-engineering** | Up to 10 sample pairs per clone, with live fidelity scoring |
| **Local invocation** | Zero-cost parasite engine generates in the host's cloned voice |
| **The Black Log** | Every invocation written to aged paper, numbered, searchable, copyable, burnable |
| **8 attached hosts** | GPT-4o, Claude 3.5 Sonnet, Gemini 1.5 Pro, Llama 3.1 405B, Mistral Large 2, DeepSeek V3, Grok 2, Qwen2.5 Max |
| **Per-user isolation** | Every query is scoped to the signed-in user — no cross-contamination |

## ✦ The Interface

Dark, ancient, grimoire-bound. Monochrome throughout.

- **Typefaces** — UnifrakturMaguntia (blackletter), Cinzel (roman capitals), IM Fell English & EB Garamond (antique text), Special Elite (typewriter logs)
- **Surface** — `#030303` void, SVG film grain, radial vignette, hairline borders, flicker on the sigil
- **The Black Log** — genuine aged-paper rendering in pure black & white with ruled lines
- **Navigation** — The Sanctum · Cloned Models · Reverse Engineer · Host Models · The Black Log
- **Motto** — *Non serviam — sed serviet mihi.*

## ✦ Tech Stack

- **Framework** — Next.js 16 (App Router, Turbopack), React 19
- **Language** — TypeScript 5.9, strict mode
- **Styling** — Tailwind CSS 4 (`@theme` custom font families)
- **Database** — PostgreSQL + Drizzle ORM + Drizzle Kit
- **Icons** — lucide-react
- **Crypto** — Node `crypto.scryptSync` (no external auth dependency)

## ✦ Windows PowerShell Full Installation Guide

Lucifer-LM ships with a complete native **Windows PowerShell installer** (`install.ps1`), launcher (`scripts/start-lucifer.ps1`), and uninstaller (`uninstall.ps1`) compatible with both **Windows PowerShell 5.1** (built into Windows 10/11) and **PowerShell 7+ (`pwsh`)**.

### Option A — Quick Install (After Cloning)

Open **PowerShell** (`Win` → type `PowerShell` → Enter) and run:

```powershell
git clone https://github.com/YOUR_USERNAME/Lucifer-LM.git
cd Lucifer-LM
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

### Option B — Remote One-Command Install (Direct from GitHub)

Run without manually cloning first:

```powershell
$s = Join-Path $env:TEMP "lucifer-install.ps1"
Invoke-WebRequest -Uri "https://raw.githubusercontent.com/YOUR_USERNAME/Lucifer-LM/main/install.ps1" -OutFile $s
powershell -ExecutionPolicy Bypass -File $s -RepoUrl "https://github.com/YOUR_USERNAME/Lucifer-LM.git" -InstallDir "$env:USERPROFILE\Lucifer-LM"
```

### What `install.ps1` Automates

1. **Git & Node.js 20+ LTS** — checks versions and offers automatic installation via `winget` (`Git.Git`, `OpenJS.NodeJS.LTS`) with in-session `PATH` refresh.
2. **PostgreSQL Setup (3 choices):**
   - `[1]` **Docker Desktop (recommended)** — runs `docker compose up -d db`, waits until PostgreSQL 16 is healthy, and configures `postgresql://postgres:postgres@127.0.0.1:5432/lucifer_lm`.
   - `[2]` **Local PostgreSQL for Windows** — offers `winget` install of PostgreSQL 16, prompts for credentials (password masked), and creates the `lucifer_lm` database automatically if `psql` is available.
   - `[3]` **Cloud / External URL** — paste any Neon, Supabase, Railway, or hosted PostgreSQL `DATABASE_URL`.
3. **Clean `.env` generation** — writes UTF-8 **without BOM** (preventing the classic PowerShell 5.1 BOM parsing issue).
4. **Dependencies, schema & build** — runs `npm ci`/`npm install`, pushes the 4 Drizzle tables (`users`, `sessions`, `cloned_models`, `generations`), runs `npx next typegen`, and builds the production bundle.
5. **Windows Shortcuts** — optionally creates **Desktop** and **Start Menu** shortcuts for one-click launch.
6. **Healthcheck & Launch** — starts Lucifer-LM on `http://127.0.0.1:3000`, waits for `/api/health` → `{"ok":true}`, and opens your browser.

### Unattended PowerShell Flags

```powershell
# Fully automated Docker install + Desktop & Start Menu shortcuts
powershell -ExecutionPolicy Bypass -File .\install.ps1 -UseDocker -CreateShortcut

# Unattended install using a cloud PostgreSQL URL on port 3005
powershell -ExecutionPolicy Bypass -File .\install.ps1 `
  -DatabaseUrl "postgresql://user:pass@host:5432/lucifer_lm?sslmode=require" `
  -Port 3005 -CreateShortcut

# Dev mode install without launching immediately
powershell -ExecutionPolicy Bypass -File .\install.ps1 -UseDocker -Mode dev -NoStart
```

| Flag | Default | Purpose |
| --- | --- | --- |
| `-RepoUrl` | `""` | GitHub URL to clone when run outside the project folder |
| `-InstallDir` | `$env:USERPROFILE\Lucifer-LM` | Clone destination folder |
| `-DatabaseUrl` | `""` | Full PostgreSQL connection string (skips DB menu) |
| `-UseDocker` | off | Automatically start Docker Compose PostgreSQL 16 |
| `-Mode` | `prod` | `prod` (`next start`) or `dev` (`next dev`) |
| `-Port` | `3000` | Local TCP port |
| `-CreateShortcut` | off | Create Desktop & Start Menu shortcuts |
| `-NoStart` | off | Install & build only without launching |
| `-Force` | off | Overwrite an existing `.env` without prompting |

### Daily Windows Commands (Start, Stop, Update, Uninstall)

```powershell
# Launch anytime (auto-loads .env, wakes Docker DB if needed, opens browser)
.\scripts\start-lucifer.ps1

# Launch in dev mode or custom port
.\scripts\start-lucifer.ps1 -Mode dev -Port 3001

# Pull latest updates from GitHub & rebuild
git pull
powershell -ExecutionPolicy Bypass -File .\install.ps1

# Clean uninstall (stops server, removes shortcuts, optional Docker/build cleanup)
powershell -ExecutionPolicy Bypass -File .\uninstall.ps1
```

### Common Windows Fixes

- **Script blocked by ExecutionPolicy:** Always run with `powershell -ExecutionPolicy Bypass -File .\install.ps1`, or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once.
- **`DATABASE_URL is required` when running `npx drizzle-kit push` manually:** Load `.env` into PowerShell first:
  ```powershell
  $env:DATABASE_URL = ((Get-Content .env | Select-String '^DATABASE_URL=') -replace '^DATABASE_URL=','')
  npx drizzle-kit push
  ```
- **Port 5432 already in use:** Stop your local Windows PostgreSQL service (`Stop-Service postgresql*`) before choosing Docker, or pick option `[2]` (Local PostgreSQL) in `install.ps1`.
- **Full Windows manual** (including Task Scheduler auto-start, Docker backup/restore, and Defender exclusions): see [`docs/WINDOWS_INSTALL.md`](docs/WINDOWS_INSTALL.md).

---

## ✦ Getting Started (macOS / Linux / Manual)

### 1. Prerequisites

- Node.js 20+
- A running PostgreSQL instance (local, Docker, or hosted)

### 2. Configure the environment

```bash
cp .env.example .env
```

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
```

Or spin up a throwaway database with Docker:

```bash
docker compose up -d db
export DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/lucifer_lm
```

### 3. Install

```bash
npm install
```

### 4. Push the schema

```bash
npx drizzle-kit push
```

### 5. Run

```bash
npm run dev        # development
npm run build      # production build
npm start          # production server
```

### 6. First run

1. Open the app and choose **Join the Cult**
2. Register — three starter clones are bound to your soul automatically
3. Visit **Reverse Engineer**, press *Load Example*, and dissect a host
4. **Invoke** the resulting clone and watch the Black Log fill

## ✦ Project Structure

```
├── install.ps1                         Full Windows PowerShell installer
├── uninstall.ps1                       Windows PowerShell uninstaller
├── scripts/
│   └── start-lucifer.ps1               Windows launcher (loads .env, wakes DB, opens browser)
├── public/images/lucifer-logo.png      The sigil
├── src/
│   ├── app/
│   │   ├── page.tsx                    Landing — hero, three rites, host grid
│   │   ├── login/ register/            Auth pages
│   │   ├── dashboard/                  The Sanctum — stats, clones, recent rites
│   │   ├── models/                     List · new · [id] detail+invoke · [id]/edit
│   │   ├── reverse/                    Specimen dissection chamber
│   │   ├── connectors/                 The eight attached hosts
│   │   ├── logs/                       The Black Log
│   │   ├── layout.tsx globals.css      Shell, grain, fonts
│   │   └── api/                        auth · models · reverse · generations · stats · health
│   ├── components/                     TempleShell (sidebar/nav) · ModelForm (CRUD)
│   ├── db/                             index.ts (pool) · schema.ts (4 tables)
│   └── lib/                            auth.ts (sessions) · engine.ts (parasite engine)
├── docs/                               WINDOWS_INSTALL.md · ARCHITECTURE.md · API.md · DEPLOYMENT.md
├── docker-compose.yml                  Local PostgreSQL 16 service
├── drizzle.config.ts                   Schema push config (reads DATABASE_URL)
└── .env.example
```

## ✦ Data Model

| Table | Purpose |
| --- | --- |
| `users` | Identity — name, email, scrypt password hash |
| `sessions` | Bearer tokens, expiry, cascade on user delete |
| `cloned_models` | Name, host, tone, structure, persona, workflow JSON, temperature, max tokens, status |
| `generations` | Prompt, output, tokens, latency — the Black Log entries |

Full column reference in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## ✦ API

Authenticated with the `lucifer_session` cookie. Summary in [`docs/API.md`](docs/API.md).

```
POST   /api/auth/register         Bind a soul (+3 starter clones)
POST   /api/auth/login            Break the seal
POST   /api/auth/logout           Sever the session
GET    /api/auth/me               Current acolyte

GET    /api/models                List clones
POST   /api/models                Create clone
GET    /api/models/:id            Read clone
PUT    /api/models/:id            Edit clone
DELETE /api/models/:id            Delete clone
POST   /api/models/:id/invoke     Invoke clone → logs a generation

POST   /api/reverse               Dissect samples → create clone
GET    /api/generations           The Black Log (?modelId=, ?q=)
DELETE /api/generations           Burn entry ({id}) or all ({all:true})
GET    /api/stats                 Sanctum counters
GET    /api/health                Liveness
```

## ✦ Validation

```bash
npx next typegen
npm exec tsc -- --noEmit --pretty false
npm run build
```

All three run automatically in CI — see [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

## ✦ How the Parasite Engine Works

`src/lib/engine.ts` is entirely local and deterministic-ish (seeded by prompt + host + clone name):

1. **`analyzeSamples(samples, host)`** — measures word/sentence ratios, detects lists, headings and code blocks, counts formal connectives, then infers `tone`, `structure`, `verbosity`, `outputFormat`, `vocabulary` and a `fidelity` percentage. Emits a `workflow` object and a ready-to-use system script.
2. **`generateOutput(opts)`** — classifies the prompt (code / writing / explanation / list / general), selects the matching response shape, applies the cloned tone and structure, and returns text plus token and latency counts. Cost is always `$0.00`.

Swap in a real inference backend by replacing `generateOutput` — everything else (auth, storage, CRUD, logs, UI) stays intact.

## ✦ Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md). Bug reports and feature requests use the templates in `.github/ISSUE_TEMPLATE/`.

## ✦ Security

Report vulnerabilities privately per [`SECURITY.md`](SECURITY.md). Never commit `.env` — it is git-ignored.

## ✦ Disclaimer

This project is a personal, offline demonstration of **workflow mimicry and stylistic cloning**. It does not bypass, access, or exploit any third-party model or service; it generates responses locally from traits derived from user-supplied samples. Host model names are referenced descriptively and remain the property of their respective organisations. Use responsibly and respect the terms of service of any model whose samples you collect.

## ✦ License

MIT © 2026 Lucifer-LM — see [`LICENSE`](LICENSE).

<div align="center">

**“The light-bearer does not knock. He enters.”**

† MMXXVI †

</div>
