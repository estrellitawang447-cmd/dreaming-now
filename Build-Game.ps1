$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$localTemp = Join-Path $projectRoot ".tmp"
$vinext = Join-Path $projectRoot "node_modules\.bin\vinext.cmd"
$platformName = "windows-$([System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture.ToString().ToLowerInvariant())"
$activePlatformPath = Join-Path $projectRoot ".dev-platform\active-platform.txt"

if ((Test-Path -LiteralPath $activePlatformPath) -and
    ((Get-Content -LiteralPath $activePlatformPath -Raw).Trim() -ne $platformName)) {
  throw "The active dependencies belong to another platform. Run .\Setup-Windows.ps1 first."
}

if (-not (Test-Path -LiteralPath $vinext)) {
  throw "Windows dependencies are missing. Run pnpm install --offline --trust-lockfile first."
}

New-Item -ItemType Directory -Force -Path $localTemp | Out-Null
$env:TEMP = $localTemp
$env:TMP = $localTemp
$env:DREAMING_PLATFORM_STATE_ROOT = ".dev-platform/$platformName"
Set-Location $projectRoot

& $vinext build
