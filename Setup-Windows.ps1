$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$platformName = "windows-$([System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture.ToString().ToLowerInvariant())"
$platformRoot = Join-Path $projectRoot ".dev-platform\$platformName"
$markerPath = Join-Path $projectRoot ".dev-platform\active-platform.txt"
$activeModules = Join-Path $projectRoot "node_modules"

function Move-PlatformDependencies {
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $markerPath), $platformRoot | Out-Null
  $previousPlatform = if (Test-Path -LiteralPath $markerPath) {
    (Get-Content -LiteralPath $markerPath -Raw).Trim()
  } elseif (Test-Path -LiteralPath (Join-Path $activeModules "@esbuild\darwin-arm64")) {
    "macos-arm64"
  } elseif (Test-Path -LiteralPath (Join-Path $activeModules "@esbuild\darwin-x64")) {
    "macos-x64"
  } else { "" }

  if ($previousPlatform -and $previousPlatform -ne $platformName -and (Test-Path -LiteralPath $activeModules)) {
    if ($previousPlatform -notmatch '^[a-z0-9-]+$') {
      throw "Invalid platform marker: $previousPlatform"
    }
    $previousRoot = Join-Path $projectRoot ".dev-platform\$previousPlatform"
    $previousModules = Join-Path $previousRoot "node_modules"
    New-Item -ItemType Directory -Force -Path $previousRoot | Out-Null
    if (Test-Path -LiteralPath $previousModules) {
      throw "The saved dependency slot already exists: $previousModules. Remove only that stale slot after checking it, then retry."
    }
    Move-Item -LiteralPath $activeModules -Destination $previousModules
  }

  $savedModules = Join-Path $platformRoot "node_modules"
  if (-not (Test-Path -LiteralPath $activeModules) -and (Test-Path -LiteralPath $savedModules)) {
    Move-Item -LiteralPath $savedModules -Destination $activeModules
  }

  Set-Content -LiteralPath $markerPath -Value $platformName -Encoding ascii
}

Set-Location $projectRoot
Move-PlatformDependencies

$env:DREAMING_PLATFORM_STATE_ROOT = ".dev-platform/$platformName"
$env:TEMP = Join-Path $platformRoot "tmp"
$env:TMP = $env:TEMP
$env:NPM_CONFIG_CACHE = Join-Path $platformRoot "npm-cache"
$env:COREPACK_HOME = Join-Path $platformRoot "corepack"
$storePath = Join-Path $platformRoot "pnpm-store"
New-Item -ItemType Directory -Force -Path $env:TEMP, $env:NPM_CONFIG_CACHE, $env:COREPACK_HOME, $storePath | Out-Null

$nodeVersion = [version]((node --version).TrimStart('v'))
if ($nodeVersion -lt [version]'22.13.0') {
  throw "Node.js 22.13.0 or newer is required. Current version: $nodeVersion"
}

$corepack = (Get-Command corepack.cmd -ErrorAction Stop).Source
& $corepack pnpm install --frozen-lockfile --store-dir $storePath
if ($LASTEXITCODE -ne 0) { throw "pnpm install failed with exit code $LASTEXITCODE" }

git config core.autocrlf false
git config core.filemode false

Write-Host "Windows development environment is ready: $platformName"
Write-Host "Start the game with .\Start-Game.ps1"
