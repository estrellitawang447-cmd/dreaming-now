$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$localTemp = Join-Path $projectRoot ".tmp"
$archivePath = Join-Path $localTemp "ollama-windows-amd64.zip"
$installPath = Join-Path $projectRoot "tools\ollama-windows"
$downloadUrl = "https://github.com/ollama/ollama/releases/download/v0.33.3/ollama-windows-amd64.zip"
$expectedSha256 = "52cb36a62e7e501f61514f60212dec7117b6c098811357585e02fffe32d2fcd7"

New-Item -ItemType Directory -Force -Path $localTemp | Out-Null
New-Item -ItemType Directory -Force -Path $installPath | Out-Null
$env:TEMP = $localTemp
$env:TMP = $localTemp

if ((Test-Path -LiteralPath $archivePath) -and
    ((Get-FileHash -Algorithm SHA256 $archivePath).Hash.ToLowerInvariant() -eq $expectedSha256)) {
  Write-Host "Using the verified Ollama archive already stored on E:."
} else {
  Write-Host "Downloading Ollama to E: with resume support..."
  & curl.exe -4 -L --fail --retry 20 --retry-all-errors --retry-delay 3 --connect-timeout 30 --continue-at - --output $archivePath $downloadUrl
  if ($LASTEXITCODE -ne 0) {
    throw "Ollama download failed. Run this script again to resume the E: drive download."
  }
}

$actualSha256 = (Get-FileHash -Algorithm SHA256 $archivePath).Hash.ToLowerInvariant()
if ($actualSha256 -ne $expectedSha256) {
  throw "Ollama archive checksum mismatch. Expected $expectedSha256 but got $actualSha256."
}

Write-Host "Checksum verified. Extracting Ollama inside the project..."
Expand-Archive -LiteralPath $archivePath -DestinationPath $installPath -Force

$ollamaExe = Join-Path $installPath "ollama.exe"
if (-not (Test-Path -LiteralPath $ollamaExe)) {
  throw "Extraction finished but ollama.exe was not found at $ollamaExe."
}

& $ollamaExe --version
Write-Host "Ollama is ready. Start it with .\Start-Ollama.ps1"
