param(
    [string]$Version = '2.6',
    [string]$NodePath = ''
)

$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$src = Join-Path $root 'desktop-src'
$dist = Join-Path $root 'dist'
$build = Join-Path $src 'build'
$icon = Join-Path $src 'app.ico'
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$fw = Split-Path -Parent $csc

if (-not (Test-Path $icon)) { throw "icon not found: $icon" }
if (-not (Test-Path $csc)) { throw ".NET Framework 4.x compiler not found: $csc" }

if (-not $NodePath) {
    $cmd = Get-Command node -ErrorAction SilentlyContinue
    if (-not $cmd) { throw 'Node.js not found. Install Node.js 18+ or pass -NodePath.' }
    $NodePath = $cmd.Source
}
$NodePath = (& $NodePath -p 'process.execPath').Trim()
$arch = (& $NodePath -p 'process.arch').Trim()
if ($arch -ne 'x64') { throw "Node must be x64, got $arch at $NodePath" }

$sdkCache = Join-Path $src '.webview2-sdk'
$nupkg = Join-Path $src '.webview2.nupkg'
$winForms = Join-Path $sdkCache 'lib\net462\Microsoft.Web.WebView2.WinForms.dll'

if (-not (Test-Path $winForms)) {
    $url = 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg'
    Write-Host 'Downloading WebView2 SDK...'
    $env:WV2_URL = $url
    $env:WV2_OUT = $nupkg
    & $NodePath -e "const fs=require('fs');(async()=>{const r=await fetch(process.env.WV2_URL);if(!r.ok)throw new Error('HTTP '+r.status);fs.writeFileSync(process.env.WV2_OUT,Buffer.from(await r.arrayBuffer()));})().catch(e=>{console.error(e);process.exit(1);});"
    if ($LASTEXITCODE -ne 0) { throw 'Failed to download WebView2 SDK' }
    Remove-Item Env:WV2_URL, Env:WV2_OUT -ErrorAction SilentlyContinue
    if (Test-Path $sdkCache) { Remove-Item $sdkCache -Recurse -Force }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [System.IO.Compression.ZipFile]::ExtractToDirectory($nupkg, $sdkCache)
}

if (-not (Test-Path $winForms)) { throw 'WebView2 SDK extraction failed' }
New-Item -ItemType Directory -Force -Path $dist | Out-Null

if (Test-Path $build) { Remove-Item $build -Recurse -Force }
$ui = Join-Path $build 'ui'
$stage = Join-Path $build 'stage'
New-Item -ItemType Directory -Force -Path $ui, $stage | Out-Null

Copy-Item (Join-Path $sdkCache 'lib\net462\Microsoft.Web.WebView2.Core.dll') $ui -Force
Copy-Item (Join-Path $sdkCache 'lib\net462\Microsoft.Web.WebView2.WinForms.dll') $ui -Force
Copy-Item (Join-Path $sdkCache 'runtimes\win-x64\native\WebView2Loader.dll') $ui -Force

Write-Host 'Building desktop UI...'
$uiArgs = @(
    '/target:winexe', '/platform:x64', '/optimize+', '/codepage:65001',
    "/win32icon:$icon",
    "/out:$(Join-Path $ui 'SubRadar.UI.exe')",
    "/r:$(Join-Path $ui 'Microsoft.Web.WebView2.Core.dll')",
    "/r:$(Join-Path $ui 'Microsoft.Web.WebView2.WinForms.dll')",
    "/r:$(Join-Path $fw 'System.Windows.Forms.dll')",
    "/r:$(Join-Path $fw 'System.Drawing.dll')",
    "/r:$(Join-Path $fw 'System.Net.Http.dll')",
    "/r:$(Join-Path $fw 'System.Core.dll')",
    (Join-Path $src 'DesktopApp.cs')
)
& $csc @uiArgs
if ($LASTEXITCODE -ne 0) { throw 'UI compilation failed' }

Write-Host 'Staging web app...'
Copy-Item (Join-Path $root 'server.mjs') $stage -Force
Copy-Item (Join-Path $root 'lib') $stage -Recurse -Force
Copy-Item (Join-Path $root 'public') $stage -Recurse -Force
Copy-Item (Join-Path $root 'package.json') $stage -Force
Copy-Item (Join-Path $root 'README.md') $stage -Force
Copy-Item (Join-Path $ui '*') $stage -Force

$zip = Join-Path $build 'app-desktop.zip'
Compress-Archive -Path (Join-Path $stage '*') -DestinationPath $zip -Force
Copy-Item $NodePath (Join-Path $build 'node.exe') -Force

Write-Host 'Building single-file launcher...'
$out = Join-Path $dist ("SubRadar-{0}.exe" -f $Version)
if (Test-Path $out) { Remove-Item $out -Force }
$outerArgs = @(
    '/target:winexe', '/platform:x64', '/optimize+', '/codepage:65001',
    "/win32icon:$icon",
    "/out:$out",
    "/resource:$zip,SubRadar.App.zip",
    "/resource:$(Join-Path $build 'node.exe'),SubRadar.Node.exe",
    "/r:$(Join-Path $fw 'System.Windows.Forms.dll')",
    "/r:$(Join-Path $fw 'System.IO.Compression.dll')",
    "/r:$(Join-Path $fw 'System.IO.Compression.FileSystem.dll')",
    "/r:$(Join-Path $fw 'System.Core.dll')",
    (Join-Path $src 'DesktopBootstrap.cs')
)
& $csc @outerArgs
if ($LASTEXITCODE -ne 0) { throw 'Launcher compilation failed' }

Write-Host "Built: $out"
Get-Item $out | Select-Object FullName, Length, LastWriteTime
