// What counts as a sign that a post is from the US, and what counts as a sign that it is not.
// Used by build-personas.mjs (to set usEvidence) and validate-personas.mjs (to check it).

const STATES = 'Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington state|West Virginia|Wisconsin|Wyoming';

export const US_SIGNAL = new RegExp(
  `\\b(${STATES}|USA|U\\.S\\.|America|American|Thanksgiving|Fourth of July|4th of July|Medicaid|Medicare|copay|401k|insurance|Walmart|Costco|NJ|VA)\\b|\\$\\d`,
  'i',
);

export const NON_US_SIGNAL = /£|€|\bNHS\b|\bmum\b|\bmums\b|\bUK\b|\bEngland\b|\bScotland\b|\bIreland\b|\bAustralia\b|\bCanada\b|\bCanadian\b|\bOttawa\b|\bToronto\b|\bIndia\b|\bPhilippines\b|\bNigeria\b|\bGermany\b|\bBrazil\b|\bSouth Africa\b|\bKenya\b|\bcolour\b|\bfavourite\b|\bR\d{1,3}(,\d{3})+\b|\brands?\b/i;

/** The matched US signal in a post, or null. */
export function usSignal(post) {
  const m = US_SIGNAL.exec(`${post.title}\n${post.body}`);
  return m ? m[0] : null;
}

/** The matched non-US signal in a post, or null. */
export function nonUsSignal(post) {
  const m = NON_US_SIGNAL.exec(`${post.title}\n${post.body}`);
  return m ? m[0] : null;
}
