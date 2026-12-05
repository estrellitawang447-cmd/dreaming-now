@echo off
cd /d "%~dp0"
start "Dreaming Now" /min powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Keep-Game-Running.ps1"
