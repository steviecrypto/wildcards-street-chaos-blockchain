# Publishing Wildcards: Street Chaos Seeker to the Solana dApp Store

The Seeker branch already ships the game as an installable PWA with Mobile
Wallet Adapter. The dApp Store additionally requires a **release-signed APK**,
so the same web build is wrapped in a Trusted Web Activity (TWA).

Why a TWA and not a webview wrapper: a TWA runs the site in real Chrome, so
`@solana-mobile/wallet-standard-mobile` reaches Seed Vault exactly as it does in
the browser. A plain webview does not get that.

## What is already done

- `store/icon-512.png` — 512x512 listing icon
- `store/banner-1200x600.png` — 1200x600 banner
- `store/screenshots/*.png` — five real 1920x1080 captures
- `android/build-apk.sh` — TWA build script
- `public/.well-known/assetlinks.json` — placeholder, needs your fingerprint
- Bubblewrap is installed and pointed at the JDK 21 and Android SDK on this
  machine

## What only you can do

These involve secrets or funds, so they are yours:

1. **Create the signing keystore** (has a password, and is your app identity):

   ```
   "/c/Program Files/Android/Android Studio/jbr/bin/keytool" -genkeypair -v \
     -keystore android/seeker-release.keystore -alias seeker \
     -keyalg RSA -keysize 2048 -validity 10000
   ```

   It must be a **new key used only for the dApp Store** — an APK signed with an
   existing Google Play key is rejected. Back it up; losing it means no updates.
   It is gitignored and must never be committed.

2. **Fund a publishing keypair with SOL** — the listing is minted as NFTs.

## Steps

1. Deploy the Seeker branch to Vercel and note the HTTPS URL.
2. Create the keystore (above).
3. Build the APK:

   ```
   ./android/build-apk.sh https://your-seeker-app.vercel.app
   ```

4. Print the signing fingerprint:

   ```
   bubblewrap fingerprint list
   ```

5. Paste the SHA-256 into `public/.well-known/assetlinks.json`, set
   `package_name` to match the APK, then redeploy. This is what removes the
   Chrome URL bar — without it the game still runs but shows an address bar.
6. Install the APK on the Seeker and confirm: no URL bar, wallet connects
   through Seed Vault, touch controls and audio work.
7. Publish with the dApp Store CLI (`@solana-mobile/dapp-store-cli`): mint the
   publisher, app, and release NFTs, then submit. See
   <https://docs.solanamobile.com/dapp-publishing/prepare>.

## Store listing details

- **Name:** Wildcards: Street Chaos Seeker
- **Short name:** Chaos Seeker
- **Category:** games
- **Description:** A Solana-powered pixel-art beat-'em-up. Play free as a
  guest, connect a wallet for more levels, or hold $WILD for the full campaign.

## Notes

- The APK is only a shell around the deployed site, so shipping a game update
  is just a Vercel deploy — no new APK unless the shell itself changes.
- Keep the `applicationId` stable across releases or the store treats it as a
  different app.
