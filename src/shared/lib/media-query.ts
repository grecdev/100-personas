import { DestroyRef, Signal, inject, signal } from '@angular/core';

/**
 * A signal that is true while the CSS media query matches, e.g. '(max-width: 700px)'.
 * Call it in an injection context. Where matchMedia is missing (test DOMs) it stays false.
 */
export function mediaQuery(query: string): Signal<boolean> {
  const list = globalThis.matchMedia?.(query);
  const matches = signal(list?.matches ?? false);
  const onChange = (e: MediaQueryListEvent) => matches.set(e.matches);
  list?.addEventListener('change', onChange);
  inject(DestroyRef).onDestroy(() => list?.removeEventListener('change', onChange));
  return matches.asReadonly();
}
