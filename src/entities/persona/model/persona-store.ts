import { Injectable, computed, signal } from '@angular/core';
import { fetchPersonas } from '../api/persona-api';
import { Persona } from './types';

/** The 100 personas, loaded once from the backend on first use and shared by every page. */
@Injectable({ providedIn: 'root' })
export class PersonaStore {
  readonly personas = signal<Persona[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly liveError = signal<string | null>(null);

  /** Every problem category, sorted A–Z. */
  readonly problems = computed(() =>
    [...new Set(this.personas().map((p) => p.problem))].sort(),
  );

  constructor() {
    fetchPersonas()
      .then((d) => {
        this.personas.set(d.personas);
        this.liveError.set(d.liveError);
      })
      .catch(() => this.error.set('The persona data could not be loaded.'))
      .finally(() => this.loading.set(false));
  }
}
