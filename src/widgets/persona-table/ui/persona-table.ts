import { Component, input, output } from '@angular/core';
import { FaithChip, NOT_MENTIONED, Persona } from '@/entities/persona';

/** Only the # column can be sorted. */
export type PersonaSortKey = 'id';

/** The persona list as a table, for wider screens. Sorting is owned by the parent. */
@Component({
  selector: 'app-persona-table',
  templateUrl: './persona-table.html',
  imports: [FaithChip],
})
export class PersonaTable {
  readonly personas = input.required<Persona[]>();
  /** The sorted column, or null for the original order. */
  readonly sortKey = input<PersonaSortKey | null>(null);
  readonly sortDir = input<1 | -1>(1);
  /** A sortable header was clicked. */
  readonly sortBy = output<PersonaSortKey>();
  /** A row was clicked or Enter was pressed on it; carries the persona id. */
  readonly select = output<number>();

  protected readonly none = NOT_MENTIONED;

  protected aria(k: PersonaSortKey) {
    return this.sortKey() === k ? (this.sortDir() === 1 ? 'ascending' : 'descending') : 'none';
  }
}
