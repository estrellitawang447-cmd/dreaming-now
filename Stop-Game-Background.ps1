$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$runtimeRoot = Join-Path $projectRoot ".runtime"
$supervisorPidPath = Join-Path $runtimeRoot "game-supervisor.pid"
$serverPidPath = Join-Path $runtimeRoot "game-server.pid"

function Stop-RecordedProcess {
  param(
    [string]$PidPath,
    [string]$ExpectedCommand
  )

  if (-not (Test-Path -LiteralPath $PidPath)) {
    return
  }

  $recordedPid = 0
  if (-not [int]::TryParse((Get-Content -LiteralPath $PidPath -Raw).Trim(), [ref]$recordedPid)) {
    return
  }

  $processInfo = Get-CimInstance Win32_Process -Filter "ProcessId = $recordedPid" -ErrorAction SilentlyContinue
  if ($processInfo -and $processInfo.CommandLine -like "*$ExpectedCommand*") {
    Stop-Process -Id $recordedPid -Force -ErrorAction SilentlyContinue
  }
}

# Stop the supervisor first. Otherwise it can observe the server exit and
# immediately spawn a replacement before the supervisor itself is stopped.
Stop-RecordedProcess -PidPath $supervisorPidPath -ExpectedCommand "Keep-Game-Running.ps1"
Stop-RecordedProcess -PidPath $serverPidPath -ExpectedCommand "vinext"

Remove-Item -LiteralPath $supervisorPidPath, $serverPidPath, (Join-Path $runtimeRoot "game-supervisor.heartbeat") -Force -ErrorAction SilentlyContinue

Write-Host "Dreaming Now background server stopped."
