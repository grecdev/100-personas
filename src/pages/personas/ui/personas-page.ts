import { Component, computed, inject, signal } from '@angular/core';
import { FaithChip, NOT_MENTIONED, PersonaStore, US_EVIDENCE_LABEL } from '@/entities/persona';
import { PersonaFilters, PersonaFiltersForm } from '@/features/filter-personas';
import { mediaQuery } from '@/shared/lib';
import { Dialog } from '@/shared/ui';
import { PersonaCards } from '@/widgets/persona-cards';
import { PersonaSortKey, PersonaTable } from '@/widgets/persona-table';

type SortKey = PersonaSortKey;

/** Below this width the list shows cards instead of a table. */
const MOBILE_QUERY = '(max-width: 700px)';

/** /personas: the filters, the persona list (a table, or cards on phones) and the detail dialog. */
@Component({
  selector: 'app-personas-page',
  templateUrl: './personas-page.html',
  imports: [PersonaFiltersForm, FaithChip, Dialog, PersonaTable, PersonaCards],
})
export class PersonasPage {
  protected readonly store = inject(PersonaStore);
  protected readonly filters = inject(PersonaFilters);
  protected readonly usLabel = US_EVIDENCE_LABEL;
  protected readonly none = NOT_MENTIONED;
  /** Phones get cards instead of the table. */
  protected readonly mobile = mediaQuery(MOBILE_QUERY);

  /** The column the user sorted by, or null for the original order (by id). */
  protected readonly sortKey = signal<SortKey | null>(null);
  protected readonly sortDir = signal<1 | -1>(1);
  /** The persona open in the dialog; kept in the URL as #persona-<id>. */
  protected readonly openId = signal<number | null>(idFromHash());

  protected readonly rows = computed(() => {
    const matches = this.filters.matches();
    const key = this.sortKey() ?? 'id';
    const dir = this.sortKey() ? this.sortDir() : 1;
    return this.store.personas()
      .filter(matches)
      .sort((a, b) => {
        return (a[key] - b[key]) * dir;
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
