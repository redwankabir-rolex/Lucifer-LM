<#
.SYNOPSIS
    Lucifer-LM — Full Windows PowerShell Installer

.DESCRIPTION
    Installs, configures, builds, and launches Lucifer-LM ("The Parasite Engine")
    on Windows 10 / Windows 11 using Windows PowerShell 5.1 or PowerShell 7+.

    What this installer does:
      1. Verifies/installs Git and Node.js 20+ LTS (via winget if needed)
      2. Detects the current repo or clones Lucifer-LM from GitHub
      3. Configures PostgreSQL via Docker Desktop, local Windows PostgreSQL, or a custom DATABASE_URL
      4. Writes a clean UTF-8 (no BOM) .env file
      5. Installs npm dependencies (npm ci / npm install)
      6. Pushes the Drizzle PostgreSQL schema (users, sessions, cloned_models, generations)
      7. Generates Next.js types and builds the production application
      8. Optionally creates Desktop & Start Menu shortcuts
      9. Starts Lucifer-LM, verifies /api/health, and opens the browser

.PARAMETER RepoUrl
    GitHub repository URL to clone if running outside an existing Lucifer-LM folder.

.PARAMETER InstallDir
    Target folder when cloning from GitHub (default: $env:USERPROFILE\Lucifer-LM).

.PARAMETER DatabaseUrl
    Full PostgreSQL connection string (skips interactive DB prompt).

.PARAMETER UseDocker
    Automatically spin up PostgreSQL 16 via docker-compose.yml without prompting.

.PARAMETER Mode
    Run mode after installation: "prod" (default, builds and runs npm start) or "dev" (runs npm run dev).

.PARAMETER Port
    Local port for the Next.js server (default: 3000).

.PARAMETER CreateShortcut
    Creates a "Lucifer-LM" shortcut on the Desktop and in the Start Menu.

.PARAMETER NoStart
    Completes installation and build without starting the server afterward.

.PARAMETER Force
    Overwrites an existing .env file without prompting.

.EXAMPLE
    .\install.ps1
    Interactive installation inside a cloned Lucifer-LM directory.

.EXAMPLE
    .\install.ps1 -UseDocker -CreateShortcut
    Automated install using Docker Compose PostgreSQL 16 + Desktop shortcut.

.EXAMPLE
    .\install.ps1 -DatabaseUrl "postgresql://user:pass@host:5432/lucifer_lm" -Mode prod -Port 3000
    Unattended install with an external/cloud PostgreSQL database.

.EXAMPLE
    powershell -ExecutionPolicy Bypass -File .\install.ps1
    Run directly if Windows PowerShell blocks local scripts by default.
#>

[CmdletBinding()]
param(
    [string]$RepoUrl = "",
    [string]$InstallDir = (Join-Path $env:USERPROFILE "Lucifer-LM"),
    [string]$DatabaseUrl = "",
    [switch]$UseDocker,
    [ValidateSet("prod", "dev")]
    [string]$Mode = "prod",
    [int]$Port = 3000,
    [switch]$CreateShortcut,
    [switch]$NoStart,
    [switch]$Force
)

$ErrorActionPreference = "Stop"

