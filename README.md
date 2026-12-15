# 100 personas for Bible Chat

100 specific, realistic US personas of the Bible Chat audience, built from recent Reddit posts.
Each persona links to the posts it came from. Names and details are fictional composites;
no Reddit usernames are stored anywhere.

- `src/` – Angular 22 app: sortable, filterable persona table, persona detail panel, and a
  "Live Reddit posts" view.
- `server/` – Node + Express backend. Fetches posts from Reddit's official API (app-only OAuth),
  drops usernames, caches listings, and serves `/api/personas` with every source checked live.
- `server/data/personas.json` – the 100 personas.
- `research/ASSUMPTIONS.md` – decisions and assumptions.

## Run it

```bash
npm install && (cd server && npm install)
cp server/.env.example server/.env   # add your Reddit script-app keys
npx ng build                          # builds the app into dist/
cd server && npm start                # http://localhost:3000 serves app + API
```

For development: `cd server && npm run dev` and, in another terminal, `npx ng serve`
(proxies `/api` to port 3000).

## Reddit API access

Since November 2025 Reddit requires approval for new API apps
(Responsible Builder Policy). Request it via Reddit's "Data Access Request" form, then create a
**script** app at https://www.reddit.com/prefs/apps and put its ID and secret in `server/.env`.

## Collecting posts from saved JSON pages

Without approved API keys, posts can be gathered by opening Reddit's JSON pages **by hand in a browser,
one at a time** (no scripts or loops; if Reddit answers with a 403 or a block page, stop) and saving them.
`npm run import` turns them into the same `research/raw/` files that `npm run collect` writes.

1. Open a page for one of the subreddits in `server/src/subreddits.js`, for example:
   - top posts of the past year: `https://www.reddit.com/r/GriefSupport/top.json?t=year&limit=100&raw_json=1`
   - the next page: add `&after=<the "after" value at the end of the previous page>`
   - search pages (`search.json`) are blocked by Reddit without API access; don't work around it
2. Save it into `research/json/` as a `.json` file (e.g. `GriefSupport-top.json`): in Firefox use
   "Save" on the JSON viewer, or "Raw Data" and copy everything into a new file.
3. `cd server && npm run import` reads every file in `research/json/`, keeps posts with written text
   (including photo posts with a story; the image is not kept) from the last 12 months in the studied subreddits, removes usernames, drops NSFW, removed and duplicate posts,
   merges them into `research/raw/<Subreddit>.json`, and prints what it kept and skipped per file,
   subreddit and topic. A file that is an HTML page (a block page) or not a listing is reported, not imported.

`research/json/` is git-ignored, like `research/raw/`, so saved Reddit content stays on this machine.

## API

| Endpoint | What it returns |
| --- | --- |
| `GET /api/subreddits` | The subreddits studied and their topic |
| `GET /api/posts?sub=Anxiety&sort=top\|new` | Recent text posts (last 12 months), no usernames |
| `GET /api/personas` | All personas, each source refreshed from Reddit |
