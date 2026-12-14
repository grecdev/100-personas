export type Faith = 'Committed believer' | 'Struggling believer' | 'Lapsed / deconstructing' | 'Spiritual seeker' | 'Skeptic';

export interface Source {
  url: string;          // link to the Reddit post (no usernames)
  subreddit: string;    // e.g. r/GriefSupport
  date: string;         // YYYY-MM-DD, within the last 12 months
  quote: string;        // short line in the poster's own words
}

export interface Persona {
  id: number;
  name: string;           // fictional first name only
  age: number;
  gender: string;
  location: string;       // US region / state, never a town small enough to identify anyone
  occupation: string;
  household: string;
  faith: Faith;
  problem: string;        // problem category, e.g. Grief, Marriage, Anxiety
  summary: string;        // one line: who they are right now
  story: string;          // 2–4 sentences of situation
  wants: string;          // what they want from an app like this
  objections: string;     // what makes them bounce
  funnelReaction: string; // how they'd react to onboarding / paywall / ads
  adHook: string;         // a message that would make them tap
  sources: Source[];
}
