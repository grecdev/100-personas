// Import Reddit JSON pages saved by hand: research/json/*.json -> research/raw/<Subreddit>.json,
// the same files collect.js writes, so personas can be written from either. Run: npm run import
// Existing files in research/raw/ are kept; posts are merged by id (the new copy wins).
import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { importPages } from './reddit-pages.js';

const inDir = fileURLToPath(new URL('../../research/json/', import.meta.url));
const outDir = fileURLToPath(new URL('../../research/raw/', import.meta.url));

await mkdir(inDir, { recursive: true });
const names = (await readdir(inDir)).filter((f) => f.endsWith('.json')).sort();
if (!names.length) {
  console.error(`No .json files in ${inDir}\nOpen a page like https://www.reddit.com/r/GriefSupport/top.json?t=year&limit=35&raw_json=1,\nsave it there (for example GriefSupport-top.json), then run this again.`);
  process.exit(1);
}

const pages = [];
for (const name of names) {
  const text = (await readFile(inDir + name, 'utf8')).replace(/^\uFEFF/, '').trim();
  try {
    pages.push({ name, json: JSON.parse(text) });
  } catch {
    pages.push({
      name,
      error: text.startsWith('<')
        ? 'this is an HTML page, not JSON (Reddit may have blocked the request, or the page was saved as "Webpage")'
        : 'not valid JSON (was the whole page copied?)',
    });
  }
}
const { bySub, kept, skipped, files } = importPages(pages);

await mkdir(outDir, { recursive: true });
for (const [sub, posts] of bySub) {
  const file = outDir + sub + '.json';
  let existing = [];
  try { existing = JSON.parse(await readFile(file, 'utf8')); } catch {}
  const merged = new Map(existing.map((p) => [p.id, p]));
  for (const p of posts) merged.set(p.id, p);
  await writeFile(file, JSON.stringify([...merged.values()], null, 1));
}

// Summary
console.log('Files:');
for (const f of files) {
  console.log(f.error ? `  ${f.name}: skipped, ${f.error}` : `  ${f.name}: ${f.posts} posts, ${f.kept} kept`);
}
const skippedTotal = [...skipped.values()].reduce((a, b) => a + b, 0);
console.log(`\nPosts kept: ${kept}   skipped: ${skippedTotal}`);
for (const [reason, n] of [...skipped].sort((a, b) => b[1] - a[1])) console.log(`  ${reason}: ${n}`);
if (kept) {
  const byTopic = new Map();
  console.log('\nPer subreddit (this import):');
  for (const [sub, posts] of [...bySub].sort((a, b) => b[1].length - a[1].length)) {
    console.log(`  r/${sub.padEnd(22)} ${posts.length}`);
    byTopic.set(posts[0].topic, (byTopic.get(posts[0].topic) ?? 0) + posts.length);
  }
  console.log('\nPer topic (this import):');
  for (const [topic, n] of [...byTopic].sort((a, b) => b[1] - a[1])) console.log(`  ${topic.padEnd(24)} ${n}`);
  console.log(`\nMerged into ${outDir}`);
}