try {
    [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
} catch {
    # Ignore if running in non-interactive host
}

# ---------------------------------------------------------------------------
# Display helpers (monochrome cult aesthetic)
# ---------------------------------------------------------------------------

function Write-Banner {
    Write-Host ""
    Write-Host "  ================================================================" -ForegroundColor DarkGray
    Write-Host "                      LUCIFER-LM  |  MMXXVI                       " -ForegroundColor White
    Write-Host "                        The Parasite Engine                       " -ForegroundColor Gray
    Write-Host "            Non serviam -- sed serviet mihi. ($0.00)              " -ForegroundColor DarkGray
    Write-Host "  ================================================================" -ForegroundColor DarkGray
    Write-Host "                 Windows PowerShell Full Installer                " -ForegroundColor Gray
    Write-Host ""
}

function Write-Step {
    param([string]$Number, [string]$Message)
    Write-Host ""
    Write-Host "  [$Number] $Message" -ForegroundColor White
    Write-Host "  ----------------------------------------------------------------" -ForegroundColor DarkGray
}

function Write-Info {
    param([string]$Message)
    Write-Host "      [+] $Message" -ForegroundColor Gray
}

function Write-Ok {
    param([string]$Message)
    Write-Host "      [OK] $Message" -ForegroundColor White
}

function Write-Warn {
    param([string]$Message)
    Write-Host "      [!] $Message" -ForegroundColor Yellow
}

function Write-Fail {
    param([string]$Message)
    Write-Host "      [X] $Message" -ForegroundColor Red
}

function Refresh-SessionPath {
    $machinePath = [System.Environment]::GetEnvironmentVariable("Path", "Machine")
    $userPath = [System.Environment]::GetEnvironmentVariable("Path", "User")
    $combined = @()
    if ($machinePath) { $combined += $machinePath }
    if ($userPath) { $combined += $userPath }
    $env:Path = ($combined -join ";")
}

function Test-CommandExists {
    param([string]$Name)
    $cmd = Get-Command $Name -ErrorAction SilentlyContinue
    return ($null -ne $cmd)
}

function Write-Utf8NoBom {
    param([string]$FilePath, [string]$Content)
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($FilePath, $Content, $utf8NoBom)
}

function Read-DotEnvFile {
    param([string]$FilePath)
    $map = @{}
    if (-not (Test-Path $FilePath)) { return $map }
    $lines = Get-Content -Path $FilePath -Encoding UTF8
    foreach ($rawLine in $lines) {
        $line = $rawLine.Trim()
        if ([string]::IsNullOrWhiteSpace($line)) { continue }
        if ($line.StartsWith("#")) { continue }
        $idx = $line.IndexOf("=")
        if ($idx -gt 0) {
            $key = $line.Substring(0, $idx).Trim()
            $val = $line.Substring($idx + 1).Trim()
            if (($val.StartsWith('"') -and $val.EndsWith('"')) -or ($val.StartsWith("'") -and $val.EndsWith("'"))) {
                if ($val.Length -ge 2) {
                    $val = $val.Substring(1, $val.Length - 2)
                }
            }
            $map[$key] = $val
        }
    }
    return $map
}

function Get-NodeMajorVersion {
    if (-not (Test-CommandExists "node")) { return 0 }
    try {
        $ver = (& node -v).Trim()
        if ($ver -match '^v(\d+)\.') {
            return [int]$Matches[1]
        }
    } catch {
        return 0
    }
    return 0
}

function Install-WithWinget {
    param([string]$PackageId, [string]$Label)
    if (-not (Test-CommandExists "winget")) {
        Write-Fail "winget is not available on this Windows installation."
        return $false
    }
    Write-Info "Installing $Label via winget ($PackageId)..."
    & winget install -e --id $PackageId --accept-package-agreements --accept-source-agreements
    if ($LASTEXITCODE -ne 0) {
        Write-Warn "winget exited with code $LASTEXITCODE."
        return $false
    }
    Refresh-SessionPath
    return $true
}

function Test-IsLuciferRepo {
    param([string]$Dir)
    if (-not (Test-Path (Join-Path $Dir "package.json"))) { return $false }
    if (-not (Test-Path (Join-Path $Dir "src\db\schema.ts"))) { return $false }
    return $true
}

function Test-TcpPortOpen {
    param([string]$HostName, [int]$PortNumber)
    $client = $null
    try {
        $client = New-Object System.Net.Sockets.TcpClient
        $async = $client.BeginConnect($HostName, $PortNumber, $null, $null)
        $wait = $async.AsyncWaitHandle.WaitOne(1500, $false)
        if ($wait -and $client.Connected) {
            $client.EndConnect($async)
            return $true
        }
        return $false
    } catch {
        return $false
    } finally {
        if ($null -ne $client) { $client.Close() }
    }
}

function Wait-ForDockerPostgres {
    param([string]$ContainerName = "lucifer-lm-db", [int]$TimeoutSeconds = 60)
    Write-Info "Waiting for PostgreSQL container ($ContainerName) to accept connections..."
    $elapsed = 0
    while ($elapsed -lt $TimeoutSeconds) {
        $status = ""
        try {
            $status = (& docker inspect -f "{{.State.Health.Status}}" $ContainerName 2>$null)
        } catch {
            $status = ""
        }
        if ($status -eq "healthy") {
            Write-Ok "PostgreSQL container is healthy."
            return $true
        }
        if (Test-TcpPortOpen -HostName "127.0.0.1" -PortNumber 5432) {
            # Double check with pg_isready inside container
            & docker exec $ContainerName pg_isready -U postgres -d lucifer_lm 2>$null | Out-Null
            if ($LASTEXITCODE -eq 0) {
                Write-Ok "PostgreSQL container is ready."
                return $true
            }
        }
        Start-Sleep -Seconds 2
        $elapsed += 2
    }
    return $false
}

function New-LuciferShortcut {
    param(
        [string]$ShortcutPath,
        [string]$ProjectRoot,
        [string]$RunMode,
        [int]$ServerPort
    )
    $launcher = Join-Path $ProjectRoot "scripts\start-lucifer.ps1"
    $wsh = New-Object -ComObject WScript.Shell
    $sc = $wsh.CreateShortcut($ShortcutPath)
    $psExe = (Get-Command powershell.exe -ErrorAction SilentlyContinue)
    if ($null -ne $psExe) {
        $sc.TargetPath = $psExe.Source
    } else {
        $sc.TargetPath = "powershell.exe"
    }
    $sc.Arguments = "-NoExit -ExecutionPolicy Bypass -File `"$launcher`" -Mode $RunMode -Port $ServerPort"
    $sc.WorkingDirectory = $ProjectRoot
    $sc.Description = "Lucifer-LM — The Parasite Engine ($0.00)"
    $sc.Save()
}

# ===========================================================================
# MAIN INSTALLATION FLOW
# ===========================================================================

Write-Banner

# ---------------------------------------------------------------------------
# Step 1: Locate or Clone Repository
# ---------------------------------------------------------------------------
Write-Step "1/8" "Locating Lucifer-LM Repository"

$projectDir = ""
$currentDir = (Get-Location).Path
$scriptDir = ""
if ($PSScriptRoot) { $scriptDir = $PSScriptRoot }

if (Test-IsLuciferRepo -Dir $currentDir) {
    $projectDir = $currentDir
    Write-Ok "Detected Lucifer-LM in current directory: $projectDir"
} elseif ($scriptDir -and (Test-IsLuciferRepo -Dir $scriptDir)) {
    $projectDir = $scriptDir
    Write-Ok "Detected Lucifer-LM in script directory: $projectDir"
} else {
    Write-Info "Not inside an existing Lucifer-LM folder. Preparing to clone..."

    if (-not (Test-CommandExists "git")) {
        Write-Warn "Git is not installed."
        $ans = Read-Host "      Install Git for Windows via winget? [Y/n]"
        if ([string]::IsNullOrWhiteSpace($ans) -or $ans -match '^[Yy]') {
            $ok = Install-WithWinget -PackageId "Git.Git" -Label "Git for Windows"
            if (-not $ok -or -not (Test-CommandExists "git")) {
                Write-Fail "Git could not be installed automatically. Install from https://git-scm.com/download/win and re-run."
                exit 1
            }
        } else {
            Write-Fail "Git is required to clone the repository."
            exit 1
        }
    }

    if ([string]::IsNullOrWhiteSpace($RepoUrl)) {
        $RepoUrl = Read-Host "      Enter your GitHub repository URL (e.g. https://github.com/USER/Lucifer-LM.git)"
    }
    if ([string]::IsNullOrWhiteSpace($RepoUrl)) {
        Write-Fail "A GitHub repository URL is required when running outside the project folder."
        exit 1
    }

    if (Test-Path $InstallDir) {
        if (Test-IsLuciferRepo -Dir $InstallDir) {
            Write-Info "Existing repository found at $InstallDir. Pulling latest changes..."
            Push-Location $InstallDir
            & git pull
            Pop-Location
            $projectDir = $InstallDir
        } else {
            Write-Fail "Target folder already exists and is not a Lucifer-LM repo: $InstallDir"
            Write-Info "Re-run with -InstallDir `"C:\path\to\new-folder`"."
            exit 1
        }
    } else {
        Write-Info "Cloning $RepoUrl into $InstallDir ..."
        & git clone $RepoUrl $InstallDir
        if ($LASTEXITCODE -ne 0) {
            Write-Fail "git clone failed (exit code $LASTEXITCODE)."
            exit 1
        }
        $projectDir = $InstallDir
    }
    Write-Ok "Repository ready at: $projectDir"
}

