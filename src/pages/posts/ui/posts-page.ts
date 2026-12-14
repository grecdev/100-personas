import { Component, signal } from '@angular/core';
import { fetchPosts, fetchSubreddits } from '../api/posts-api';
import { Post, Sub } from '../model/types';

/** /posts: recent text posts from one subreddit, fetched live through the backend. */
@Component({
  selector: 'app-posts-page',
  templateUrl: './posts-page.html',
})
export class PostsPage {
  protected readonly subs = signal<Sub[]>([]);
  protected readonly sub = signal('');
  protected readonly posts = signal<Post[]>([]);
  protected readonly postSort = signal<'top' | 'new'>('top');
  protected readonly postsLoading = signal(false);
  protected readonly postsError = signal('');

  constructor() {
    fetchSubreddits().then((d) => this.subs.set(d));
  }

  protected loadPosts() {
    const sub = this.sub();
    if (!sub) return;
    this.postsLoading.set(true);
    this.postsError.set('');
    fetchPosts(sub, this.postSort())
      .then((d) => this.posts.set(d))
      .catch((e: Error) => { this.posts.set([]); this.postsError.set(e.message); })
      .finally(() => this.postsLoading.set(false));
  }

  protected val(e: Event) {
    return (e.target as HTMLInputElement).value;
  }
}
