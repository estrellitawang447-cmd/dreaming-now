$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$localTemp = Join-Path $projectRoot ".tmp"
$ollamaExe = Join-Path $projectRoot "tools\ollama-windows\ollama.exe"

if (-not (Test-Path -LiteralPath $ollamaExe)) {
  throw "Ollama is not installed in this project. Run .\Setup-Ollama.ps1 first."
}

New-Item -ItemType Directory -Force -Path $localTemp | Out-Null
$env:TEMP = $localTemp
$env:TMP = $localTemp
$env:OLLAMA_MODELS = Join-Path $projectRoot "models\ollama"
$env:OLLAMA_LOAD_TIMEOUT = "15m"
$env:OLLAMA_KEEP_ALIVE = "30m"
$env:OLLAMA_CONTEXT_LENGTH = "8192"
$env:OLLAMA_NO_CLOUD = "true"
$env:OLLAMA_LLM_LIBRARY = "cuda_v12"

Write-Host "Ollama models: $env:OLLAMA_MODELS"
& $ollamaExe serve
