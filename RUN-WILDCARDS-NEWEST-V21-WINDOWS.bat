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

echo Starting V21 optional Solana and Phantom wallet build on strict port 5211...
start "Wildcards NEWEST V21 Server" /D "%~dp0" cmd /k npx vite --config vite-newest-v21.config.js
timeout /t 4 /nobreak >nul
start "" "http://localhost:5211/index-newest-v21.html?build=newest-v21"

echo Choose PLAY AS GUEST or CONNECT PHANTOM on the title screen.
pause