Set-Location $projectDir

# ---------------------------------------------------------------------------
# Step 2: Check / Install Node.js 20+
# ---------------------------------------------------------------------------
Write-Step "2/8" "Checking Node.js 20+ & npm"

$nodeMajor = Get-NodeMajorVersion
if ($nodeMajor -ge 20) {
    $nodeVer = (& node -v).Trim()
    $npmVer = (& npm -v).Trim()
    Write-Ok "Node.js $nodeVer and npm $npmVer detected."
} else {
    if ($nodeMajor -gt 0) {
        Write-Warn "Found Node.js v$nodeMajor, but Lucifer-LM requires Node.js 20 or newer."
    } else {
        Write-Warn "Node.js is not installed."
    }

    $installNode = Read-Host "      Install Node.js LTS via winget now? [Y/n]"
    if ([string]::IsNullOrWhiteSpace($installNode) -or $installNode -match '^[Yy]') {
        $installed = Install-WithWinget -PackageId "OpenJS.NodeJS.LTS" -Label "Node.js LTS"
        if (-not $installed) {
            Write-Fail "Automatic Node.js install failed. Download Node.js 20+ LTS from https://nodejs.org/ and re-run."
            exit 1
        }
        $nodeMajor = Get-NodeMajorVersion
        if ($nodeMajor -lt 20) {
            Write-Warn "Node.js installed, but PowerShell needs a fresh shell to pick up the updated PATH."
            Write-Info "Close this window, open a new PowerShell window, and run .\install.ps1 again."
            exit 0
        }
        Write-Ok "Node.js $(& node -v) installed and active."
    } else {
        Write-Fail "Node.js 20+ is required. Install from https://nodejs.org/ and re-run."
        exit 1
    }
}

