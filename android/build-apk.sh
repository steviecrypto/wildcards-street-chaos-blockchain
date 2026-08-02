#!/usr/bin/env bash
# Build the Wildcards: Street Chaos Seeker APK as a Trusted Web Activity.
#
# A TWA runs the deployed PWA inside real Chrome, which is what lets the Solana
# Mobile Wallet Adapter reach Seed Vault exactly as it does in the browser. A
# webview wrapper does not get that for free, which is why we use a TWA.
#
# Prerequisites, all already present on this machine except the keystore:
#   - JDK 21          (bundled with Android Studio)
#   - Android SDK     (build-tools + platform installed)
#   - bubblewrap CLI  (npm i -g @bubblewrap/cli)
#   - a signing keystore YOU create (see step 1 - never commit it)
#
# Usage:  ./build-apk.sh https://your-seeker-app.vercel.app
set -euo pipefail

SITE_URL="${1:-}"
if [ -z "$SITE_URL" ]; then
  echo "usage: $0 https://your-seeker-app.vercel.app" >&2
  exit 1
fi

HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"

echo "==> 1. Checking for a signing keystore"
if [ ! -f "$HERE/seeker-release.keystore" ]; then
  cat <<'MSG'
No signing keystore found.

Create one yourself (it is your app identity and has a password, so it must not
be generated or stored by anyone else). Run this and pick your own passwords:

  "/c/Program Files/Android/Android Studio/jbr/bin/keytool" -genkeypair \
    -v -keystore seeker-release.keystore -alias seeker \
    -keyalg RSA -keysize 2048 -validity 10000

IMPORTANT for the Solana dApp Store: this key must be new and used only for the
dApp Store. An APK signed with an existing Google Play key is rejected.

Back the file up somewhere safe - losing it means you cannot ship updates.
MSG
  exit 1
fi

echo "==> 2. Generating the TWA project from the live manifest"
bubblewrap init --manifest "${SITE_URL%/}/manifest.webmanifest" --directory "$HERE/twa"

echo "==> 3. Building the release APK"
cd "$HERE/twa"
bubblewrap build

echo
echo "Done. Signed APK: $HERE/twa/app-release-signed.apk"
echo
echo "Next: print the fingerprint and publish assetlinks so Chrome hides the URL bar:"
echo "  bubblewrap fingerprint list"
echo "Then copy the SHA-256 into public/.well-known/assetlinks.json, redeploy, and reinstall."
