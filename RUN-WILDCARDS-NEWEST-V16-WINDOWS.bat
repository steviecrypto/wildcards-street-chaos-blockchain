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

echo Starting V16 Road Intro and Taco Cut-In on strict port 5206...
start "Wildcards NEWEST V16 Server" /D "%~dp0" cmd /k npx vite --config vite-newest-v16.config.js
timeout /t 4 /nobreak >nul
start "" "http://localhost:5206/index-newest-v16.html?build=newest-v16"

echo Confirm the road intro plays and the title and HUD say NEWEST V16.
pause

