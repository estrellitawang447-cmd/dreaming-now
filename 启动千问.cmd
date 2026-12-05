@echo off
cd /d "%~dp0"
curl.exe --silent --fail --max-time 3 http://127.0.0.1:11434/api/tags >nul 2>&1 && exit /b 0
start "Ollama - Local Qwen" /min powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start-Ollama.ps1"
