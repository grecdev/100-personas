import { Component, computed, inject, signal } from '@angular/core';
import { FaithChip, NOT_MENTIONED, PersonaStore, US_EVIDENCE_LABEL } from '@/entities/persona';
import { PersonaFilters, PersonaFiltersForm } from '@/features/filter-personas';

/** Only the number columns can be sorted. */
type SortKey = 'id' | 'age';

/** /personas: the filterable, sortable table and the persona detail panel. */
@Component({
  selector: 'app-personas-page',
  templateUrl: './personas-page.html',
  imports: [PersonaFiltersForm, FaithChip],
  host: { '(document:keydown.escape)': 'close()' },
})
export class PersonasPage {
  protected readonly store = inject(PersonaStore);
  protected readonly filters = inject(PersonaFilters);
  protected readonly usLabel = US_EVIDENCE_LABEL;
  protected readonly none = NOT_MENTIONED;

  /** The column the user sorted by, or null for the original order (by id). */
  protected readonly sortKey = signal<SortKey | null>(null);
  protected readonly sortDir = signal<1 | -1>(1);
  /** The persona open in the side panel; kept in the URL as #persona-<id>. */
  protected readonly openId = signal<number | null>(idFromHash());

  protected readonly rows = computed(() => {
    const matches = this.filters.matches();
    const key = this.sortKey() ?? 'id';
    const dir = this.sortKey() ? this.sortDir() : 1;
    return this.store.personas()
      .filter(matches)
      .sort((a, b) => {
        const x = a[key], y = b[key];
        // Personas whose age isn't mentioned stay at the end in both directions.
        if (x === null || y === null) return x === y ? a.id - b.id : x === null ? 1 : -1;
        return (x - y) * dir;
      });
  });

  protected readonly open = computed(
    () => this.store.personas().find((p) => p.id === this.openId()) ?? null,
  );

  /** Each click on a column goes ascending → descending → back to the original order. */
  protected sort(k: SortKey) {
    if (this.sortKey() !== k) {
      this.sortKey.set(k);
      this.sortDir.set(1);
    } else if (this.sortDir() === 1) {
      this.sortDir.set(-1);
    } else {
      this.sortKey.set(null);
      this.sortDir.set(1);
    }
  }

  protected aria(k: SortKey) {
    return this.sortKey() === k ? (this.sortDir() === 1 ? 'ascending' : 'descending') : 'none';
  }

  protected show(id: number) {
    this.openId.set(id);
    history.replaceState(history.state, '', location.pathname + location.search + '#persona-' + id);
  }

  protected close() {
    if (this.openId() === null) return;
    this.openId.set(null);
    history.replaceState(history.state, '', location.pathname + location.search);
  }
}

function idFromHash() {
  const m = /^#persona-(\d+)$/.exec(location.hash);
  return m ? +m[1] : null;
}
