import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../src/app.js';
import { createReddit, toPost } from '../src/reddit.js';

const now = Math.floor(Date.now() / 1000);
const raw = (o = {}) => ({
  id: 'abc', subreddit: 'GriefSupport', author: 'someone_real', title: 'Lost my mom', selftext: 'It has been 3 weeks',
  created_utc: now - 86400, permalink: '/r/GriefSupport/comments/abc/lost_my_mom/', is_self: true,
  score: 12, num_comments: 4, ...o,
});

test('toPost drops usernames and old, NSFW, removed or link posts', () => {
  const p = toPost(raw());
  assert.equal(p.url, 'https://www.reddit.com/r/GriefSupport/comments/abc/lost_my_mom/');
  assert.ok(!JSON.stringify(p).includes('someone_real'));
  assert.equal(toPost(raw({ created_utc: now - 400 * 86400 })), null);
  assert.equal(toPost(raw({ over_18: true })), null);
  assert.equal(toPost(raw({ selftext: '[removed]' })), null);
  assert.equal(toPost(raw({ is_self: false, selftext: '' })), null);
  assert.ok(toPost(raw({ is_self: false })), 'photo post with text is kept');
});

function fakeFetch(calls) {
  return async (url, init) => {
    calls.push(url);
    if (url.endsWith('/access_token')) return Response.json({ access_token: 't', expires_in: 3600 });
    assert.equal(init.headers.Authorization, 'Bearer t');
    return Response.json({ data: { children: [{ data: raw() }, { data: raw({ id: 'old', created_utc: 1 }) }] } });
  };
}

async function serve(reddit, personas = []) {
  const dir = await mkdtemp(join(tmpdir(), 'pt-'));
  const personasPath = join(dir, 'p.json');
  await writeFile(personasPath, JSON.stringify(personas));
  const srv = createApp({ reddit, personasPath }).listen(0);
  await new Promise((r) => srv.once('listening', r));
  return { url: `http://127.0.0.1:${srv.address().port}`, close: () => srv.close() };
}

test('GET /api/posts returns recent posts via OAuth and caches them', async () => {
  const calls = [];
  const s = await serve(createReddit({ clientId: 'a', clientSecret: 'b', userAgent: 'ua', fetchFn: fakeFetch(calls) }));
  const r = await fetch(s.url + '/api/posts?sub=GriefSupport');
  const body = await r.json();
  assert.equal(r.status, 200);
  assert.equal(body.length, 1);
  assert.equal(body[0].topic, 'Grief');
  await fetch(s.url + '/api/posts?sub=GriefSupport');
  assert.equal(calls.filter((c) => c.includes('oauth.reddit.com')).length, 1);
  assert.equal((await fetch(s.url + '/api/posts?sub=notasub')).status, 400);
  s.close();
});

test('without keys: posts is 503, personas still load with liveError', async () => {
  const s = await serve(createReddit({ userAgent: 'ua' }), [{ id: 1, name: 'A', sources: [{ postId: 'abc', quote: 'q', url: 'u' }] }]);
  assert.equal((await fetch(s.url + '/api/posts?sub=GriefSupport')).status, 503);
  const d = await (await fetch(s.url + '/api/personas')).json();
  assert.equal(d.liveError, 'reddit_not_configured');
  assert.equal(d.personas[0].sources[0].live, null);
  s.close();
});

test('personas get live source data from Reddit', async () => {
  const s = await serve(
    createReddit({ clientId: 'a', clientSecret: 'b', userAgent: 'ua', fetchFn: fakeFetch([]) }),
    [{ id: 1, name: 'A', sources: [{ postId: 'abc', quote: 'q', url: 'u' }, { postId: 'gone', quote: 'q2', url: 'u2' }] }],
  );
  const d = await (await fetch(s.url + '/api/personas')).json();
  assert.equal(d.liveError, null);
  assert.equal(d.personas[0].sources[0].live, true);
  assert.equal(d.personas[0].sources[0].title, 'Lost my mom');
  assert.equal(d.personas[0].sources[1].live, false);
  s.close();
});
