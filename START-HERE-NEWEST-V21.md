# Wildcards: Street Chaos — V21 Solana Wallet Edition

V21 contains the complete V20 game and adds optional Phantom wallet identity. Wallet use is never required.

## Player choices

- **Play as Guest:** immediate access to the complete game without a wallet.
- **Connect Phantom:** asks permission to share the player's public Solana address, then displays a shortened address on the fighter-select and gameplay screens.

The game never receives a private key. This release creates no transactions, charges no network fees, and does not transfer SOL, tokens, or NFTs.

## Controls on the wallet screen

- `Up` / `Down`: select Guest or Phantom.
- `Enter` / `Space`: confirm the selected option.
- `G`: immediately play as Guest.
- `P`: connect or continue with Phantom.
- `X`: disconnect the wallet.

Mouse and touchscreen users can select either large button directly.

## Run locally on Windows

1. Extract the complete ZIP.
2. Install Node.js LTS from <https://nodejs.org/> if necessary.
3. Double-click `RUN-WILDCARDS-NEWEST-V21-WINDOWS.bat`.
4. Confirm the opening screen says `NEWEST V21 • SOLANA WALLET EDITION`.

V21 uses strict local port `5211`. Phantom works on Vercel HTTPS, localhost, and `127.0.0.1`.

## Deploy the V21 build on Vercel

Use the exact project settings in `VERCEL-V21-SETTINGS.md`, then redeploy.

## Before enabling blockchain rewards

The following values intentionally remain unset in `src/config/solanaV21.js`:

- `$WILD` token mint address.
- Reward-program address or distribution method.
- Reward limits and anti-bot rules.

Those must be supplied and tested before any transaction button is enabled. Start reward testing on Solana devnet even if the final token is on mainnet.

