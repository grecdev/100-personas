import { Component, input, output } from '@angular/core';
import { FaithChip, NOT_MENTIONED, Persona, US_EVIDENCE_LABEL } from '@/entities/persona';

/** The persona list as cards, for phones. */
@Component({
  selector: 'app-persona-cards',
  templateUrl: './persona-cards.html',
  styleUrl: './persona-cards.css',
  imports: [FaithChip],
})
export class PersonaCards {
  readonly personas = input.required<Persona[]>();
  /** A card was tapped; carries the persona id. */
  readonly select = output<number>();

  protected readonly none = NOT_MENTIONED;
  protected readonly usLabel = US_EVIDENCE_LABEL;
}
