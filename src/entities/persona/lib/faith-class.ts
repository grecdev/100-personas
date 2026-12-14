import { FAITHS, Faith } from '../model/types';

/** CSS class (f0–f4) that gives each faith stance its color; the colors are in the global styles. */
export function faithClass(f: string): string {
  return 'f' + FAITHS.indexOf(f as Faith);
}
