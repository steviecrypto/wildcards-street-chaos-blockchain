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

echo Starting V14 complete campaign flow on strict port 5204...
start "Wildcards NEWEST V14 Server" /D "%~dp0" cmd /k npx vite --config vite-newest-v14.config.js
timeout /t 4 /nobreak >nul
start "" "http://localhost:5204/index-newest-v14.html?build=newest-v14"

echo Confirm that the title and HUD say NEWEST V14.
pause

