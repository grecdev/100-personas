<h1 align="center">100 personas for Bible Chat</h1>

<p align="center">
  <img src="thumbnail.png" width="1150" alt="The Overview page: the faith-stance mix and the problems that bring people to the app" />
</p>

A small web app that shows 100 realistic US personas of the people who might open
[Bible Chat](https://thebiblechat.com), a Bible, prayer and Bible study app, and how each of them
would likely react to it: what they want, what makes them leave, how they would go through
onboarding, the paywall and notifications, and which ad line would make them tap.

Every persona is built from public Reddit posts from the last 12 months, and links to the posts it
came from with a short quote. Personas have no names, only a number. A detail such as the US state
is shown only when a post states it; otherwise the app says "Not mentioned". No Reddit usernames are
stored anywhere.

## Contents

- [How it is built](#how-it-is-built)
- [Getting the Reddit posts](#getting-the-reddit-posts)
- [Pages](#pages)
- [How the personas are shown](#how-the-personas-are-shown)
- [How the server serves the data](#how-the-server-serves-the-data)
- [How the personas were made](#how-the-personas-were-made)
- [Run it on your machine](#run-it-on-your-machine)
- [Tests and checks](#tests-and-checks)
- [Project layout](#project-layout)
- [Known limitations and next steps](#known-limitations-and-next-steps)

## How it is built

| Folder | Stack | What it does |
| --- | --- | --- |
| `src/` | Angular 22, TypeScript | The web app the user sees |
| `server/` | Node.js 22, Express 5 | The API, and the server for the built app |
| `research/` | Node.js scripts | Builds and checks the 100 personas from the saved Reddit posts |

### Frontend: Angular

- **One framework for the whole app.** Routing, data loading, forms and tests come with Angular, so
  the app needs only a few dependencies (see `package.json`).
- **Signals.** The app uses standalone components, signals and zoneless change detection. Filters,
  sorting and the persona list are signals: when a filter changes, only the list is worked out
  again and redrawn.
- **Clear structure.** The code follows Feature-Sliced Design: `pages`, `widgets`, `features`,
  `entities` and `shared`, each layer using only the ones below it. That keeps components small and
  easy to find.
- **Tests built in.** `ng test` runs the component tests with Vitest.

### Backend: Node.js + Express

- **Same language as the frontend.** JavaScript on both sides, and the research scripts are plain
  Node too.
- **Small and simple.** Express is the only dependency. The server reads a JSON file, talks to
  Reddit when it has API keys, and serves the built Angular app. It needs no database, because the
  personas are a fixed set kept in `server/data/personas.json`.
- **Built-in tools.** Node's own test runner (`node --test`), `fetch` and `.env` loading, so
  nothing else needs installing.

## Getting the Reddit posts

**The problem.** Since November 2025, Reddit requires approval for every new API app (its
Responsible Builder Policy). The backend was written for Reddit's official API (app-only OAuth),
but without approved keys it can't fetch posts. Without the API:

- Reddit blocks search pages such as `search.json` (for example, searching a subreddit for
  "United States").
- Automated requests and scripts are not allowed, and get blocked.
- Exporting posts to a CSV by hand was slow and lost data. That approach was dropped.

**The solution.** Any Reddit listing can be opened as JSON in a normal web browser by adding
`.json` to its address. This works without API keys. The pages are opened **by hand, one at a
time**, saved as files, and imported:

1. Open a subreddit's top posts of the past year in your browser, for example
   `https://www.reddit.com/r/GriefSupport/top.json?t=year&limit=100&raw_json=1`.
   For the next page, add `&after=<the "after" value at the end of the previous page>`.
2. Save it into `research/json/` as a `.json` file, for example `GriefSupport-top.json`. In Firefox,
   use "Save" in the JSON viewer, or open "Raw Data" and copy everything into a new file.
3. Run `cd server && npm run import`. It reads every file in `research/json/` and keeps posts that:
   - have written text (photo posts with a story are kept, but the image isn't)
   - are from the last 12 months
   - are in one of the subreddits listed in `server/src/subreddits.js`

   It removes usernames and drops NSFW, removed and duplicate posts. The rest are merged into
   `research/raw/<Subreddit>.json`, and it prints what it kept and skipped. A saved page that is
   really an HTML block page is reported instead of imported.

Don't write scripts or loops that fetch these pages, and if Reddit shows a block page, stop. Don't
try to get around the block.

That is how the posts behind the 100 personas were collected: 607 posts from 7 subreddits.
`research/json/` and `research/raw/` are git-ignored, so the Reddit content stays on the machine
that saved it. Only the personas, with short quotes and links, are committed.

If Reddit approves an API app later, put its keys in `server/.env` (see
[Run it on your machine](#run-it-on-your-machine)). The server then checks every source post live,
and `npm run collect` can fetch posts through the API.

## Pages

| Page | Address | Purpose |
| --- | --- | --- |
| Overview | `/` | What the project is, how many personas, source posts and subreddits there are, and bar charts of the faith-stance mix and the problems that bring people to the app. Clicking a bar opens the Personas page filtered to that group. |
| Personas | `/personas` | All 100 personas, with search, filters and sorting. Opening one shows its full profile. |

A third page, "Live Reddit posts" (`src/pages/posts`), shows posts fetched live from Reddit. It is
hidden until Reddit approves API access; `src/app/routes/routes.ts` explains how to turn it back on.

## How the personas are shown

The Personas page is built from small components, each with one job:

- **Filters** (`features/filter-personas`): a search box and dropdowns.
  - Search matches the situation, quotes, place and subreddit.
  - The dropdowns filter by faith stance, by problem (grief, marriage, anxiety, loneliness, faith,
    doubt) and by US evidence. "US confirmed" means a post names a state, US institution, holiday or
    dollar amount. "US likely" means no post says where it is from.
  - The filters are remembered between visits, and "Clear" resets them.
  - The Overview page uses the same filters, which is how its bars open a filtered list.
- **Table** (`widgets/persona-table`), on wider screens. Each row is one persona: number, where,
  faith stance, problem, a one-line summary and the number of sources. The # column sorts: click once
  for ascending, again for descending, and a third time to go back to the original order.
- **Cards** (`widgets/persona-cards`), on phones. Each persona is a card showing:
  - its number, problem and US label
  - the summary in larger text
  - the faith stance and place
  - the number of sources

  The whole card is one button, so it is easy to tap.
- **Persona dialog** (`shared/ui/dialog`): a modal dialog with the full persona. Its sections are:
  - what the posts say: the situation and a "From the post" list
  - **Predicted**: what they want, what makes them leave, how they would go through the funnel, and
    an ad line. This is our reading of the posts, not the poster's words.
  - **In their own words**: a quote and a link to each source post

  It keeps keyboard focus inside, and closes with Escape, the × button or a click outside. The open
  persona is kept in the address (for example `/personas#persona-12`), so a link opens it directly.

**Desktop and mobile.** Every view works on both:

- The table switches to cards at 700px wide or less, live as the window is resized.
- The dialog fills the screen on phones.
- The site header turns into a slide-in menu.
- Buttons and inputs are at least 44px tall, so they are easy to tap.

## How the server serves the data

The personas are made in three steps and served by one API:

1. **Saved posts.** `npm run import` turns the saved JSON pages into `research/raw/*.json` (see
   above).
2. **Persona file.** The personas are written in `research/personas.src.mjs`.
   - `node research/build-personas.mjs` fills in each source's link, date and subreddit from the
     saved posts, and writes `server/data/personas.json`.
   - `node research/validate-personas.mjs` then checks the result: every quote is in its post, every
     stated location is named in its post, and the faith mix is right. Posts that mention suicide
     must carry the 988 crisis-line note. No usernames are allowed.
3. **API.** The Express server reads `server/data/personas.json` on every request to
   `GET /api/personas`.
   - With Reddit API keys, it also refreshes each source from Reddit (title, score, whether the post
     is still up), with a cache.
   - Without keys, it returns the saved data and `liveError: "reddit_not_configured"`. The app then
     shows a short notice that sources aren't being checked live.

| Endpoint | Returns |
| --- | --- |
| `GET /api/personas` | `{ liveError, personas }`: all personas from `server/data/personas.json`, with sources refreshed from Reddit when API keys are set |
| `GET /api/subreddits` | The subreddits studied and their topic |
| `GET /api/posts?sub=GriefSupport&sort=top\|new` | Live posts from one subreddit (needs API keys) |
| `GET /api/health` | `{ ok: true }` |

The frontend calls only these endpoints, through `shared/api` and the persona store
(`entities/persona`). In development, `ng serve` forwards `/api` to the server on port 3000
(`proxy.conf.json`). In production, the same Express server serves both the API and the built app.

## How the personas were made

Full details are in [`research/ASSUMPTIONS.md`](research/ASSUMPTIONS.md). In short:

- **Only what the posts say.** Situation, summary, "From the post" facts and quotes come from the
  source posts. Location is kept only when a post names the state; otherwise it is "Not mentioned".
  Names, age, gender, work and home life are not kept.
- **Predictions are labelled.** What a persona wants, what makes them leave, their funnel reaction
  and the ad line are our predictions from the posts. The app shows them under "Predicted".
- **Faith stance is a segment we assign**, from the subreddit and the tone of the post, to cover the
  audience mix: 20 committed believers, 25 struggling believers, 20 lapsed / deconstructing,
  20 spiritual seekers and 15 skeptics.
- **US evidence.** "US confirmed" (28): a post names a state, US institution, holiday or dollar
  amount. "US likely" (72): no post says where it is from, and none shows a sign of another country.
  Posts that show another country and no US sign are not used.
- **No addiction personas.** No recovery subreddit was collected, so addiction is never the main
  problem, though some stories mention it.
- **Safety.** Personas built on posts that mention suicide carry a note: the app must show the 988
  Suicide & Crisis Lifeline before any verse or chat reply.

A persona in `server/data/personas.json` looks like this:

| Field | Meaning |
| --- | --- |
| `id` | 1 to 100 |
| `location` | US state, or `null` when no post names one |
| `faith`, `problem` | Faith stance segment and problem category |
| `fromPost` | Short facts that are in the source posts |
| `summary`, `story` | One line and a few sentences, paraphrasing the posts |
| `wants`, `objections`, `funnelReaction`, `adHook` | Predicted reactions to the app |
| `usEvidence` | `confirmed` or `likely` |
| `sources` | 1 to 3 posts: `postId`, `url`, `subreddit`, `date`, `quote` (25 words at most) |

## Run it on your machine

**You need:**

- [Node.js](https://nodejs.org) **22.22 or newer** (the project was built with 22.23) and npm 10+.
  Check with `node -v`. With nvm: `nvm install 22 && nvm use 22`.
- Git.
- No database, no Reddit account and no API keys. The 100 personas are in the repository, so the
  app works out of the box.

**1. Get the code and install**

```bash
git clone https://github.com/grecdev/100-personas.git
```

```bash
cd 100-personas
```

```bash
npm install
```

```bash
cd server && npm install && cd ..
```

**2. Optional settings**

```bash
cp server/.env.example server/.env
```

In `server/.env` you can set:

- `PORT` (default 3000)
- `CACHE_MINUTES` (default 60)
- `REDDIT_CLIENT_ID`, `REDDIT_CLIENT_SECRET` and `REDDIT_USER_AGENT`, if Reddit has approved your
  API app. Create a **script** app at https://www.reddit.com/prefs/apps.

Without this file the server runs with the defaults and no live Reddit checks.

**3a. Run for development** (reloads on changes), in two terminals:

```bash
cd server && npm run dev
```

```bash
npx ng serve
```

Open http://localhost:4200.

**3b. Or run it as it would be deployed:**

```bash
npx ng build
```

```bash
cd server && npm start
```

Open http://localhost:3000. The server serves the built app from `dist/` and the API.

**To collect posts and rebuild the personas** yourself, save pages as described in
[Getting the Reddit posts](#getting-the-reddit-posts), then run:

```bash
cd server && npm run import && cd .. && node research/build-personas.mjs && node research/validate-personas.mjs
```

The build and validator scripts need the saved posts in `research/raw/`, which are not in the
repository.

## Tests and checks

```bash
npx ng test --watch=false
```

```bash
cd server && npm test
```

```bash
node research/validate-personas.mjs
```

1. Frontend component tests (Vitest).
2. Server tests (Node's test runner).
3. The persona checks. These need `research/raw/`.

## Project layout

```text
src/
  app/        app shell, routes, global styles
  pages/      overview, personas, posts (hidden)
  widgets/    site-header, persona-table, persona-cards
  features/   filter-personas: search, filters, remembered between visits
  entities/   persona: type, store (loads /api/personas), faith chip
  shared/     api (HTTP helper), lib (mediaQuery), ui (dialog)
server/
  src/        Express app, Reddit client, import of saved JSON pages, subreddit list
  data/       personas.json, the 100 personas the API serves
  test/       server tests
research/
  personas.src.mjs       the personas, written from the posts
  build-personas.mjs     builds server/data/personas.json
  validate-personas.mjs  checks it against the posts
  ASSUMPTIONS.md         decisions and assumptions
  json/, raw/            saved Reddit pages and imported posts (git-ignored)
```

## Known limitations and next steps

- **No Reddit API access yet.** The yellow notice on the Personas page ("The backend has no Reddit
  API keys yet…") is expected. With approved keys, the server checks every source live,
  `npm run collect` can fetch posts, and the "Live Reddit posts" page can be turned back on.
- **A fresh clone can't rebuild the personas.** The saved posts in `research/raw/` are not in the
  repository, so the build and validator scripts need them collected again first (see
  [Getting the Reddit posts](#getting-the-reddit-posts)). The app itself runs without them.
- **Only 7 subreddits.** More communities, for example on recovery or caregiving, would widen the
  set of problems.

Licensed under the MIT License (see `LICENSE`).
