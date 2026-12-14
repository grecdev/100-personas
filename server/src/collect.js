import './env.js';
// One-off: pull recent posts from every subreddit into research/raw/ so personas
// can be written from them. Run: npm run collect (needs Reddit API keys in .env).
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createReddit } from './reddit.js';
import { SUBREDDITS } from './subreddits.js';

const out = fileURLToPath(new URL('../../research/raw/', import.meta.url));
const reddit = createReddit({
  clientId: process.env.REDDIT_CLIENT_ID,
  clientSecret: process.env.REDDIT_CLIENT_SECRET,
  userAgent: process.env.REDDIT_USER_AGENT || 'web:100-personas:0.1',
});
await mkdir(out, { recursive: true });
for (const [sub, topic] of Object.entries(SUBREDDITS)) {
  const seen = new Map();
  for (const sort of ['top', 'new']) {
    for (const p of await reddit.posts(sub, { sort })) seen.set(p.id, { ...p, topic });
    await new Promise((r) => setTimeout(r, 1000));
  }
  await writeFile(out + sub + '.json', JSON.stringify([...seen.values()], null, 1));
  console.log(sub, seen.size);
}
