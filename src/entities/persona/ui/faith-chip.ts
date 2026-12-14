import { Component, computed, input } from '@angular/core';
import { faithClass } from '../lib/faith-class';

/** A persona's faith stance as a small colored pill. */
@Component({
  selector: 'app-faith-chip',
  template: '<span [class]="cls()">{{ faith() }}</span>',
})
export class FaithChip {
  readonly faith = input.required<string>();
  protected readonly cls = computed(() => 'chip ' + faithClass(this.faith()));
}
