// Check server/data/personas.json against the posts in research/raw/ and the brief.
// Run: node research/validate-personas.mjs   (exit code 1 if anything is wrong)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadPosts } from './build-personas.mjs';
import { nonUsSignal, usSignal } from './us-signals.mjs';

const FAITH_TARGET = {
  'Committed believer': 20, 'Struggling believer': 25, 'Lapsed / deconstructing': 20,
  'Spiritual seeker': 20, Skeptic: 15,
};
const FIELDS = ['name', 'faith', 'problem', 'summary', 'story', 'wants', 'objections', 'funnelReaction', 'adHook'];
/** Filled in only when a source post states them; otherwise null ("Not mentioned" in the app). */
const DETAILS = ['age', 'gender', 'location', 'occupation', 'household'];
const STATE_ABBR = { Virginia: 'VA', 'New Jersey': 'NJ', California: 'CA', Texas: 'TX', 'New York': 'NY' };

/**
 * Why a stated detail can't be traced to the source text, or null if it can. Household is free
 * text and is only checked for being non-empty. text is the normalized title and body of all sources.
 */
export function untraced(field, value, text) {
  if (field === 'age') {
    const re = new RegExp(`\\b${value}\\s?(m|f|yo|y/o|-?years?[- ]old|-year-old|yrs?|year old)\\b|\\b[mf]\\s?${value}\\b|\\(${value}\\)|\\b(i'm|im|i am|turned|aged?|only|now) ${value}\\b|\\b${value}-yr|-${value}\\b|${value}-yr old`);
    return re.test(text) ? null : `age ${value} is not stated in a source`;
  }
  if (field === 'gender') {
    const re = value === 'Woman'
      ? /\b\d{2}\s?f\b|\(f\)|\b(woman|female|girl|mother|mom|grandma|my husband|my fianc[eé]|my boyfriend|mommy|pregnant again|i miscarried|i had a miscarriage)\b|\bf\)/
      : /\b\d{2}\s?m\b|\(m\d{2}\)|\b(man|male|guy|father|dad|my wife|my girlfriend|men's group)\b/;
    return re.test(text) ? null : `gender "${value}" is not supported by a source`;
  }
  if (field === 'location') {
    const state = value.replace(/\s*\(.*\)$/, '');
    const abbr = STATE_ABBR[state];
    return text.includes(state.toLowerCase()) || (abbr && new RegExp(`\\b${abbr.toLowerCase()}\\b`).test(text))
      ? null : `location "${value}" is not named in a source`;
  }
  if (field === 'occupation') {
    const words = value.toLowerCase().replace(/\(.*?\)/g, '').split(/[^a-z]+/).filter((w) => w.length > 3 && !/^(works?|with|about|former|formerly|full|time|playing|started|later|years?|days?|job|named|has|no|longer)$/.test(w));
    if (/not named/.test(value) && /\b(work|job|shift|coworker)/.test(text)) return null;
    if (/no longer works/i.test(value) && /no longer work|can no longer work/.test(text)) return null;
    return words.some((w) => text.includes(w.slice(0, 5))) ? null : `occupation "${value}" is not supported by a source`;
  }
  return null;
}
const YEAR_MS = 365 * 24 * 3600 * 1000;
const CRISIS_WORDS = /suicid|end my life|cannot go on|can't live without|cant live without/i;

/** Lowercase, straight quotes and dashes, single spaces: so a quote matches however it was typed. */
const norm = (s) => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();

