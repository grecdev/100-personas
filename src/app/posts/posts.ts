import { Component, inject, signal } from '@angular/core';
import { Post } from '../persona';
import { PersonaStore } from '../persona-store';

/** /posts: recent text posts from one subreddit, fetched live through the backend. */
@Component({
  selector: 'app-posts',
  templateUrl: './posts.html',
})
export class Posts {
  readonly store = inject(PersonaStore);
  readonly sub = signal('');
  readonly posts = signal<Post[]>([]);
  readonly postSort = signal<'top' | 'new'>('top');
  readonly postsLoading = signal(false);
  readonly postsError = signal('');

  loadPosts() {
    const sub = this.sub();
    if (!sub) return;
    this.postsLoading.set(true);
    this.postsError.set('');
    fetch(`api/posts?sub=${encodeURIComponent(sub.replace(/^r\//, ''))}&sort=${this.postSort()}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error === 'reddit_not_configured'
          ? 'The server has no Reddit API keys yet, so it cannot fetch posts.'
          : 'Reddit did not answer. Try again in a minute.');
        this.posts.set(d);
      })
      .catch((e: Error) => { this.posts.set([]); this.postsError.set(e.message); })
      .finally(() => this.postsLoading.set(false));
  }

  val(e: Event) {
    return (e.target as HTMLInputElement).value;
  }
}