# ---------------------------------------------------------------------------
# Step 3: Configure PostgreSQL & .env
# ---------------------------------------------------------------------------
Write-Step "3/8" "Configuring PostgreSQL Database & .env"

$envPath = Join-Path $projectDir ".env"
$resolvedDbUrl = $DatabaseUrl

# Reuse existing .env if present and not overridden
if ([string]::IsNullOrWhiteSpace($resolvedDbUrl) -and (Test-Path $envPath) -and (-not $Force) -and (-not $UseDocker)) {
    $existingEnv = Read-DotEnvFile -FilePath $envPath
    if ($existingEnv.ContainsKey("DATABASE_URL") -and -not [string]::IsNullOrWhiteSpace($existingEnv["DATABASE_URL"])) {
        $existingUrl = $existingEnv["DATABASE_URL"]
        if ($existingUrl -notmatch 'USER:PASSWORD@HOST') {
            Write-Info "Found existing .env with DATABASE_URL configured."
            $keep = Read-Host "      Keep existing DATABASE_URL? [Y/n]"
            if ([string]::IsNullOrWhiteSpace($keep) -or $keep -match '^[Yy]') {
                $resolvedDbUrl = $existingUrl
                Write-Ok "Using existing .env configuration."
            }
        }
    }
}

if ([string]::IsNullOrWhiteSpace($resolvedDbUrl)) {
    $dbChoice = ""
    if ($UseDocker) {
        $dbChoice = "1"
    } else {
        Write-Host ""
        Write-Host "      Choose how to run PostgreSQL on Windows:" -ForegroundColor White
        Write-Host "        [1] Docker Desktop (recommended -- uses docker-compose.yml, zero config)" -ForegroundColor Gray
        Write-Host "        [2] Local PostgreSQL for Windows (localhost:5432)" -ForegroundColor Gray
        Write-Host "        [3] Cloud / External PostgreSQL URL (Neon, Supabase, Railway, etc.)" -ForegroundColor Gray
        Write-Host ""
        $dbChoice = Read-Host "      Select option [1/2/3] (default: 1)"
        if ([string]::IsNullOrWhiteSpace($dbChoice)) { $dbChoice = "1" }
    }

    switch ($dbChoice) {
        "1" {
            if (-not (Test-CommandExists "docker")) {
                Write-Fail "Docker is not installed or not in PATH."
                Write-Info "Install Docker Desktop from https://www.docker.com/products/docker-desktop/"
                Write-Info "Or re-run .\install.ps1 and choose option [2] (Local PostgreSQL) or [3] (Cloud URL)."
                exit 1
            }

            Write-Info "Checking Docker daemon..."
            & docker info 2>$null | Out-Null
            if ($LASTEXITCODE -ne 0) {
                Write-Fail "Docker Desktop is installed, but the Docker engine is not running."
                Write-Info "Start Docker Desktop, wait until it says 'Engine running', then re-run .\install.ps1."
                exit 1
            }

            Write-Info "Starting PostgreSQL 16 container via docker compose..."
            & docker compose up -d db
            if ($LASTEXITCODE -ne 0) {
                Write-Fail "docker compose up -d db failed (exit code $LASTEXITCODE)."
                Write-Info "If port 5432 is already in use by local PostgreSQL, stop that service or use option [2]."
                exit 1
            }

            $ready = Wait-ForDockerPostgres -ContainerName "lucifer-lm-db" -TimeoutSeconds 60
            if (-not $ready) {
                Write-Fail "PostgreSQL container did not become ready within 60 seconds."
                Write-Info "Inspect logs with: docker logs lucifer-lm-db"
                exit 1
            }

            $resolvedDbUrl = "postgresql://postgres:postgres@127.0.0.1:5432/lucifer_lm"
            Write-Ok "Docker PostgreSQL configured: 127.0.0.1:5432/lucifer_lm"
        }

        "2" {
            if (-not (Test-TcpPortOpen -HostName "127.0.0.1" -PortNumber 5432)) {
                Write-Warn "Nothing is listening on 127.0.0.1:5432."
                $installPg = Read-Host "      Install PostgreSQL 16 for Windows via winget? [y/N]"
                if ($installPg -match '^[Yy]') {
                    Install-WithWinget -PackageId "PostgreSQL.PostgreSQL.16" -Label "PostgreSQL 16" | Out-Null
                    Write-Info "Complete the PostgreSQL setup if prompted, ensure the PostgreSQL service is running."
                }
            }

            $pgHost = Read-Host "      PostgreSQL host (default: 127.0.0.1)"
            if ([string]::IsNullOrWhiteSpace($pgHost)) { $pgHost = "127.0.0.1" }
            $pgPort = Read-Host "      PostgreSQL port (default: 5432)"
            if ([string]::IsNullOrWhiteSpace($pgPort)) { $pgPort = "5432" }
            $pgUser = Read-Host "      PostgreSQL username (default: postgres)"
            if ([string]::IsNullOrWhiteSpace($pgUser)) { $pgUser = "postgres" }
            $pgPassSec = Read-Host "      PostgreSQL password" -AsSecureString
            $bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($pgPassSec)
            $pgPass = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
            [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
            $pgDb = Read-Host "      Database name (default: lucifer_lm)"
            if ([string]::IsNullOrWhiteSpace($pgDb)) { $pgDb = "lucifer_lm" }

            # Attempt to create database automatically if psql is available
            if (Test-CommandExists "psql") {
                Write-Info "Checking / creating database '$pgDb' via psql..."
                $prevPgPass = $env:PGPASSWORD
                $env:PGPASSWORD = $pgPass
                & psql -h $pgHost -p $pgPort -U $pgUser -d postgres -tc "SELECT 1 FROM pg_database WHERE datname = '$pgDb'" 2>$null | Out-String -OutVariable dbExists | Out-Null
                if ($dbExists -notmatch '1') {
                    & psql -h $pgHost -p $pgPort -U $pgUser -d postgres -c "CREATE DATABASE `"$pgDb`";" 2>$null | Out-Null
                    if ($LASTEXITCODE -eq 0) {
                        Write-Ok "Created database '$pgDb'."
                    } else {
                        Write-Warn "Could not auto-create database '$pgDb'. Make sure it exists before schema push."
                    }
                } else {
                    Write-Ok "Database '$pgDb' already exists."
                }
                $env:PGPASSWORD = $prevPgPass
            } else {
                Write-Info "psql not found in PATH -- assuming database '$pgDb' already exists."
            }

            $encodedPass = [System.Uri]::EscapeDataString($pgPass)
            $resolvedDbUrl = "postgresql://${pgUser}:${encodedPass}@${pgHost}:${pgPort}/${pgDb}"
            Write-Ok "Local PostgreSQL URL prepared."
        }

        "3" {
            $resolvedDbUrl = Read-Host "      Paste full DATABASE_URL (postgresql://user:pass@host:5432/db)"
            if ([string]::IsNullOrWhiteSpace($resolvedDbUrl)) {
                Write-Fail "DATABASE_URL cannot be empty."
                exit 1
            }
            Write-Ok "External DATABASE_URL captured."
        }

        default {
            Write-Fail "Invalid option '$dbChoice'. Choose 1, 2, or 3."
            exit 1
        }
    }
}

# Write clean UTF-8 (no BOM) .env file
$envContent = "# Lucifer-LM Environment Configuration`n# Generated by install.ps1 on $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')`nDATABASE_URL=$resolvedDbUrl`n"
Write-Utf8NoBom -FilePath $envPath -Content $envContent
$env:DATABASE_URL = $resolvedDbUrl
Write-Ok "Wrote clean UTF-8 (no BOM) .env file."

# ---------------------------------------------------------------------------
# Step 4: Install npm Dependencies
# ---------------------------------------------------------------------------
Write-Step "4/8" "Installing npm Dependencies"

if ((Test-Path (Join-Path $projectDir "package-lock.json")) -and (-not (Test-Path (Join-Path $projectDir "node_modules")))) {
    Write-Info "Running npm ci..."
    & npm ci
    if ($LASTEXITCODE -ne 0) {
        Write-Warn "npm ci failed; falling back to npm install..."
        & npm install
        if ($LASTEXITCODE -ne 0) {
            Write-Fail "npm install failed (exit code $LASTEXITCODE)."
            exit 1
        }
    }
} else {
    Write-Info "Running npm install..."
    & npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Fail "npm install failed (exit code $LASTEXITCODE)."
        exit 1
    }
}
Write-Ok "Dependencies installed."

# ---------------------------------------------------------------------------
# Step 5: Push PostgreSQL Schema via Drizzle Kit
# ---------------------------------------------------------------------------
Write-Step "5/8" "Pushing PostgreSQL Schema (Drizzle ORM)"

# Ensure DATABASE_URL is exported in this process (drizzle.config.ts reads process.env.DATABASE_URL)
$env:DATABASE_URL = $resolvedDbUrl
Write-Info "Applying schema (users, sessions, cloned_models, generations)..."
& npx drizzle-kit push --force
if ($LASTEXITCODE -ne 0) {
    Write-Warn "drizzle-kit push --force exited with $LASTEXITCODE; retrying standard push..."
    & npx drizzle-kit push
    if ($LASTEXITCODE -ne 0) {
        Write-Fail "Database schema push failed."
        Write-Info "Verify PostgreSQL is running and DATABASE_URL in .env is reachable."
        exit 1
    }
}
Write-Ok "PostgreSQL tables created and verified."

# ---------------------------------------------------------------------------
# Step 6: Type Generation & Production Build
# ---------------------------------------------------------------------------
Write-Step "6/8" "Generating Types & Building Lucifer-LM"

Write-Info "Running npx next typegen..."
& npx next typegen
if ($LASTEXITCODE -ne 0) {
    Write-Fail "next typegen failed."
    exit 1
}

if ($Mode -eq "prod") {
    Write-Info "Running production build (npm run build)..."
    & npm run build
    if ($LASTEXITCODE -ne 0) {
        Write-Fail "Production build failed."
        exit 1
    }
    Write-Ok "Production build succeeded."
} else {
    Write-Ok "Dev mode selected -- skipping production bundle build."
}

# ---------------------------------------------------------------------------
# Step 7: Optional Desktop & Start Menu Shortcuts
# ---------------------------------------------------------------------------
Write-Step "7/8" "Configuring Windows Launchers & Shortcuts"

$shouldCreateShortcut = $CreateShortcut.IsPresent
if (-not $shouldCreateShortcut -and -not $NoStart -and [string]::IsNullOrWhiteSpace($DatabaseUrl) -and -not $UseDocker) {
    $scAns = Read-Host "      Create Desktop & Start Menu shortcuts for Lucifer-LM? [Y/n]"
    if ([string]::IsNullOrWhiteSpace($scAns) -or $scAns -match '^[Yy]') {
        $shouldCreateShortcut = $true
    }
}

$launcherPath = Join-Path $projectDir "scripts\start-lucifer.ps1"
if ($shouldCreateShortcut -and (Test-Path $launcherPath)) {
    try {
        $desktopPath = [Environment]::GetFolderPath("Desktop")
        $desktopLink = Join-Path $desktopPath "Lucifer-LM.lnk"
        New-LuciferShortcut -ShortcutPath $desktopLink -ProjectRoot $projectDir -RunMode $Mode -ServerPort $Port
        Write-Ok "Created Desktop shortcut: $desktopLink"

        $startMenuDir = Join-Path ([Environment]::GetFolderPath("Programs")) "Lucifer-LM"
        if (-not (Test-Path $startMenuDir)) {
            New-Item -ItemType Directory -Path $startMenuDir -Force | Out-Null
        }
        $startMenuLink = Join-Path $startMenuDir "Lucifer-LM.lnk"
        New-LuciferShortcut -ShortcutPath $startMenuLink -ProjectRoot $projectDir -RunMode $Mode -ServerPort $Port
        Write-Ok "Created Start Menu shortcut: $startMenuLink"
    } catch {
        Write-Warn "Could not create Windows shortcuts: $($_.Exception.Message)"
    }
} else {
    Write-Info "Shortcuts skipped. You can launch anytime with: .\scripts\start-lucifer.ps1"
}

# ---------------------------------------------------------------------------
# Step 8: Launch & Verify Health
# ---------------------------------------------------------------------------
Write-Step "8/8" "Installation Complete"

Write-Host ""
Write-Host "  ================================================================" -ForegroundColor DarkGray
Write-Host "                  THE TEMPLE IS FORGED  ($0.00)                   " -ForegroundColor White
Write-Host "  ================================================================" -ForegroundColor DarkGray
Write-Host "    Project path : $projectDir" -ForegroundColor Gray
Write-Host "    Mode         : $Mode" -ForegroundColor Gray
Write-Host "    URL          : http://127.0.0.1:$Port" -ForegroundColor White
Write-Host "    Start later  : .\scripts\start-lucifer.ps1" -ForegroundColor Gray
Write-Host "    Uninstall    : .\uninstall.ps1" -ForegroundColor Gray
Write-Host "  ================================================================" -ForegroundColor DarkGray
Write-Host ""

if ($NoStart) {
    Write-Ok "Finished with -NoStart. Run .\scripts\start-lucifer.ps1 whenever you are ready."
    exit 0
}

Write-Info "Starting Lucifer-LM on http://127.0.0.1:$Port ..."
if (Test-Path $launcherPath) {
    & $launcherPath -Mode $Mode -Port $Port
} else {
    $env:PORT = "$Port"
    if ($Mode -eq "prod") {
        & npm run start
    } else {
        & npm run dev
    }
}
