# Assumptions and decisions

- **Audience**: a mix of believers and skeptics. Personas span five faith stances, in this mix:
  20 committed believers, 25 struggling believers, 20 lapsed / deconstructing, 20 spiritual seekers,
  15 skeptics.
- **Sources**: public Reddit posts from the last 12 months. Reddit's API needs approval, so the posts
  were gathered by opening each subreddit's "top of the past year" JSON page by hand in a browser,
  saving it to `research/json/` and running `npm run import` (see the README). 607 posts from
  7 subreddits were imported: GriefSupport, marriageadvice, Anxietyhelp, loneliness, Christianity,
  TrueChristian, Deconstruction. Photo posts count when they have written text; only the text is kept.
- **No addiction personas**: the brief names addiction, but no recovery subreddit was collected
  (the owner chose to skip them), so no persona has addiction as its main problem. Some mention
  drinking or other habits because their source post does.
- **Problem mix follows the data**: Faith, Doubt, Grief, Anxiety, Loneliness and Marriage.
- **US filtering**: only 46 of the 607 posts name a state, US institution, holiday or dollar amount.
  The owner chose "US-plausible, marked": posts with a clear US sign are used first, then posts that
  show no sign of another country (no £/€, NHS, "mum", Canadian or other foreign places). Posts with a
  foreign sign and no US sign are not used. Every persona has `usEvidence`: `confirmed` (a source has
  a US sign) or `likely` (none says where it is from). The app shows it as a label and a filter.
- **Only real details** (decided 2026-12-15): age, gender, location, occupation and household are
  filled in only when a source post states them (or makes them plain, like "my husband" or
  "28M Texas"). Otherwise they are `null` and the app shows "Not mentioned". The validator traces
  every stated age, gender, state and job back to the post text and fails if it can't. Each persona
  also has `fromPost`: short facts that are in the posts. Summary and story only paraphrase the
  posts. Pronouns are "they" when the post doesn't say the poster's gender.
- **Predicted, not reported**: wants, objections, funnel reaction and ad line are our predictions
  from the posts; the app shows them under "Predicted". The faith stance is a segment we assign
  from the subreddit and the post's tone, to hit the 20/25/20/20/15 mix.
- **No real identities**: names are pseudonyms (the app says so), locations are at most a state,
  and no usernames are stored anywhere. Names of people in the posts, exact accident details,
  employers and towns are left out. Raw downloads (`research/json/`, `research/raw/`) are git-ignored.
  Each persona keeps only the post link and a short quote (at most 25 words) from the post.
- **Crisis posts**: personas built on posts that mention suicide or not wanting to go on carry a note
  that the app must show the 988 Suicide & Crisis Lifeline before any verse or chat reply.
- **Specific means usable**: every persona includes what they want, what makes them bounce, how they'd
  react to onboarding questions, the paywall/free trial and push notifications, and an ad line that
  would make them tap (or, for the hardest skeptics, a note that they are not reachable).
- **How the file is made**: `research/personas.src.mjs` holds the personas;
  `node research/build-personas.mjs` writes `server/data/personas.json` (source links, dates and
  subreddits are filled from the posts), and `node research/validate-personas.mjs` checks it:
  100 personas, unique ids, no empty fields, faith mix, every source exists, every quote appears in its
  post, no post used by more than 2 personas, usEvidence correct, 988 note where needed.
  Both need the posts in `research/raw/`, which are only on the machine that collected them.
- **App**: Angular 22.3 (latest at time of writing), standalone + zoneless, signals.
