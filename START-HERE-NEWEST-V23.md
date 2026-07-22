# Wildcards: Street Chaos — V23 $WILD Access Edition

V23 contains the complete V22/V20 game and adds read-only Solana campaign access.

## Campaign access

- **Guest:** Level 1.
- **Connected Phantom wallet:** Levels 1 and 2.
- **Connected wallet holding any positive amount of `$WILD`:** all five levels.

`$WILD` mint:

`AAgb59GYnUjdMnqC8Kj2NgDv9SZE1Dtjmv4FN9Rnpump`

The game checks holdings with Solana's read-only RPC methods. It never asks the player to sign a transaction, never moves tokens, and never receives private keys. SOL, `$WILD`, and Circle-issued Solana USDC balances appear in the wallet UI.

If the holder lookup is temporarily unavailable, a connected wallet retains two-level access. Guest play is never blocked.

When a player reaches an access boundary, V23 saves the next level locally. Connecting Phantom after Level 1 resumes at Level 2; acquiring `$WILD` after Level 2 resumes at Level 3.

## Run locally

### Windows

1. Extract the ZIP.
2. Install Node.js LTS from <https://nodejs.org/> if necessary.
3. Double-click `RUN-WILDCARDS-NEWEST-V23-WINDOWS.bat`.

### macOS or Linux

Run:

`./RUN-WILDCARDS-NEWEST-V23-MAC-LINUX.sh`

The local address is <http://localhost:5213/index-newest-v23.html>.

## Vercel

Use the exact project settings in `VERCEL-V23-SETTINGS.md` and redeploy.

