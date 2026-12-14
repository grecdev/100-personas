import express from 'express';
import { readFile } from 'node:fs/promises';
import { SUBREDDITS } from './subreddits.js';
import { RedditNotConfigured } from './reddit.js';

export function createApp({ reddit, personasPath, staticDir }) {
  const app = express();

  const fail = (res, e) =>
    e instanceof RedditNotConfigured
      ? res.status(503).json({ error: 'reddit_not_configured', message: e.message })
      : res.status(502).json({ error: 'reddit_error', message: e.message });

  app.get('/api/health', (_req, res) => res.json({ ok: true }));

  app.get('/api/subreddits', (_req, res) =>
    res.json(Object.entries(SUBREDDITS).map(([name, topic]) => ({ name: 'r/' + name, topic }))),
  );

  // Live posts from one subreddit: /api/posts?sub=GriefSupport&sort=top|new
  app.get('/api/posts', async (req, res) => {
    const sub = String(req.query.sub ?? '');
    const sort = req.query.sort === 'new' ? 'new' : 'top';
    if (!(sub in SUBREDDITS)) return res.status(400).json({ error: 'unknown_subreddit' });
    try {
      const posts = await reddit.posts(sub, { sort });
      res.json(posts.map((p) => ({ ...p, topic: SUBREDDITS[sub] })));
    } catch (e) { fail(res, e); }
  });

  // Personas, with each source refreshed from Reddit (title, date, score, still-live check).
  app.get('/api/personas', async (_req, res) => {
    let personas;
    try {
      personas = JSON.parse(await readFile(personasPath, 'utf8'));
    } catch {
      personas = [];
    }
    const ids = [...new Set(personas.flatMap((p) => p.sources.map((s) => s.postId)).filter(Boolean))];
    let live = new Map();
    let liveError = null;
    try {
      live = new Map((await reddit.byIds(ids)).map((p) => [p.id, p]));
    } catch (e) {
      liveError = e instanceof RedditNotConfigured ? 'reddit_not_configured' : 'reddit_error';
    }
    res.json({
      liveError,
      personas: personas.map((p) => ({
        ...p,
        sources: p.sources.map((s) => {
          const l = live.get(s.postId);
          return l
            ? { ...s, title: l.title, date: l.date, url: l.url, score: l.score, comments: l.comments, live: true }
            : { ...s, live: liveError ? null : false };
        }),
      })),
    });
  });

  if (staticDir) {
    app.use(express.static(staticDir));
    app.get('/{*splat}', (_req, res) => res.sendFile('index.html', { root: staticDir }));
  }
  return app;
}
