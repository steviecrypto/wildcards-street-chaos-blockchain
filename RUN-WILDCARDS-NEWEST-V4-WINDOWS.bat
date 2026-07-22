@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed.
  echo Install the current LTS version from https://nodejs.org/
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

echo Starting the confirmed newest build on strict port 5194...
start "Wildcards NEWEST V4 Server" /D "%~dp0" cmd /k npx vite --config vite-newest-v4.config.js
timeout /t 4 /nobreak >nul
start "" "http://localhost:5194/index-newest-v4.html?build=newest-v4"

echo Confirm that the title and HUD say NEWEST V4 and BULLY V3 ACTIVE.
echo If the server reports port 5194 is occupied, close the older server window first.
pause
