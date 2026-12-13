/**
 * Complete Movie App Server — 4 sources, 100% legal
 *
 * 1. Trending/Recent  → curated data (posters, ratings, YouTube trailers)
 * 2. Free Movies      → YouTube official free movies
 * 3. Classics         → Internet Archive (public domain, direct play)
 * 4. Search           → search across all
 *
 * Optional: set TMDB_API_KEY env var for live trending data from TMDb.
 *
 * Run:  node server/index.js
 * Open: http://localhost:3000
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = process.env.PORT || 3000;
const TMDB_KEY = process.env.TMDB_API_KEY || '';
const ARCHIVE = 'https://archive.org';
const curated = require('../data/movies');

// ── cache ───────────────────────────────────────────────────
const cache = new Map();
const TTL = 10 * 60 * 1000;
function remember(key, data) { cache.set(key, { t: Date.now(), data }); }
function recall(key) {
  const h = cache.get(key);
  return h && Date.now() - h.t < TTL ? h.data : null;
}

// ── 1. Trending (TMDb if key present, else curated) ────────
async function getTrending() {
  if (!TMDB_KEY) return curated;
  const hit = recall('trending');
  if (hit) return hit;
  try {
    const res = await fetch(
      `https://api.themoviedb.org/3/movie/popular?api_key=${TMDB_KEY}&language=en-US&page=1`
    );
    const json = await res.json();
    const list = (json.results || []).map(m => ({
      id: m.id,
      title: m.title,
      year: (m.release_date || '').slice(0, 4),
      rating: m.vote_average?.toFixed(1) || '—',
      genre: [],
      overview: m.overview,
      poster: `https://image.tmdb.org/t/p/w500${m.poster_path}`,
      trailer: null, // trailer fetched on detail
      tmdb: m.id,
    }));
    remember('trending', list);
    return list;
  } catch { return curated; }
}

// ── 2. Free YouTube Movies (official free channels) ─────────
const FREE_YOUTUBE = [
  { id: "yt_01", title: "Night of the Living Dead (1968)", year: 1968, type: "classic",
    channel: "Cult Cinema Classics", ytId: "bzfBRdZ0K0U",
    thumb: "https://img.youtube.com/vi/bzfBRdZ0K0U/mqdefault.jpg" },
  { id: "yt_02", title: "Nosferatu (1922)", year: 1922, type: "classic",
    channel: "Movies Silently", ytId: "7jNKFZm5hXY",
    thumb: "https://img.youtube.com/vi/7jNKFZm5hXY/mqdefault.jpg" },
  { id: "yt_03", title: "The General (1926)", year: 1926, type: "classic",
    channel: "Buster Keaton", ytId: "M5kxX2BRj7c",
    thumb: "https://img.youtube.com/vi/M5kxX2BRj7c/mqdefault.jpg" },
  { id: "yt_04", title: "Metropolis (1927)", year: 1927, type: "classic",
    channel: "Archive Films", ytId: "N-U0Qf37U9Y",
    thumb: "https://img.youtube.com/vi/N-U0Qf37U9Y/mqdefault.jpg" },
  { id: "yt_05", title: "Charlie Chaplin – The Kid", year: 1921, type: "classic",
    channel: "Chaplin Official", ytId: "7dU6cVq8dVc",
    thumb: "https://img.youtube.com/vi/7dU6cVq8dVc/mqdefault.jpg" },
  { id: "yt_06", title: "Plan 9 from Outer Space", year: 1959, type: "cult",
    channel: "Public Domain", ytId: "t5qLU1a08i0",
    thumb: "https://img.youtube.com/vi/t5qLU1a08i0/mqdefault.jpg" },
];

// ── 3. Internet Archive classics ────────────────────────────
async function archiveSearch(q, page) {
  const key = `arc:${q}:${page}`;
  const hit = recall(key);
  if (hit) return hit;
  const query = q
    ? `(${q}) AND mediatype:(movies) AND year:[1920 TO 2026]`
    : `subject:("feature films" OR "public domain") AND mediatype:(movies)`;
  const qs = new URLSearchParams({
    q: query,
    fl: 'identifier,title,year,creator,downloads',
    sort: 'downloads desc', rows: '24', page: String(page), output: 'json',
  });
  const res = await fetch(`${ARCHIVE}/advancedsearch.php?${qs}`);
  const json = await res.json();
  const docs = (json.response?.docs || []).map(d => ({
    id: d.identifier, title: d.title, year: d.year || '',
    creator: d.creator || '', downloads: d.downloads || 0,
    poster: `${ARCHIVE}/services/img/${d.identifier}`,
    source: 'archive',
  }));
  const out = { total: json.response?.numFound || 0, movies: docs };
  remember(key, out);
  return out;
}

async function archiveDetail(id) {
  const key = 'ad:' + id;
  const hit = recall(key);
  if (hit) return hit;
  const res = await fetch(`${ARCHIVE}/metadata/${id}`);
  const meta = await res.json();
  const files = meta.files || [];
  const vid = files.find(f => f.name?.endsWith('.mp4') && f.source === 'original')
    || files.find(f => f.name?.endsWith('.mp4'));
  const m = meta.metadata || {};
  const out = {
    title: m.title || id, year: m.year || '', creator: m.creator || '',
    description: m.description || '',
    videoUrl: vid ? `${ARCHIVE}/download/${id}/${encodeURIComponent(vid.name)}` : null,
    embedUrl: `${ARCHIVE}/embed/${id}`,
    poster: `${ARCHIVE}/services/img/${id}`,
  };
  remember(key, out);
  return out;
}

// ── YouTube search (via YouTube RSS / no key needed for embed) ──
function ytThumb(id) { return `https://img.youtube.com/vi/${id}/mqdefault.jpg`; }

// ── HTTP server ─────────────────────────────────────────────
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const cors = { 'Access-Control-Allow-Origin': '*' };
  const json = (obj, code = 200) => {
    res.writeHead(code, { ...cors, 'Content-Type': 'application/json' });
    res.end(JSON.stringify(obj));
  };

  try {
    // ── API: Trending movies ──
    if (url.pathname === '/api/trending') {
      const list = await getTrending();
      return json({ movies: list });
    }

    // ── API: Free YouTube movies ──
    if (url.pathname === '/api/free') {
      return json({ movies: FREE_YOUTUBE });
    }

    // ── API: Classics (archive.org) ──
    if (url.pathname === '/api/classics') {
      const q = url.searchParams.get('q') || '';
      const page = parseInt(url.searchParams.get('page') || '1');
      return json(await archiveSearch(q, page));
    }

    // ── API: Movie detail (unified) ──
    if (url.pathname.startsWith('/api/detail/')) {
      const [source, id] = url.pathname.split('/api/detail/').slice(1)[0].split(':');

      if (source === 'yt') {
        const m = FREE_YOUTUBE.find(x => x.id === id);
        if (!m) return json({ error: 'not found' }, 404);
        return json({ ...m, videoUrl: null, embedUrl: `https://www.youtube.com/embed/${m.ytId}` });
      }
      if (source === 'arc') {
        return json(await archiveDetail(id));
      }
      // curated / tmdb
      const m = curated.find(x => String(x.id) === String(id) || String(x.tmdb) === String(id));
      if (m) return json({ ...m, embedUrl: m.trailer ? `https://www.youtube.com/embed/${m.trailer}` : null });
      return json({ error: 'not found' }, 404);
    }

    // ── API: Search across everything ──
    if (url.pathname === '/api/search') {
      const q = (url.searchParams.get('q') || '').toLowerCase();
      if (!q) return json({ results: [] });
      const trending = await getTrending();
      const hits = trending.filter(m =>
        m.title.toLowerCase().includes(q) ||
        (m.director || '').toLowerCase().includes(q) ||
        (m.genre || []).join(' ').toLowerCase().includes(q)
      ).map(m => ({ ...m, source: 'trending' }));
      const ytHits = FREE_YOUTUBE.filter(m =>
        m.title.toLowerCase().includes(q)
      ).map(m => ({ ...m, source: 'youtube' }));
      return json({ results: [...hits, ...ytHits] });
    }

    // ── Health check (for Render/monitoring) ──
    if (url.pathname === '/health') {
      return json({ status: 'ok', uptime: process.uptime(), ts: Date.now() });
    }

    // ── Home page ──
    if (url.pathname === '/' || url.pathname === '/index.html') {
      const html = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(html);
    }

    json({ error: 'Not found' }, 404);
  } catch (e) {
    console.error('ERR', e);
    json({ error: e.message }, 500);
  }
});

server.listen(PORT, () => {
  console.log(`
┌──────────────────────────────────────────────┐
│  🎬 Complete Movie App — All Legal           │
├──────────────────────────────────────────────┤
│  Open: http://localhost:${PORT}
│                                              │
│  Sections:                                   │
│   🔥 Trending  (2023-2026 info + trailers)   │
│   🎥 Free      (YouTube official)            │
│   📜 Classics  (Internet Archive)            │
│   🔍 Search    (across all)                  │
│                                              │
│  Optional: TMDB_API_KEY=${TMDB_KEY ? 'set ✓' : 'not set (using curated)'}
└──────────────────────────────────────────────┘
`);
});
