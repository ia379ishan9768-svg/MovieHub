# 🎬 MovieHub

Free, **100% legal** movie platform — Trending info + trailers, YouTube free movies, and Internet Archive classics.

## Features

| Section | Source | Content |
|---|---|---|
| 🔥 Trending | Curated / TMDb | 2023-2026 movies, ratings, official trailers |
| ▶ Free Movies | YouTube (official) | Full-length legal movies |
| 📜 Classics | Internet Archive | 8,900+ public-domain films, direct play |
| 🔍 Search | All sources | Search across everything |

## Run locally

```bash
node server/index.js
# open http://localhost:3000
```

Optional: set `TMDB_API_KEY` in `.env` for live trending data (free at themoviedb.org).

## Deploy (Render — free)

1. Push this repo to GitHub
2. Go to [render.com](https://render.com) → **New Web Service**
3. Connect your repo
4. Settings:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Deploy → get your free URL

Full guide: see `DEPLOY.md`

## Legal

- Trending section: movie **info + official trailers** (YouTube embed)
- Free Movies: **official YouTube channels** (full length)
- Classics: **public domain** (copyright expired)

No pirated content. Built as an educational project.

## License

MIT
