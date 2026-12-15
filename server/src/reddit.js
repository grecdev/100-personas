// Reddit's official API, app-only OAuth (client_credentials).
// Usernames are dropped as soon as a post is read and never leave this module.

const YEAR = 365 * 24 * 3600;

export class RedditNotConfigured extends Error {}

export function createReddit({ clientId, clientSecret, userAgent, cacheMs = 3600_000, fetchFn = fetch }) {
  let token = null;
  let tokenExp = 0;
  const cache = new Map();

  async function auth() {
    if (!clientId || !clientSecret) throw new RedditNotConfigured('REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET are not set');
    if (token && Date.now() < tokenExp) return token;
    const r = await fetchFn('https://www.reddit.com/api/v1/access_token', {
      method: 'POST',
      headers: {
        'User-Agent': userAgent,
        Authorization: 'Basic ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64'),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    });
    if (!r.ok) throw new Error(`Reddit auth failed: ${r.status}`);
    const d = await r.json();
    token = d.access_token;
    tokenExp = Date.now() + (d.expires_in - 60) * 1000;
    return token;
  }

  async function get(path) {
    const r = await fetchFn('https://oauth.reddit.com' + path, {
      headers: { 'User-Agent': userAgent, Authorization: 'Bearer ' + (await auth()) },
    });
    if (r.status === 401) { token = null; return get(path); }
    if (!r.ok) throw new Error(`Reddit ${path} failed: ${r.status}`);
    return r.json();
  }

  // Recent text posts from a subreddit, newest year only.
  async function posts(sub, { sort = 'top', limit = 100 } = {}) {
    const key = `${sub}:${sort}:${limit}`;
    const hit = cache.get(key);
    if (hit && hit.exp > Date.now()) return hit.data;
    const q = sort === 'top' ? `t=year&limit=${limit}` : `limit=${limit}`;
    const d = await get(`/r/${encodeURIComponent(sub)}/${sort}?${q}&raw_json=1`);
    const data = d.data.children.map((c) => toPost(c.data)).filter(Boolean);
    cache.set(key, { data, exp: Date.now() + cacheMs });
    return data;
  }

  // Specific posts by id (for a persona's sources).
  async function byIds(ids) {
    if (!ids.length) return [];
    const out = [];
    for (let i = 0; i < ids.length; i += 100) {
      const chunk = ids.slice(i, i + 100).map((id) => 't3_' + id).join(',');
      const d = await get(`/by_id/${chunk}?raw_json=1`);
      out.push(...d.data.children.map((c) => toPost(c.data, { keepOld: true })).filter(Boolean));
    }
    return out;
  }

  return { posts, byIds };
}

// Only these fields survive. No author, no flair, no profile links.
export function toPost(p, { keepOld = false } = {}) {
  if (!p || p.over_18 || p.removed_by_category) return null;
  if (!keepOld && p.created_utc < Date.now() / 1000 - YEAR) return null;
  // Photo and gallery posts count too when they have written text (often a long story under a photo);
  // only the text is kept, never the image.
  if (!p.selftext?.trim() || p.selftext === '[removed]' || p.selftext === '[deleted]') return null;
  return {
    id: p.id,
    subreddit: 'r/' + p.subreddit,
    date: new Date(p.created_utc * 1000).toISOString().slice(0, 10),
    title: p.title,
    body: p.selftext.slice(0, 4000),
    url: 'https://www.reddit.com' + p.permalink,
    score: p.score ?? 0,
    comments: p.num_comments ?? 0,
  };
}
