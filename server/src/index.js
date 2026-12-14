import './env.js';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { createApp } from './app.js';
import { createReddit } from './reddit.js';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const staticDir = here('../../dist/persona-table/browser');

const reddit = createReddit({
  clientId: process.env.REDDIT_CLIENT_ID,
  clientSecret: process.env.REDDIT_CLIENT_SECRET,
  userAgent: process.env.REDDIT_USER_AGENT || 'web:100-personas:0.1',
  cacheMs: Number(process.env.CACHE_MINUTES || 60) * 60_000,
});

const app = createApp({
  reddit,
  personasPath: here('../data/personas.json'),
  staticDir: existsSync(staticDir) ? staticDir : null,
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`persona server on http://localhost:${port}`));
