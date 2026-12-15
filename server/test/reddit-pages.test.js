import { test } from 'node:test';
import assert from 'node:assert/strict';
import { importPages, postsInPage, skipReason, stripUsernames } from '../src/reddit-pages.js';

const NOW = Date.parse('2026-12-15T12:00:00Z') / 1000;
const raw = (o = {}) => ({
  id: 'abc123', subreddit: 'GriefSupport', author: 'someone_real', title: 'Lost my mom',
  selftext: 'It has been 3 weeks. Thanks u/kind_helper.', created_utc: NOW - 86400,
  permalink: '/r/GriefSupport/comments/abc123/lost_my_mom/', is_self: true, score: 12, num_comments: 4, ...o,
});
const listing = (...posts) => ({ kind: 'Listing', data: { after: null, children: posts.map((p) => ({ kind: 't3', data: p })) } });

test('postsInPage reads listing pages and single-post pages', () => {
  assert.equal(postsInPage(listing(raw(), raw({ id: 'def456' }))).length, 2);
  // /comments/<id>/.json is [post listing, comments listing]; comments (t1) are ignored.
  const single = [listing(raw()), { kind: 'Listing', data: { children: [{ kind: 't1', data: { body: 'a comment' } }] } }];
  assert.deepEqual(postsInPage(single).map((p) => p.id), ['abc123']);
  assert.throws(() => postsInPage({ error: 403 }), /not a Reddit JSON page/);
  assert.throws(() => postsInPage(null), /not a Reddit JSON page/);
});

test('stripUsernames removes u/ and /user/ mentions but not ordinary words', () => {
  assert.equal(
    stripUsernames('Thanks u/kind_stranger and /u/Other-One, see reddit.com/user/someone99 on my menu/abc'),
    'Thanks u/[user] and u/[user], see reddit.com/user/[user] on my menu/abc',
  );
});

test('skipReason explains every post that is not used', () => {
  const why = (o) => skipReason(raw(o), { now: NOW });
  assert.equal(why({}), null);
  assert.equal(why({ subreddit: 'funny' }), 'not one of the studied subreddits');
  assert.equal(why({ over_18: true }), 'marked NSFW');
  assert.equal(why({ removed_by_category: 'moderator' }), 'removed');
  assert.equal(why({ is_self: false }), null); // a photo post with a written story is kept
  assert.equal(why({ is_self: false, selftext: '' }), 'no written text (photo or link only)');
  assert.equal(why({ selftext: '[deleted]' }), 'no written text (photo or link only)');
  assert.equal(why({ created_utc: NOW - 400 * 86400 }), 'older than 12 months');
});

test('importPages keeps usable posts without usernames, de-duplicated and grouped', () => {
  const { bySub, kept, skipped, files } = importPages([
    { name: 'GriefSupport-top.json', json: listing(raw(), raw({ id: 'old1', created_utc: NOW - 400 * 86400 })) },
    { name: 'GriefSupport-new.json', json: listing(raw({ title: 'same post again' }), raw({ id: 'x9', subreddit: 'griefsupport' })) },
    { name: 'Anxiety-search.json', json: listing(raw({ id: 'anx1', subreddit: 'Anxiety', permalink: '/r/Anxiety/comments/anx1/x/' })) },
    { name: 'blocked.json', json: null },
    { name: 'html.json', error: 'this is an HTML page, not JSON' },
  ], { now: NOW });

  assert.equal(kept, 3);
  assert.deepEqual([...bySub.keys()], ['GriefSupport', 'Anxiety']);
  const p = bySub.get('GriefSupport')[0];
  assert.deepEqual(p, {
    id: 'abc123',
    subreddit: 'r/GriefSupport',
    date: new Date((NOW - 86400) * 1000).toISOString().slice(0, 10),
    title: 'Lost my mom',
    body: 'It has been 3 weeks. Thanks u/[user].',
    url: 'https://www.reddit.com/r/GriefSupport/comments/abc123/',
    score: 12,
    comments: 4,
    topic: 'Grief',
    source: 'json-page',
  });
  assert.ok(!JSON.stringify([...bySub.values()]).includes('someone_real'));
  // The lower-case subreddit name is stored in the study list's spelling.
  assert.equal(bySub.get('GriefSupport')[1].subreddit, 'r/GriefSupport');
  assert.deepEqual(Object.fromEntries(skipped), { 'older than 12 months': 1, duplicate: 1 });
  assert.deepEqual(files.map((f) => f.error ?? f.kept), [1, 1, 1, 'not a Reddit JSON page (expected a "Listing")', 'this is an HTML page, not JSON']);
});
