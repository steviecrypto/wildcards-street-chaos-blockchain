#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is required. Install the current LTS version from https://nodejs.org/"
  exit 1
fi

if [ ! -d node_modules ]; then
  npm install
fi

echo "Open http://localhost:5211/index-newest-v21.html?build=newest-v21"
exec npx vite --config vite-newest-v21.config.js

