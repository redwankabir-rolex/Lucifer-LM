<#
.SYNOPSIS
    Lucifer-LM — Windows PowerShell Launcher

.DESCRIPTION
    Loads .env, ensures PostgreSQL is reachable (auto-starting the Docker
    container if configured), starts Lucifer-LM on the chosen port, waits
    for /api/health, and opens the default browser.

.PARAMETER Mode
    "prod" (default — runs next start) or "dev" (runs next dev).

.PARAMETER Port
    TCP port for the server (default: 3000).

.PARAMETER NoBrowser
    Do not automatically open the browser after startup.

.EXAMPLE
    .\scripts\start-lucifer.ps1

.EXAMPLE
    .\scripts\start-lucifer.ps1 -Mode dev -Port 3001
#>

[CmdletBinding()]
param(
    [ValidateSet("prod", "dev")]
    [string]$Mode = "prod",
    [int]$Port = 3000,
    [switch]$NoBrowser
)

$ErrorActionPreference = "Stop"

try {
    [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
} catch {
    # Ignore in non-interactive host
}

$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $projectRoot

Write-Host ""
Write-Host "  ================================================================" -ForegroundColor DarkGray
Write-Host "                 LUCIFER-LM  |  STARTING THE RITE                 " -ForegroundColor White
Write-Host "  ================================================================" -ForegroundColor DarkGray
Write-Host ""

# 1. Load .env into environment
$envPath = Join-Path $projectRoot ".env"
if (-not (Test-Path $envPath)) {
    Write-Host "  [X] .env file not found in $projectRoot" -ForegroundColor Red
    Write-Host "  [+] Run .\install.ps1 first to configure PostgreSQL and build the app." -ForegroundColor Gray
    exit 1
}

$lines = Get-Content -Path $envPath -Encoding UTF8
foreach ($rawLine in $lines) {
    $line = $rawLine.Trim()
    if ([string]::IsNullOrWhiteSpace($line) -or $line.StartsWith("#")) { continue }
    $idx = $line.IndexOf("=")
    if ($idx -gt 0) {
        $k = $line.Substring(0, $idx).Trim()
        $v = $line.Substring($idx + 1).Trim()
        if (($v.StartsWith('"') -and $v.EndsWith('"')) -or ($v.StartsWith("'") -and $v.EndsWith("'"))) {
            if ($v.Length -ge 2) { $v = $v.Substring(1, $v.Length - 2) }
        }
        [System.Environment]::SetEnvironmentVariable($k, $v, "Process")
    }
}

if ([string]::IsNullOrWhiteSpace($env:DATABASE_URL)) {
    Write-Host "  [X] DATABASE_URL is missing from .env" -ForegroundColor Red
    exit 1
}

# 2. If using local Docker Postgres (127.0.0.1:5432/lucifer_lm) and port 5432 is closed, start Docker DB
if ($env:DATABASE_URL -match '127\.0\.0\.1:5432/lucifer_lm|localhost:5432/lucifer_lm') {
    $portOpen = $false
    $tcp = $null
    try {
        $tcp = New-Object System.Net.Sockets.TcpClient
        $ar = $tcp.BeginConnect("127.0.0.1", 5432, $null, $null)
        if ($ar.AsyncWaitHandle.WaitOne(1000, $false) -and $tcp.Connected) {
            $tcp.EndConnect($ar)
            $portOpen = $true
        }
    } catch {
        $portOpen = $false
    } finally {
        if ($null -ne $tcp) { $tcp.Close() }
    }

    if (-not $portOpen) {
        $dockerCmd = Get-Command docker -ErrorAction SilentlyContinue
        if ($null -ne $dockerCmd) {
            Write-Host "  [+] PostgreSQL not listening on 5432. Starting Docker container..." -ForegroundColor Gray
            & docker compose up -d db
            if ($LASTEXITCODE -eq 0) {
                Start-Sleep -Seconds 3
                Write-Host "  [OK] Docker PostgreSQL container started." -ForegroundColor White
            } else {
                Write-Host "  [!] Could not start Docker container. Ensure Docker Desktop is running." -ForegroundColor Yellow
            }
        }
    }
}

# 3. Ensure production build exists if Mode is prod
if ($Mode -eq "prod") {
    $buildId = Join-Path $projectRoot ".next\BUILD_ID"
    if (-not (Test-Path $buildId)) {
        Write-Host "  [+] Production build not found. Building now..." -ForegroundColor Gray
        & npm run build
        if ($LASTEXITCODE -ne 0) {
            Write-Host "  [X] Build failed." -ForegroundColor Red
            exit 1
        }
    }
}

# 4. Schedule browser open after /api/health passes
$targetUrl = "http://127.0.0.1:$Port"
$healthUrl = "$targetUrl/api/health"

if (-not $NoBrowser) {
    Start-Job -ScriptBlock {
        param($hUrl, $appUrl)
        for ($i = 0; $i -lt 45; $i++) {
            Start-Sleep -Seconds 1
            try {
                $resp = Invoke-RestMethod -Uri $hUrl -TimeoutSec 2 -ErrorAction Stop
                if ($resp.ok -eq $true) {
                    Start-Process $appUrl
                    break
                }
            } catch {
                # Server still booting
            }
        }
    } -ArgumentList $healthUrl, $targetUrl | Out-Null
}

Write-Host "  [+] Mode : $Mode" -ForegroundColor Gray
Write-Host "  [+] URL  : $targetUrl" -ForegroundColor White
Write-Host "  [+] Press Ctrl+C in this window to stop Lucifer-LM." -ForegroundColor DarkGray
Write-Host ""

$env:PORT = "$Port"
if ($Mode -eq "prod") {
    & npx next start -H 127.0.0.1 -p $Port
} else {
    & npx next dev -H 127.0.0.1 -p $Port
}
