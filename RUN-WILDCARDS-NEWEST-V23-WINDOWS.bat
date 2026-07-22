@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install the current LTS version from https://nodejs.org/
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing Wildcards dependencies. This is required only on the first run.
  call npm install
  if errorlevel 1 (
    echo Installation failed. Check your internet connection and the messages above.
    pause
    exit /b 1
  )
)

echo Starting V23 $WILD campaign-access build on strict port 5213...
start "Wildcards NEWEST V23 Server" /D "%~dp0" cmd /k npx vite --config vite-newest-v23.config.js
timeout /t 4 /nobreak >nul
start "" "http://localhost:5213/index-newest-v23.html?build=newest-v23"

echo Guest: Level 1. Phantom wallet: Levels 1-2. $WILD holder: all 5 levels.
pause

