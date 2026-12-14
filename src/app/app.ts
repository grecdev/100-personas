import { Component, computed, effect, signal } from '@angular/core';
import { Faith, Persona, Post, Sub } from './persona';

type SortKey = 'id' | 'name' | 'age' | 'location' | 'faith' | 'problem';

const FAITHS: Faith[] = [
  'Committed believer',
  'Struggling believer',
  'Lapsed / deconstructing',
  'Spiritual seeker',
  'Skeptic',
];

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  readonly faiths = FAITHS;
  readonly personas = signal<Persona[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly liveError = signal<string | null>(null);
  readonly view = signal<'overview' | 'personas' | 'posts'>('overview');

  readonly subs = signal<Sub[]>([]);
  readonly sub = signal('');
  readonly posts = signal<Post[]>([]);
  readonly postSort = signal<'top' | 'new'>('top');
  readonly postsLoading = signal(false);
  readonly postsError = signal('');

  readonly query = signal('');
  readonly faith = signal('');
  readonly problem = signal('');
  readonly ageBand = signal('');
  readonly sortKey = signal<SortKey>('id');
  readonly sortDir = signal<1 | -1>(1);
  readonly openId = signal<number | null>(null);

  readonly problems = computed(() =>
    [...new Set(this.personas().map((p) => p.problem))].sort(),
  );

  readonly bands = ['18–29', '30–44', '45–59', '60+'];

  readonly rows = computed(() => {
    const q = this.query().trim().toLowerCase();
    const f = this.faith();
    const pr = this.problem();
    const band = this.ageBand();
    const key = this.sortKey();
    const dir = this.sortDir();
    return this.personas()
      .filter((p) => !f || p.faith === f)
      .filter((p) => !pr || p.problem === pr)
      .filter((p) => !band || bandOf(p.age) === band)
      .filter(
        (p) =>
          !q ||
          [p.name, p.location, p.occupation, p.summary, p.story, p.problem, p.faith,
            ...p.sources.map((s) => s.subreddit + ' ' + s.quote)]
            .join(' ')
            .toLowerCase()
            .includes(q),
      )
      .sort((a, b) => {
        const x = a[key];
        const y = b[key];
        return (typeof x === 'number' ? x - (y as number) : String(x).localeCompare(String(y))) * dir;
      });
  });

  readonly open = computed(() => this.personas().find((p) => p.id === this.openId()) ?? null);

  readonly faithCounts = computed(() =>
    FAITHS.map((f) => ({ f, n: this.personas().filter((p) => p.faith === f).length })),
  );

  readonly problemCounts = computed(() => {
    const all = this.personas();
    return this.problems()
      .map((pr) => ({ pr, n: all.filter((p) => p.problem === pr).length }))
      .sort((a, b) => b.n - a.n);
  });

  readonly sourceCount = computed(() => this.personas().reduce((n, p) => n + p.sources.length, 0));
  readonly subCount = computed(
    () => new Set(this.personas().flatMap((p) => p.sources.map((s) => s.subreddit))).size,
  );

  constructor() {
    try {
      const saved = JSON.parse(localStorage.getItem('pt-filters') ?? '{}');
      if (saved.faith) this.faith.set(saved.faith);
      if (saved.problem) this.problem.set(saved.problem);
      if (saved.ageBand) this.ageBand.set(saved.ageBand);
    } catch {}
    effect(() => {
      try {
        localStorage.setItem(
          'pt-filters',
          JSON.stringify({ faith: this.faith(), problem: this.problem(), ageBand: this.ageBand() }),
        );
      } catch {}
    });
    fetch('api/subreddits')
      .then((r) => (r.ok ? r.json() : []))
      .then((d: Sub[]) => this.subs.set(d))
      .catch(() => {});
    fetch('api/personas')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { personas: Persona[]; liveError: string | null }) => {
        this.personas.set(d.personas);
        this.liveError.set(d.liveError);
        const m = /^#persona-(\d+)$/.exec(location.hash);
        if (m) this.openId.set(+m[1]);
      })
      .catch(() => this.error.set('The persona data could not be loaded.'))
      .finally(() => this.loading.set(false));
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.close();
    });
  }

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

  sort(k: SortKey) {
    if (this.sortKey() === k) this.sortDir.update((d) => (d === 1 ? -1 : 1));
    else {
      this.sortKey.set(k);
      this.sortDir.set(1);
    }
  }

  aria(k: SortKey) {
    return this.sortKey() === k ? (this.sortDir() === 1 ? 'ascending' : 'descending') : 'none';
  }

  show(id: number) {
    this.openId.set(id);
    history.replaceState(null, '', '#persona-' + id);
  }

  close() {
    this.openId.set(null);
    history.replaceState(null, '', location.pathname + location.search);
  }

  reset() {
    this.query.set('');
    this.faith.set('');
    this.problem.set('');
    this.ageBand.set('');
  }

  pct(n: number) {
    const t = this.personas().length;
    return t ? Math.round((n / t) * 100) : 0;
  }

  faithClass(f: string) {
    return 'f' + FAITHS.indexOf(f as Faith);
  }

  val(e: Event) {
    return (e.target as HTMLInputElement).value;
  }

  /** From the overview, open the persona table filtered to one group. */
  showGroup(kind: 'faith' | 'problem', value: string): void {
    this.reset();
    (kind === 'faith' ? this.faith : this.problem).set(value);
    this.view.set('personas');
    scrollTo({ top: 0 });
  }

  go(v: 'overview' | 'personas' | 'posts'): void {
    this.view.set(v);
    scrollTo({ top: 0 });
  }
}

function bandOf(age: number) {
  return age < 30 ? '18–29' : age < 45 ? '30–44' : age < 60 ? '45–59' : '60+';
}
