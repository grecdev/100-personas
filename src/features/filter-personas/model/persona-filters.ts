import { Injectable, computed, effect, signal } from '@angular/core';
import { Persona } from '@/entities/persona';

const STORAGE_KEY = 'pt-filters';

/**
 * Filters for the persona list: free-text search, faith stance, problem and US evidence.
 * Shared app-wide, so another page can set a filter and open the list.
 * All but the search are remembered in localStorage between visits.
 */
@Injectable({ providedIn: 'root' })
export class PersonaFilters {
  readonly query = signal('');
  readonly faith = signal('');
  readonly problem = signal('');
  readonly us = signal('');

  /** A predicate for the current filters, recomputed when any of them changes. */
  readonly matches = computed(() => {
    const q = this.query().trim().toLowerCase();
    const f = this.faith();
    const pr = this.problem();
    const us = this.us();
    return (p: Persona) =>
      (!us || p.usEvidence === us) &&
      (!f || p.faith === f) &&
      (!pr || p.problem === pr) &&
      (!q || searchText(p).includes(q));
  });

  constructor() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
      if (saved.faith) this.faith.set(saved.faith);
      if (saved.problem) this.problem.set(saved.problem);
      if (saved.us) this.us.set(saved.us);
    } catch {}
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ faith: this.faith(), problem: this.problem(), us: this.us() }),
        );
      } catch {}
    });
  }

  reset() {
    this.query.set('');
    this.faith.set('');
    this.problem.set('');
    this.us.set('');
  }

  /** Clear the filters, then filter to one faith stance or one problem. */
  filterTo(kind: 'faith' | 'problem', value: string) {
    this.reset();
    (kind === 'faith' ? this.faith : this.problem).set(value);
  }
}

function searchText(p: Persona) {
  return [p.name, p.location ?? '', p.summary, p.story, p.problem, p.faith,
    ...(p.fromPost ?? []),
    ...p.sources.map((s) => s.subreddit + ' ' + s.quote)]
    .join(' ')
    .toLowerCase();
}
