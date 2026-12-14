import { HttpError, getJson } from '@/shared/api';
import { Post, Sub } from '../model/types';

/** The subreddits the backend can fetch from, with their topic. */
export function fetchSubreddits(): Promise<Sub[]> {
  return getJson<unknown>('api/subreddits')
    .then((d) => (Array.isArray(d) ? (d as Sub[]) : []))
    .catch(() => []);
}

/** Recent text posts from one subreddit. Rejects with a message fit to show the user. */
export function fetchPosts(sub: string, sort: 'top' | 'new'): Promise<Post[]> {
  const name = encodeURIComponent(sub.replace(/^r\//, ''));
  return getJson<Post[]>(`api/posts?sub=${name}&sort=${sort}`).catch((e: unknown) => {
    const code = e instanceof HttpError ? (e.body as { error?: string } | null)?.error : undefined;
    throw new Error(code === 'reddit_not_configured'
      ? 'The server has no Reddit API keys yet, so it cannot fetch posts.'
      : 'Reddit did not answer. Try again in a minute.');
  });
}
