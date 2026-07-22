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

echo Starting V13 with Hemi's forward-walk correction on strict port 5203...
start "Wildcards NEWEST V13 Server" /D "%~dp0" cmd /k npx vite --config vite-newest-v13.config.js
timeout /t 4 /nobreak >nul
start "" "http://localhost:5203/index-newest-v13.html?build=newest-v13"

echo Confirm that the title and HUD say NEWEST V13.
pause
