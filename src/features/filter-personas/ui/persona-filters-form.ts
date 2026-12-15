import { Component, inject } from '@angular/core';
import { FAITHS, PersonaStore, US_EVIDENCE_LABEL, UsEvidence } from '@/entities/persona';
import { AGE_BANDS } from '../lib/age-band';
import { PersonaFilters } from '../model/persona-filters';

/** The search box and the faith / problem / age / US dropdowns above the persona table. */
@Component({
  selector: 'app-persona-filters-form',
  templateUrl: './persona-filters-form.html',
  styles: ':host { display: block; }',
})
export class PersonaFiltersForm {
  protected readonly filters = inject(PersonaFilters);
  protected readonly store = inject(PersonaStore);
  protected readonly faiths = FAITHS;
  protected readonly bands = AGE_BANDS;
  protected readonly usOptions = (Object.keys(US_EVIDENCE_LABEL) as UsEvidence[])
    .map((value) => ({ value, label: US_EVIDENCE_LABEL[value] }));

  protected val(e: Event) {
    return (e.target as HTMLInputElement).value;
  }
}
