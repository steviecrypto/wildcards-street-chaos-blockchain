# Vercel settings for Wildcards V21

This file documents the V21 deployment values without replacing the existing V20 `vercel.json`.

In the Vercel project's **Settings → Build and Deployment**, use:

- Framework preset: `Other`
- Install command: `npm install`
- Build command:

  `npx vite build --config vite-newest-v21.config.js && cp dist-newest-v21/index-newest-v21.html dist-newest-v21/index.html && cp -r assets/. dist-newest-v21/assets/`

- Output directory: `dist-newest-v21`

Redeploy after saving those settings. Phantom provider injection requires HTTPS, which Vercel supplies automatically.

