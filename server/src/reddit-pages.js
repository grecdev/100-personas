// Turn Reddit's JSON pages, opened by hand in a browser and saved to research/json/,
// into the same post shape collect.js writes to research/raw/.
// Accepts listing pages (/r/<sub>/top.json, /new.json, /search.json) and single-post pages
// (/r/<sub>/comments/<id>/.json, an array of [post, comments]; the comments are ignored).
import { toPost } from './reddit.js';
import { SUBREDDITS } from './subreddits.js';

const YEAR = 365 * 24 * 3600;
const STUDIED = new Map(Object.keys(SUBREDDITS).map((s) => [s.toLowerCase(), s]));

/** Replace Reddit usernames ("u/name", "/u/name", "/user/name") so none are stored. */
export function stripUsernames(text) {
  return text
    .replace(/\/user\/[A-Za-z0-9_-]{3,20}/g, '/user/[user]')
    .replace(/(?<![\w/])\/?u\/[A-Za-z0-9_-]{3,20}/g, 'u/[user]');
}

/**
 * The raw post objects (kind t3) in a saved page. Throws if it is not a Reddit JSON page.
 * @param {unknown} json the parsed file
 */
export function postsInPage(json) {
  const listings = Array.isArray(json) ? json : [json];
  if (!listings.every((l) => l?.kind === 'Listing' && Array.isArray(l.data?.children))) {
    throw new Error('not a Reddit JSON page (expected a "Listing")');
  }
  return listings.flatMap((l) => l.data.children).filter((c) => c.kind === 't3').map((c) => c.data);
}

/** Why a raw post is not used, or null if it is fine. Mirrors the checks in toPost(). */
export function skipReason(p, { now = Date.now() / 1000 } = {}) {
  if (!STUDIED.has(String(p.subreddit).toLowerCase())) return 'not one of the studied subreddits';
  if (p.over_18) return 'marked NSFW';
  if (p.removed_by_category) return 'removed';
  if (!p.selftext?.trim() || p.selftext === '[removed]' || p.selftext === '[deleted]') return 'no written text (photo or link only)';
  if (p.created_utc < now - YEAR) return 'older than 12 months';
  return null;
}

/**
 * Read the posts of several saved pages: keep the usable ones (no usernames, last 12 months,
 * studied subreddits only), drop duplicates, group them by subreddit and count what was skipped.
 * @param {{ name: string, json?: unknown, error?: string }[]} pages  error: the file was not readable JSON
 */
export function importPages(pages, { now = Date.now() / 1000 } = {}) {
  const bySub = new Map();
  const seen = new Set();
  const skipped = new Map(); // reason -> count
  const files = [];
  const skip = (reason) => skipped.set(reason, (skipped.get(reason) ?? 0) + 1);

  for (const { name, json, error } of pages) {
    if (error) { files.push({ name, error }); continue; }
    let raw;
    try { raw = postsInPage(json); } catch (e) { files.push({ name, error: e.message }); continue; }
    let kept = 0;
    for (const p of raw) {
      const reason = skipReason(p, { now });
      if (reason) { skip(reason); continue; }
      if (seen.has(p.id)) { skip('duplicate'); continue; }
      const post = toPost(p, { keepOld: true }); // age was checked above against `now`
      if (!post) { skip('not usable'); continue; }
      const sub = STUDIED.get(p.subreddit.toLowerCase());
      seen.add(p.id);
      kept++;
      if (!bySub.has(sub)) bySub.set(sub, []);
      bySub.get(sub).push({
        ...post,
        subreddit: 'r/' + sub,
        url: `https://www.reddit.com/r/${sub}/comments/${post.id}/`,
        title: stripUsernames(post.title),
        body: stripUsernames(post.body),
        topic: SUBREDDITS[sub],
        source: 'json-page',
      });
    }
    files.push({ name, posts: raw.length, kept });
  }
  return { bySub, kept: seen.size, skipped, files };
}
