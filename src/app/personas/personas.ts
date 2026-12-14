import { Component, computed, inject, signal } from '@angular/core';
import { FAITHS, faithClass } from '../persona';
import { PersonaStore } from '../persona-store';

type SortKey = 'id' | 'name' | 'age' | 'location' | 'faith' | 'problem';

/** /personas: the filterable, sortable table and the persona detail panel. */
@Component({
  selector: 'app-personas',
  templateUrl: './personas.html',
  host: { '(document:keydown.escape)': 'close()' },
})
export class Personas {
  readonly store = inject(PersonaStore);
  readonly faiths = FAITHS;
  readonly faithClass = faithClass;
  readonly bands = ['18–29', '30–44', '45–59', '60+'];

  readonly sortKey = signal<SortKey>('id');
  readonly sortDir = signal<1 | -1>(1);
  /** The persona open in the side panel; kept in the URL as #persona-<id>. */
  readonly openId = signal<number | null>(idFromHash());

  readonly rows = computed(() => {
    const q = this.store.query().trim().toLowerCase();
    const f = this.store.faith();
    const pr = this.store.problem();
    const band = this.store.ageBand();
    const key = this.sortKey();
    const dir = this.sortDir();
    return this.store.personas()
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

  readonly open = computed(() => this.store.personas().find((p) => p.id === this.openId()) ?? null);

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
    history.replaceState(history.state, '', location.pathname + location.search + '#persona-' + id);
  }

  close() {
    if (this.openId() === null) return;
    this.openId.set(null);
    history.replaceState(history.state, '', location.pathname + location.search);
  }

  val(e: Event) {
    return (e.target as HTMLInputElement).value;
  }
}

function idFromHash() {
  const m = /^#persona-(\d+)$/.exec(location.hash);
  return m ? +m[1] : null;
}

function bandOf(age: number) {
  return age < 30 ? '18–29' : age < 45 ? '30–44' : age < 60 ? '45–59' : '60+';
}
