# Windows PowerShell Installation Guide

Full guide for installing, running, updating, backing up, and uninstalling **Lucifer-LM** on **Windows 10** and **Windows 11** using **Windows PowerShell 5.1** or **PowerShell 7+ (`pwsh`)**.

---

## 1. System Requirements

- **OS:** Windows 10 (1903+) or Windows 11 (64-bit)
- **Shell:** Built-in Windows PowerShell 5.1 or PowerShell 7+
- **Node.js:** v20+ LTS (the installer can install this automatically via `winget`)
- **Git:** Required to clone the repo (the installer can install this automatically via `winget`)
- **PostgreSQL:** Choose **one** of:
  1. **Docker Desktop** *(recommended — zero manual DB setup via `docker-compose.yml`)*
  2. **Local PostgreSQL 16 for Windows** *(can be installed via `winget`)*
  3. **Cloud PostgreSQL URL** *(Neon, Supabase, Railway, Render, etc.)*

No OpenAI / Anthropic / external AI API key is needed. Generation runs locally at **$0.00**.

---

## 2. Quick Install (Recommended)

Open **PowerShell** (Start → type `PowerShell` → press Enter) and run:

```powershell
# 1. Clone your GitHub repository
git clone https://github.com/YOUR_USERNAME/Lucifer-LM.git
cd Lucifer-LM

# 2. Run the full Windows installer
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

> Using `powershell -ExecutionPolicy Bypass -File .\install.ps1` avoids Windows' default script execution block without permanently changing your system security policy.

If you prefer to allow local scripts permanently for your user account:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
.\install.ps1
```

---

## 3. Remote One-Line Install (From GitHub Directly)

Once your repository is pushed to GitHub (public repo, or authenticated), you can download and run the installer in one command:

```powershell
$script = Join-Path $env:TEMP "lucifer-install.ps1"
Invoke-WebRequest -Uri "https://raw.githubusercontent.com/YOUR_USERNAME/Lucifer-LM/main/install.ps1" -OutFile $script
powershell -ExecutionPolicy Bypass -File $script -RepoUrl "https://github.com/YOUR_USERNAME/Lucifer-LM.git" -InstallDir "$env:USERPROFILE\Lucifer-LM"
```

---

## 4. What `install.ps1` Does Step by Step

1. **Locates or clones the repository** — detects if you are already inside `Lucifer-LM`; otherwise checks/installs Git via `winget` and clones your GitHub repo.
2. **Checks Node.js 20+ LTS** — if missing or older than v20, offers to install `OpenJS.NodeJS.LTS` via `winget` and refreshes `PATH` in the active PowerShell session.
3. **Configures PostgreSQL** — lets you choose:
   - `[1]` **Docker Desktop**: starts PostgreSQL 16 via `docker compose up -d db` and waits until `pg_isready` reports healthy (`postgresql://postgres:postgres@127.0.0.1:5432/lucifer_lm`).
   - `[2]` **Local PostgreSQL**: prompts for host, port, user, password (masked), and DB name; auto-creates `lucifer_lm` if `psql` is available.
   - `[3]` **Cloud / External URL**: accepts any `postgresql://...` connection string.
4. **Writes a BOM-free UTF-8 `.env`** — avoids the UTF-8 BOM bug common in Windows PowerShell 5.1 (`Out-File -Encoding utf8`), which can otherwise break `.env` parsing.
5. **Installs npm packages** — runs `npm ci` (or falls back to `npm install`).
6. **Pushes the database schema** — loads `DATABASE_URL` into the PowerShell process and runs `npx drizzle-kit push` to create `users`, `sessions`, `cloned_models`, and `generations`.
7. **Builds Lucifer-LM** — runs `npx next typegen` and `npm run build` (in `prod` mode).
8. **Creates optional shortcuts** — creates **Lucifer-LM** shortcuts on your **Desktop** and in the **Start Menu**.
9. **Launches & verifies `/api/health`** — starts the local server, waits for `{"ok":true}`, and opens `http://127.0.0.1:3000` in your default browser.

---

## 5. Unattended / CLI Parameter Examples

All flags supported by `install.ps1`:

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `-RepoUrl` | string | `""` | GitHub URL to clone when run outside the repo |
| `-InstallDir` | string | `$env:USERPROFILE\Lucifer-LM` | Destination directory when cloning |
| `-DatabaseUrl` | string | `""` | Direct PostgreSQL connection string (skips DB prompt) |
| `-UseDocker` | switch | off | Automatically start Docker Compose PostgreSQL 16 |
| `-Mode` | `prod` \| `dev` | `prod` | Production build (`next start`) or development (`next dev`) |
| `-Port` | int | `3000` | Local TCP port |
| `-CreateShortcut` | switch | off | Automatically create Desktop & Start Menu shortcuts |
| `-NoStart` | switch | off | Install & build only without starting the server |
| `-Force` | switch | off | Overwrite an existing `.env` without asking |

### Examples

