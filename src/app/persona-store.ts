import { Injectable, computed, effect, signal } from '@angular/core';
import { Persona, Sub } from './persona';

/**
 * The persona data and the table filters, shared by every page.
 * Loads once, on first use; the filters are remembered in localStorage.
 */
@Injectable({ providedIn: 'root' })
export class PersonaStore {
  readonly personas = signal<Persona[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly liveError = signal<string | null>(null);
  readonly subs = signal<Sub[]>([]);

  readonly query = signal('');
  readonly faith = signal('');
  readonly problem = signal('');
  readonly ageBand = signal('');

  readonly problems = computed(() =>
    [...new Set(this.personas().map((p) => p.problem))].sort(),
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
      .then((d: unknown) => this.subs.set(Array.isArray(d) ? d : []))
      .catch(() => {});
    fetch('api/personas')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { personas: Persona[]; liveError: string | null }) => {
        this.personas.set(d.personas);
        this.liveError.set(d.liveError);
      })
      .catch(() => this.error.set('The persona data could not be loaded.'))
      .finally(() => this.loading.set(false));
  }

  reset() {
    this.query.set('');
    this.faith.set('');
    this.problem.set('');
    this.ageBand.set('');
  }

  /** Clear the filters, then filter to one faith stance or one problem. */
  filterTo(kind: 'faith' | 'problem', value: string) {
    this.reset();
    (kind === 'faith' ? this.faith : this.problem).set(value);
  }
}
