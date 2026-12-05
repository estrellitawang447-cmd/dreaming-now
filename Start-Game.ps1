$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$localTemp = Join-Path $projectRoot ".tmp"
$vinext = Join-Path $projectRoot "node_modules\.bin\vinext.cmd"
$supervisorPidPath = Join-Path $projectRoot ".runtime\game-supervisor.pid"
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

if (Test-Path -LiteralPath $supervisorPidPath) {
  $storedPid = 0
  if ([int]::TryParse((Get-Content -LiteralPath $supervisorPidPath -Raw).Trim(), [ref]$storedPid) -and
      (Get-Process -Id $storedPid -ErrorAction SilentlyContinue)) {
    Write-Host "Dreaming Now is already running in the background at http://localhost:3002/."
    exit 0
  }
}

Write-Host "Starting Dreaming Now at http://localhost:3002/"
& $vinext dev --port 3002
