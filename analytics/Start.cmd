@echo off
powershell.exe -NoProfile -STA -File "%~dp0Portfolio.ps1"
if errorlevel 1 pause
