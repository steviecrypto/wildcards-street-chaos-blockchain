# Vercel settings for Wildcards V24

In **Vercel → Project → Settings → Build and Deployment**, use:

- Framework preset: `Other`
- Install command: `npm install`
- Build command:

  `npx vite build --config vite-newest-v24.config.js && cp dist-newest-v24/index-newest-v24.html dist-newest-v24/index.html && cp -r assets/. dist-newest-v24/assets/`

- Output directory: `dist-newest-v24`

Then redeploy. The existing V23 read-only Solana functions remain in `api/` and are included by Vercel.

Optional server-only production RPC environment variable:

- `SOLANA_RPC_URL`: your Solana mainnet RPC HTTPS URL.

