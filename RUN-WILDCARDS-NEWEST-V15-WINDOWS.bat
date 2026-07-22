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

echo Starting V15 Taco Power on strict port 5205...
start "Wildcards NEWEST V15 Server" /D "%~dp0" cmd /k npx vite --config vite-newest-v15.config.js
timeout /t 4 /nobreak >nul
start "" "http://localhost:5205/index-newest-v15.html?build=newest-v15"

echo Confirm that the title and HUD say NEWEST V15.
pause

