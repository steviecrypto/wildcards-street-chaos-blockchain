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

echo Starting V6 with the full regular-foe atlas on strict port 5196...
start "Wildcards NEWEST V6 Server" /D "%~dp0" cmd /k npx vite --config vite-newest-v6.config.js
timeout /t 4 /nobreak >nul
start "" "http://localhost:5196/index-newest-v6.html?build=newest-v6"

echo Confirm that the title and HUD say NEWEST V6.
pause
