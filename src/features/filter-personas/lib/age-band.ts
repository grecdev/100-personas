import { NOT_MENTIONED } from '@/entities/persona';

export const AGE_BANDS = ['18–29', '30–44', '45–59', '60+', NOT_MENTIONED] as const;
export type AgeBand = (typeof AGE_BANDS)[number];

/** The band for an age; NOT_MENTIONED when the source posts don't give one. */
export function ageBandOf(age: number | null): AgeBand {
  if (age === null) return NOT_MENTIONED;
  return age < 30 ? '18–29' : age < 45 ? '30–44' : age < 60 ? '45–59' : '60+';
}
