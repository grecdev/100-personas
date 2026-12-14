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

## API

| Endpoint | What it returns |
| --- | --- |
| `GET /api/subreddits` | The subreddits studied and their topic |
| `GET /api/posts?sub=Anxiety&sort=top\|new` | Recent text posts (last 12 months), no usernames |
| `GET /api/personas` | All personas, each source refreshed from Reddit |
