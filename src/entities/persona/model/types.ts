export type Faith = 'Committed believer' | 'Struggling believer' | 'Lapsed / deconstructing' | 'Spiritual seeker' | 'Skeptic';

export const FAITHS: Faith[] = [
  'Committed believer',
  'Struggling believer',
  'Lapsed / deconstructing',
  'Spiritual seeker',
  'Skeptic',
];

/**
 * How sure we are the persona's source posts are from the US.
 * confirmed: a source names a state, US institution, holiday or dollar amount.
 * likely: no source says where it is from, and none shows a sign of another country.
 */
export type UsEvidence = 'confirmed' | 'likely';

export const US_EVIDENCE_LABEL: Record<UsEvidence, string> = {
  confirmed: 'US confirmed',
  likely: 'US likely',
};

export interface Source {
  postId: string;       // Reddit post id; the backend refreshes it from the API
  url: string;          // link to the Reddit post (no usernames)
  title?: string;       // filled live by the backend
  score?: number;
  comments?: number;
  live?: boolean | null; // true: still on Reddit, false: deleted/removed, null: not checked
  subreddit: string;    // e.g. r/GriefSupport
  date: string;         // YYYY-MM-DD, within the last 12 months
  quote: string;        // short line in the poster's own words
}

/** Shown in place of a detail the source posts don't state. */
export const NOT_MENTIONED = 'Not mentioned';

export interface Persona {
  id: number;
  name: string;           // pseudonym: never the poster's name
  // Each detail is set only when a source post states it; null means the posts don't say.
  age: number | null;
  gender: string | null;
  location: string | null;   // US state at most, never a town small enough to identify anyone
  occupation: string | null;
  household: string | null;
  fromPost?: string[];    // short facts that are in the source posts
  faith: Faith;
  problem: string;        // problem category, e.g. Grief, Marriage, Anxiety
  summary: string;        // one line: who they are right now
  story: string;          // 2–4 sentences of situation
  // Our predictions, not things the poster said:
  wants: string;          // what they want from an app like this
  objections: string;     // what makes them bounce
  funnelReaction: string; // how they'd react to onboarding / paywall / ads
  adHook: string;         // a message that would make them tap
  usEvidence?: UsEvidence;
  sources: Source[];
}
