// Build server/data/personas.json from personas.src.mjs and the posts in research/raw/.
// Fills each source's url, date and subreddit from the post itself, sets usEvidence, numbers the
// personas, and adds the crisis note where needed. Details a post doesn't state stay null. Run: node research/build-personas.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CRISIS, PERSONAS } from './personas.src.mjs';
import { usSignal } from './us-signals.mjs';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const rawDir = here('./raw/');
const out = here('../server/data/personas.json');

export function loadPosts(dir = rawDir) {
  const posts = new Map();
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    for (const p of JSON.parse(readFileSync(dir + f, 'utf8'))) posts.set(p.id, p);
  }
  return posts;
}

export function build(posts) {
  return PERSONAS.map((p, i) => {
    const { faith, problem, name, age, gender, location, occupation, household, fromPost,
      summary, story, wants, objections, funnelReaction, adHook, sources, crisis } = p;
    const src = sources.map(([postId, quote]) => {
      const post = posts.get(postId);
      if (!post) throw new Error(`Persona ${i + 1} (${name}): post ${postId} is not in research/raw/`);
      return { postId, url: post.url, subreddit: post.subreddit, date: post.date, quote };
    });
    const confirmed = sources.some(([postId]) => usSignal(posts.get(postId)));
    return {
      id: i + 1, name, age, gender, location, occupation, household, faith, problem,
      fromPost, summary, story, wants, objections,
      funnelReaction: crisis ? funnelReaction + CRISIS : funnelReaction,
      adHook,
      usEvidence: confirmed ? 'confirmed' : 'likely',
      sources: src,
    };
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const personas = build(loadPosts());
  writeFileSync(out, JSON.stringify(personas, null, 2) + '\n');
  console.log(`Wrote ${personas.length} personas to ${out}`);
}