```powershell
# Fully automated Docker install + Desktop/Start Menu shortcuts
powershell -ExecutionPolicy Bypass -File .\install.ps1 -UseDocker -CreateShortcut

# Install with a Neon / Supabase / Railway URL on port 3005
powershell -ExecutionPolicy Bypass -File .\install.ps1 `
  -DatabaseUrl "postgresql://user:pass@ep-example.neon.tech/lucifer_lm?sslmode=require" `
  -Port 3005 -CreateShortcut

# Developer mode install without immediately starting the server
powershell -ExecutionPolicy Bypass -File .\install.ps1 -UseDocker -Mode dev -NoStart
```

---

## 6. Daily Usage (Start, Stop, Update, Backup, Uninstall)

### Start Lucifer-LM later

Double-click the **Lucifer-LM** Desktop / Start Menu shortcut, or run in PowerShell:

```powershell
.\scripts\start-lucifer.ps1
```

Options:

```powershell
.\scripts\start-lucifer.ps1 -Mode dev          # development hot-reload
.\scripts\start-lucifer.ps1 -Port 4000         # custom port
.\scripts\start-lucifer.ps1 -NoBrowser         # start headless without opening browser
```

### Stop Lucifer-LM

Press `Ctrl + C` in the PowerShell window running the server.
If you used Docker for PostgreSQL and want to stop the database container (keeping all data):

```powershell
docker compose down
```

### Update to the latest version from GitHub

```powershell
cd $env:USERPROFILE\Lucifer-LM
git pull
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

(Choose `Y` when asked to keep your existing `.env`.)

### Backup your PostgreSQL data (Docker)

```powershell
$stamp = Get-Date -Format "yyyy-MM-dd"
docker exec lucifer-lm-db pg_dump -U postgres -d lucifer_lm --clean --if-exists > "lucifer-lm-backup-$stamp.sql"
```

### Restore a backup (Docker)

```powershell
Get-Content "lucifer-lm-backup-2026-01-01.sql" | docker exec -i lucifer-lm-db psql -U postgres -d lucifer_lm
```

### Uninstall

```powershell
powershell -ExecutionPolicy Bypass -File .\uninstall.ps1
```

Or remove everything (shortcuts, Docker volume, `node_modules`, `.next`, `.env`) in one command:

```powershell
powershell -ExecutionPolicy Bypass -File .\uninstall.ps1 -RemoveDockerData -RemoveBuildFiles
```

---

## 7. Optional: Auto-Start on Windows Login

To start Lucifer-LM automatically when you sign into Windows (without opening a browser popup):

```powershell
$projectDir = "$env:USERPROFILE\Lucifer-LM"
$action = New-ScheduledTaskAction `
  -Execute "powershell.exe" `
  -Argument "-WindowStyle Hidden -ExecutionPolicy Bypass -File `"$projectDir\scripts\start-lucifer.ps1`" -Mode prod -Port 3000 -NoBrowser" `
  -WorkingDirectory $projectDir
$trigger = New-ScheduledTaskTrigger -AtLogOn
Register-ScheduledTask -TaskName "Lucifer-LM" -Action $action -Trigger $trigger -Description "Lucifer-LM Local Parasite Engine"
```

Remove the auto-start task anytime:

```powershell
Unregister-ScheduledTask -TaskName "Lucifer-LM" -Confirm:$false
```

---

## 8. Troubleshooting on Windows

| Symptom | Cause | Fix |
| --- | --- | --- |
| `running scripts is disabled on this system` | Default PowerShell `ExecutionPolicy` is `Restricted` | Run `powershell -ExecutionPolicy Bypass -File .\install.ps1` or `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `DATABASE_URL is required to run Drizzle Kit` | Running `npx drizzle-kit push` manually without loading `.env` | Load it first: `$env:DATABASE_URL = ((Get-Content .env | Select-String '^DATABASE_URL=') -replace '^DATABASE_URL=','')` then run `npx drizzle-kit push` |
| `docker compose up -d db` fails on port `5432` | A local Windows PostgreSQL service is already using port `5432` | Either stop the Windows service (`Stop-Service postgresql*`) or re-run `.\install.ps1` and pick `[2]` Local PostgreSQL |
| `Docker engine is not running` | Docker Desktop hasn't been launched yet | Open **Docker Desktop** from the Start Menu, wait until the bottom bar shows *Engine running*, then re-run `.\install.ps1` |
| `Port 3000 is already in use` | Another app is bound to `3000` | Run `.\install.ps1 -Port 3005` or `.\scripts\start-lucifer.ps1 -Port 3005` |
| `node` is not recognized after winget install | Current PowerShell window cached the old `PATH` | Close PowerShell, open a new PowerShell window, and re-run `.\install.ps1` |
| Weird character before `DATABASE_URL` in `.env` | File saved with UTF-8 BOM via Notepad / `Out-File` | Re-run `.\install.ps1 -Force` (writes clean UTF-8 without BOM) |
| Windows Defender slows down `npm install` | Real-time scanning of thousands of small JS files | Add your `Lucifer-LM` folder to Windows Security → Virus & threat protection → Exclusions |
