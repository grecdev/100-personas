# Assumptions and decisions

- **Audience**: a mix of believers and skeptics. Personas span five faith stances: committed believer,
  struggling believer, lapsed / deconstructing, spiritual seeker, skeptic.
- **Sources**: public Reddit posts from the last 12 months, collected via Reddit's public JSON listings
  (`server/src/collect.js`, official OAuth API). Subreddits cover the life problems the brief names (grief, marriage, anxiety,
  loneliness, addiction) plus money, family, trauma, and faith/doubt communities. Not only Christian ones.
- **US only**: a post is used only when it signals the US (states, US institutions, dollar amounts, US
  terms like "insurance copay", "Thanksgiving").
- **No real identities**: personas are composites. Names are invented, locations are given at state or
  region level, and no usernames are stored anywhere in this repo. Raw downloads are git-ignored.
  Each persona keeps only the post link and a short quote.
- **Specific means usable**: every persona includes what they want, what makes them bounce, and how
  they'd react to onboarding, the paywall and ads.
- **App**: Angular 22.3 (latest at time of writing), standalone + zoneless, signals.
