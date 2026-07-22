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

echo Starting V24 verified $WILD address build on strict port 5214...
start "Wildcards NEWEST V24 Server" /D "%~dp0" cmd /k npx vite --config vite-newest-v24.config.js
timeout /t 4 /nobreak >nul
start "" "http://localhost:5214/index-newest-v24.html?build=newest-v24"

echo The wallet screen displays, copies, and verifies the full $WILD mint address.
pause

