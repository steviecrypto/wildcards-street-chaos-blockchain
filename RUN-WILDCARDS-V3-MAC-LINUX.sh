#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed. Install the current LTS release from https://nodejs.org/"
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "Installing Wildcards dependencies. This is required only on the first run."
  npm install
fi

echo "Starting Wildcards: Street Chaos V3"
echo "Open http://localhost:5174/index-toronto-v3.html in your browser."
npx vite --config vite-toronto-v3.config.js
