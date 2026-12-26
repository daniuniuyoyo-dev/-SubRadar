param(
    [ValidateSet('win', 'mac', 'linux', '')]
    [string]$Target = '',
    [switch]$NoBuild
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$electron = Join-Path $root 'electron'
$stage = Join-Path $electron 'server-bundle'
$npm = if ($env:OS -eq 'Windows_NT') { 'npm.cmd' } else { 'npm' }

if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item -ItemType Directory -Force -Path $stage | Out-Null
Copy-Item (Join-Path $root 'server.mjs') $stage -Force
Copy-Item (Join-Path $root 'lib') $stage -Recurse -Force
Copy-Item (Join-Path $root 'public') $stage -Recurse -Force
Copy-Item (Join-Path $root 'desktop-src/app.ico') (Join-Path $stage 'app.ico') -Force
Copy-Item (Join-Path $root 'docs/icon.png') (Join-Path $stage 'icon.png') -Force

Push-Location $electron
try {
    Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
    & $npm install --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) { throw 'npm install failed' }
    if (-not $NoBuild) {
        $args = @('run', 'dist', '--', '--publish', 'never')
        if ($Target) { $args += "--$Target" }
        & $npm @args
        if ($LASTEXITCODE -ne 0) { throw 'electron-builder failed' }
    }
} finally {
    Pop-Location
}
