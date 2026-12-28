<#
.SYNOPSIS
    Lucifer-LM — Windows PowerShell Uninstaller

.DESCRIPTION
    Cleanly removes Windows shortcuts, stops a running Lucifer-LM server on
    the target port, and optionally removes Docker containers/volumes,
    build files (.next, node_modules), and .env.

.PARAMETER Port
    Port to check for a running Lucifer-LM Node.js process (default: 3000).

.PARAMETER RemoveDockerData
    Also stops the Docker PostgreSQL container and deletes its volume (DESTROYS DB DATA).

.PARAMETER RemoveBuildFiles
    Also removes .next, node_modules, and .env from the project directory.

.EXAMPLE
    .\uninstall.ps1

.EXAMPLE
    .\uninstall.ps1 -RemoveDockerData -RemoveBuildFiles
#>

[CmdletBinding()]
param(
    [int]$Port = 3000,
    [switch]$RemoveDockerData,
    [switch]$RemoveBuildFiles
)

$ErrorActionPreference = "Continue"

$projectRoot = $PSScriptRoot
if ([string]::IsNullOrWhiteSpace($projectRoot)) {
    $projectRoot = (Get-Location).Path
}
Set-Location $projectRoot

Write-Host ""
Write-Host "  ================================================================" -ForegroundColor DarkGray
Write-Host "                 LUCIFER-LM  |  SEVER THE SEAL                    " -ForegroundColor White
Write-Host "                   Windows PowerShell Uninstaller                 " -ForegroundColor Gray
Write-Host "  ================================================================" -ForegroundColor DarkGray
Write-Host ""

# 1. Stop any Node process listening on $Port
Write-Host "  [1/4] Checking for running Lucifer-LM server on port $Port..." -ForegroundColor White
try {
    $conns = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    if ($conns) {
        foreach ($c in $conns) {
            $proc = Get-Process -Id $c.OwningProcess -ErrorAction SilentlyContinue
            if ($proc -and $proc.ProcessName -match 'node') {
                Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
                Write-Host "      [OK] Stopped Node.js process (PID $($proc.Id)) on port $Port." -ForegroundColor White
            }
        }
    } else {
        Write-Host "      [+] No active listener found on port $Port." -ForegroundColor Gray
    }
} catch {
    Write-Host "      [!] Could not inspect TCP ports (non-fatal)." -ForegroundColor Yellow
}

# 2. Remove Desktop & Start Menu shortcuts
Write-Host "  [2/4] Removing Windows shortcuts..." -ForegroundColor White
$desktopLink = Join-Path ([Environment]::GetFolderPath("Desktop")) "Lucifer-LM.lnk"
if (Test-Path $desktopLink) {
    Remove-Item -Path $desktopLink -Force
    Write-Host "      [OK] Removed Desktop shortcut." -ForegroundColor White
} else {
    Write-Host "      [+] No Desktop shortcut found." -ForegroundColor Gray
}

$startMenuDir = Join-Path ([Environment]::GetFolderPath("Programs")) "Lucifer-LM"
if (Test-Path $startMenuDir) {
    Remove-Item -Path $startMenuDir -Recurse -Force
    Write-Host "      [OK] Removed Start Menu folder." -ForegroundColor White
} else {
    Write-Host "      [+] No Start Menu shortcut found." -ForegroundColor Gray
}

# 3. Docker PostgreSQL container
Write-Host "  [3/4] Checking Docker PostgreSQL container..." -ForegroundColor White
$dockerCmd = Get-Command docker -ErrorAction SilentlyContinue
if ($null -ne $dockerCmd -and (Test-Path (Join-Path $projectRoot "docker-compose.yml"))) {
    $doDocker = $RemoveDockerData.IsPresent
    if (-not $doDocker) {
        $ans = Read-Host "      Stop and DELETE the Docker PostgreSQL container & saved database data? [y/N]"
        if ($ans -match '^[Yy]') { $doDocker = $true }
    }
    if ($doDocker) {
        & docker compose down -v
        Write-Host "      [OK] Docker container and database volume removed." -ForegroundColor White
    } else {
        $stopOnly = Read-Host "      Stop the Docker container while KEEPING database data? [y/N]"
        if ($stopOnly -match '^[Yy]') {
            & docker compose down
            Write-Host "      [OK] Docker container stopped (data volume preserved)." -ForegroundColor White
        } else {
            Write-Host "      [+] Left Docker container untouched." -ForegroundColor Gray
        }
    }
} else {
    Write-Host "      [+] Docker not detected or docker-compose.yml absent." -ForegroundColor Gray
}

# 4. Build files & .env
Write-Host "  [4/4] Cleaning local build artifacts..." -ForegroundColor White
$doClean = $RemoveBuildFiles.IsPresent
if (-not $doClean) {
    $ans2 = Read-Host "      Remove node_modules, .next, and .env from this folder? [y/N]"
    if ($ans2 -match '^[Yy]') { $doClean = $true }
}

if ($doClean) {
    foreach ($rel in @(".next", "node_modules", ".env")) {
        $full = Join-Path $projectRoot $rel
        if (Test-Path $full) {
            Remove-Item -Path $full -Recurse -Force
            Write-Host "      [OK] Removed $rel" -ForegroundColor White
        }
    }
} else {
    Write-Host "      [+] Kept local project files." -ForegroundColor Gray
}

Write-Host ""
Write-Host "  [OK] Uninstall complete. You may now delete the project folder manually if desired." -ForegroundColor White
Write-Host ""
