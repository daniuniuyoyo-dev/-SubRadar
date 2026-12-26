param(
    [string]$Version = '2.6'
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$android = Join-Path $root 'android'
$project = Join-Path $android 'www\nodejs-project'
$dist = Join-Path $root 'dist'
$isWindows = $env:OS -eq 'Windows_NT'
$npm = if ($isWindows) { 'npm.cmd' } else { 'npm' }
$npx = if ($isWindows) { 'npx.cmd' } else { 'npx' }

if (-not $env:ANDROID_HOME -and -not $env:ANDROID_SDK_ROOT) {
    throw 'Android SDK not found. Set ANDROID_HOME or ANDROID_SDK_ROOT first.'
}
if (-not (Get-Command java -ErrorAction SilentlyContinue)) {
    throw 'Java 17 is required on PATH.'
}

New-Item -ItemType Directory -Force -Path $project, $dist | Out-Null
Copy-Item (Join-Path $root 'server.mjs') $project -Force
foreach ($dir in @('lib', 'public')) {
    $target = Join-Path $project $dir
    if (Test-Path $target) { Remove-Item $target -Recurse -Force }
    Copy-Item (Join-Path $root $dir) $target -Recurse -Force
}

Push-Location $android
try {
    Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
    & $npm install --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) { throw 'npm install failed' }

    if (-not (Test-Path 'platforms/android')) {
        & $npx cordova platform add android@12.0.1
        if ($LASTEXITCODE -ne 0) { throw 'cordova platform add failed' }
    }

    $plugins = (& $npx cordova plugin list) -join "`n"
    if ($plugins -notmatch 'nodejs-mobile-cordova') {
        & $npx cordova plugin add '@red-mobile/nodejs-mobile-cordova@3.4.2'
        if ($LASTEXITCODE -ne 0) { throw 'nodejs-mobile plugin install failed' }
    }
    if ($plugins -notmatch 'cordova-plugin-inappbrowser') {
        & $npx cordova plugin add 'cordova-plugin-inappbrowser@7.0.0'
        if ($LASTEXITCODE -ne 0) { throw 'inappbrowser plugin install failed' }
    }
    if ($plugins -notmatch 'subradar-cookie') {
        & $npx cordova plugin add './cordova-plugins/subradar-cookie'
        if ($LASTEXITCODE -ne 0) { throw 'subradar-cookie plugin install failed' }
    }

    $pluginGradle = Join-Path $android 'plugins/@red-mobile/nodejs-mobile-cordova/src/android/build.gradle'
    if (Test-Path $pluginGradle) {
        $text = [System.IO.File]::ReadAllText($pluginGradle)
        if ($text -match 'jcenter\(\)') {
            $text = $text -replace 'jcenter\(\)', 'mavenCentral()'
            $utf8 = New-Object System.Text.UTF8Encoding($false)
            [System.IO.File]::WriteAllText($pluginGradle, $text, $utf8)
        }
    }

    $env:NODEJS_MOBILE_BUILD_NATIVE_MODULES = '0'
    & $npx cordova build android --debug
    if ($LASTEXITCODE -ne 0) { throw 'cordova android build failed' }

    $apk = Join-Path $android 'platforms/android/app/build/outputs/apk/debug/app-debug.apk'
    if (-not (Test-Path $apk)) { throw "APK not found: $apk" }
    $out = Join-Path $dist ("SubRadar-{0}-android.apk" -f $Version)
    Copy-Item $apk $out -Force
    Write-Host "Built: $out"
    Get-Item $out | Select-Object FullName, Length
} finally {
    Pop-Location
}
