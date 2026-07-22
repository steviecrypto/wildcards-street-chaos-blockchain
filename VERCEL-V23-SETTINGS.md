# Vercel settings for Wildcards V23

These settings deploy V23 without overwriting an earlier Vercel configuration file.

In **Vercel → Project → Settings → Build and Deployment**, use:

- Framework preset: `Other`
- Install command: `npm install`
- Build command:

  `npx vite build --config vite-newest-v23.config.js && cp dist-newest-v23/index-newest-v23.html dist-newest-v23/index.html && cp -r assets/. dist-newest-v23/assets/`

- Output directory: `dist-newest-v23`

Then redeploy.

The two read-only endpoints in `api/` are deployed as Vercel functions. They query mainnet SOL, `$WILD`, and official Solana USDC balances without asking for wallet signatures.

## Optional production RPC

The endpoints default to Solana's public mainnet RPC. For heavier traffic, add this server-side Vercel environment variable:

- Name: `SOLANA_RPC_URL`
- Value: your production Solana mainnet RPC HTTPS URL

Do not name it `VITE_SOLANA_RPC_URL`; variables beginning with `VITE_` are exposed to browser code.

