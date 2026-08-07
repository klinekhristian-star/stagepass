# Stagepass

Live music streaming platform for U.S. clubs — viewer front-end and venue streaming console.

## Stack

- React 19 + TypeScript + Vite 8
- TanStack Start / Router
- Tailwind CSS v4
- Better Auth (Google / X)
- Nitro → Vercel adapter
- hls.js for adaptive live playback

## Scripts

```bash
npm install
npm run dev      # 0.0.0.0:8080
npm run build    # production (Vercel output)
npm run typecheck
```

## Deploy on Vercel

1. Import this repo in [Vercel](https://vercel.com/new)
2. Framework preset: **Other** (Nitro emits `.vercel/output` on `npm run build`)
3. Build command: `npm run build`
4. Output: leave default (Nitro prebuilt Vercel output)
5. Set env vars (recommended for production):
   - `DATABASE_URL` — Postgres (Neon recommended)
   - `BETTER_AUTH_SECRET` — random secret
   - `BETTER_AUTH_URL` — your production URL, e.g. `https://your-app.vercel.app`
   - `GROK_AUTH_CLIENT_ID` / `GROK_AUTH_CLIENT_SECRET` — if using Grok broker auth in production
   - `VITE_PUBLIC_HOSTNAME` — production host without protocol (for OG images)

Without `DATABASE_URL`, the app falls back to embedded PGLite (fine for demos; data resets on cold starts).

## Product

- **Watch**: live shows, schedule, venues, chat, All-Access Pass
- **Manage**: go-live, streams, analytics, PRO/SoundExchange royalty logs

## Test live stream (RTMP → HLS)

1. Open the featured show on the home page (opens `/watch/:id`).
2. In OBS: Server `rtmp://ingest.musicvenuelive.com/live`, Stream key from **Venue console → Go live**.
3. After your transcoder outputs HLS, paste the `.m3u8` URL into **Live source test** on the watch page and click **Load in player**.

Browsers play HLS, not raw RTMP. The player uses `hls.js` for adaptive playback.
