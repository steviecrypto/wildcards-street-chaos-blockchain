@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed.
  echo Install the current LTS version from https://nodejs.org/
  echo Then restart Windows or reopen this folder and run this file again.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing Wildcards dependencies. This is required only on the first run.
  call npm install
  if errorlevel 1 (
    echo Installation failed. Check the messages above and your internet connection.
    pause
    exit /b 1
  )
)

echo Starting Wildcards: Street Chaos V3...
start "Wildcards V3 Server" /D "%~dp0" cmd /k npx vite --config vite-toronto-v3.config.js
timeout /t 4 /nobreak >nul
start "" "http://localhost:5174/index-toronto-v3.html"

echo The game has opened in your browser.
echo Keep the Wildcards V3 Server window open while playing.
echo Close that server window when finished.
pause