export function validate(personas, posts, { now = Date.now() } = {}) {
  const errors = [];
  const err = (p, msg) => errors.push(`#${p?.id ?? '?'} ${p?.name ?? ''}: ${msg}`);

  if (personas.length !== 100) errors.push(`expected 100 personas, found ${personas.length}`);
  const ids = new Set();
  const uses = new Map();
  const faiths = {};
  const problems = {};
  const us = { confirmed: 0, likely: 0 };
  const stated = {};

  for (const p of personas) {
    if (ids.has(p.id)) err(p, 'duplicate id');
    ids.add(p.id);
    for (const f of FIELDS) {
      if (p[f] === undefined || p[f] === null || String(p[f]).trim() === '') err(p, `empty field ${f}`);
    }
    for (const f of DETAILS) {
      if (p[f] === undefined) err(p, `missing field ${f} (use null when the post doesn't say)`);
      else if (p[f] !== null && String(p[f]).trim() === '') err(p, `${f} is empty; use null when the post doesn't say`);
    }
    if (p.age !== null && !(Number.isInteger(p.age) && p.age >= 13 && p.age <= 100)) err(p, `age ${p.age} is not a whole number from 13 to 100`);
    if (!Array.isArray(p.fromPost) || p.fromPost.length === 0) err(p, 'fromPost needs at least one fact from the post');
    const text = norm((p.sources ?? []).map((s) => posts.get(s.postId)).filter(Boolean).map((x) => `${x.title} ${x.body}`).join(' '));
    for (const f of DETAILS) {
      if (p[f] === null || p[f] === undefined) { stated[f] = stated[f] ?? 0; continue; }
      stated[f] = (stated[f] ?? 0) + 1;
      const why = untraced(f, p[f], text);
      if (why) err(p, why);
    }
    if (!(p.faith in FAITH_TARGET)) err(p, `unknown faith "${p.faith}"`);
    faiths[p.faith] = (faiths[p.faith] ?? 0) + 1;
    problems[p.problem] = (problems[p.problem] ?? 0) + 1;
    if (/\bu\/(?!\[user\])/i.test(JSON.stringify(p))) err(p, 'contains a username');

    if (!Array.isArray(p.sources) || p.sources.length < 1 || p.sources.length > 3) err(p, 'needs 1 to 3 sources');
    let hasUs = false;
    for (const s of p.sources ?? []) {
      const post = posts.get(s.postId);
      if (!post) { err(p, `source ${s.postId} not in research/raw/`); continue; }
      uses.set(s.postId, (uses.get(s.postId) ?? 0) + 1);
      if (s.url !== post.url || s.subreddit !== post.subreddit || s.date !== post.date) err(p, `source ${s.postId}: url/subreddit/date differ from the post`);
      if (now - Date.parse(s.date) > YEAR_MS + 31 * 24 * 3600 * 1000) err(p, `source ${s.postId} is older than 12 months`);
      const words = s.quote.trim().split(/\s+/).length;
      if (words > 25) err(p, `quote from ${s.postId} is ${words} words (max 25)`);
      if (!norm(`${post.title} ${post.body}`).includes(norm(s.quote))) err(p, `quote not found in post ${s.postId}: "${s.quote}"`);
      const us = usSignal(post);
      if (us) hasUs = true;
      // A non-US sign only disqualifies a post that shows no US sign (a US post may mention Toronto).
      const non = nonUsSignal(post);
      if (non && !us) err(p, `source ${s.postId} has a non-US sign ("${non}") and no US sign`);
      if (CRISIS_WORDS.test(post.body) && !/988/.test(p.funnelReaction)) err(p, `source ${s.postId} mentions suicide or not going on, but the persona has no 988 note`);
    }
    if (p.usEvidence !== 'confirmed' && p.usEvidence !== 'likely') err(p, `usEvidence must be "confirmed" or "likely"`);
    else us[p.usEvidence]++;
    if (p.usEvidence === 'confirmed' && !hasUs) err(p, 'usEvidence is "confirmed" but no source has a US signal');
    if (p.usEvidence === 'likely' && hasUs) err(p, 'a source has a US signal, so usEvidence should be "confirmed"');
  }
  for (const [id, n] of uses) if (n > 2) errors.push(`post ${id} is used by ${n} personas (max 2)`);
  for (const [faith, n] of Object.entries(FAITH_TARGET)) {
    if ((faiths[faith] ?? 0) !== n) errors.push(`faith "${faith}": ${faiths[faith] ?? 0} personas, expected ${n}`);
  }
  return { errors, faiths, problems, us, stated, posts: uses.size };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const personas = JSON.parse(readFileSync(fileURLToPath(new URL('../server/data/personas.json', import.meta.url)), 'utf8'));
  const r = validate(personas, loadPosts());
  console.log('Faith:', r.faiths);
  console.log('Problem:', r.problems);
  console.log('US evidence:', r.us, '  distinct posts used:', r.posts);
  console.log('Stated in a post (the rest are "Not mentioned"):', r.stated);
  if (r.errors.length) {
    console.log(`\n${r.errors.length} problem(s):`);
    for (const e of r.errors) console.log('  ' + e);
    process.exit(1);
  }
  console.log('\nAll checks passed.');
}
