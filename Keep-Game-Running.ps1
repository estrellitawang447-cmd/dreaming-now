$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$runtimeRoot = Join-Path $projectRoot ".runtime"
$localTemp = Join-Path $projectRoot ".tmp"
$vinextCli = Join-Path $projectRoot "node_modules\vinext\dist\cli.js"
$supervisorPidPath = Join-Path $runtimeRoot "game-supervisor.pid"
$serverPidPath = Join-Path $runtimeRoot "game-server.pid"
$heartbeatPath = Join-Path $runtimeRoot "game-supervisor.heartbeat"
$stdoutPath = Join-Path $runtimeRoot "game-server.log"
$stderrPath = Join-Path $runtimeRoot "game-server-error.log"
$platformName = "windows-$([System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture.ToString().ToLowerInvariant())"
$activePlatformPath = Join-Path $projectRoot ".dev-platform\active-platform.txt"

function Get-LiveProcessFromPidFile {
  param([string]$Path)

  if (-not (Test-Path -LiteralPath $Path)) {
    return $null
  }

  $storedPid = 0
  if (-not [int]::TryParse((Get-Content -LiteralPath $Path -Raw).Trim(), [ref]$storedPid)) {
    return $null
  }

  return Get-Process -Id $storedPid -ErrorAction SilentlyContinue
}

New-Item -ItemType Directory -Force -Path $runtimeRoot, $localTemp | Out-Null
$activePlatform = if (Test-Path -LiteralPath $activePlatformPath) {
  (Get-Content -LiteralPath $activePlatformPath -Raw).Trim()
} else { "" }
if ($activePlatform -and $activePlatform -ne $platformName) {
  throw "The active dependencies belong to another platform. Run .\Setup-Windows.ps1 first."
}
$env:TEMP = $localTemp
$env:TMP = $localTemp
$env:DREAMING_PLATFORM_STATE_ROOT = ".dev-platform/$platformName"
$env:NPM_CONFIG_CACHE = Join-Path $projectRoot ".npm-cache"
$env:PNPM_HOME = Join-Path $projectRoot ".pnpm-home"

if (-not (Test-Path -LiteralPath $vinextCli)) {
  throw "Windows dependencies are missing. Run pnpm install --offline --trust-lockfile first."
}

$existingSupervisor = Get-LiveProcessFromPidFile -Path $supervisorPidPath
if ($existingSupervisor) {
  Write-Host "Dreaming Now background server is already supervised (PID $($existingSupervisor.Id))."
  exit 0
}

# Old PID and heartbeat files can survive a forced reboot or an app crash.
# Removing only those stale runtime markers prevents duplicate supervisors.
Remove-Item -LiteralPath $supervisorPidPath, $serverPidPath, $heartbeatPath -Force -ErrorAction SilentlyContinue

$nodePath = (Get-Command node.exe -ErrorAction Stop).Source
Set-Content -LiteralPath $supervisorPidPath -Value $PID -Encoding ascii

try {
  while ($true) {
    Set-Content -LiteralPath $heartbeatPath -Value ([DateTime]::Now.ToString("O")) -Encoding ascii

    $server = Start-Process -FilePath $nodePath `
      -ArgumentList @($vinextCli, "dev", "--port", "3002") `
      -WorkingDirectory $projectRoot `
      -WindowStyle Hidden `
      -RedirectStandardOutput $stdoutPath `
      -RedirectStandardError $stderrPath `
      -PassThru
    Set-Content -LiteralPath $serverPidPath -Value $server.Id -Encoding ascii

    while (-not $server.HasExited) {
      Set-Content -LiteralPath $heartbeatPath -Value ([DateTime]::Now.ToString("O")) -Encoding ascii
      Start-Sleep -Seconds 5
      $server.Refresh()
    }

    Remove-Item -LiteralPath $serverPidPath -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
  }
} finally {
  Remove-Item -LiteralPath $supervisorPidPath, $serverPidPath, $heartbeatPath -Force -ErrorAction SilentlyContinue
}
