@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js not found. Install Node.js 18+ from https://nodejs.org/
  pause
  exit /b 1
)

start "SubRadar Server" node server.mjs
timeout /t 2 >nul
start "" "http://127.0.0.1:4317"
echo.
echo SubRadar is running at http://127.0.0.1:4317
echo Close the "SubRadar Server" window to stop it.
echo.
