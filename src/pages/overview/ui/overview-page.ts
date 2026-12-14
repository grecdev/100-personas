import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FAITHS, PersonaStore, faithClass } from '@/entities/persona';
import { PersonaFilters } from '@/features/filter-personas';

/** / (home page): the title, totals and the faith / problem mix of all personas. */
@Component({
  selector: 'app-overview-page',
  templateUrl: './overview-page.html',
  styleUrl: './overview-page.css',
  imports: [RouterLink],
})
export class OverviewPage {
  protected readonly store = inject(PersonaStore);
  protected readonly filters = inject(PersonaFilters);
  private readonly router = inject(Router);
  readonly faithClass = faithClass;

  readonly faithCounts = computed(() =>
    FAITHS.map((f) => ({ f, n: this.store.personas().filter((p) => p.faith === f).length })),
  );

  readonly problemCounts = computed(() => {
    const counts = new Map<string, number>();
    for (const p of this.store.personas()) counts.set(p.problem, (counts.get(p.problem) ?? 0) + 1);
    return [...counts]
      .map(([pr, n]) => ({ pr, n }))
      .sort((a, b) => b.n - a.n || a.pr.localeCompare(b.pr));
  });

  readonly sourceCount = computed(() => this.store.personas().reduce((n, p) => n + p.sources.length, 0));
  readonly subCount = computed(
    () => new Set(this.store.personas().flatMap((p) => p.sources.map((s) => s.subreddit))).size,
  );

  pct(n: number) {
    const t = this.store.personas().length;
    return t ? Math.round((n / t) * 100) : 0;
  }

  /** A bar was clicked: open the persona table filtered to that group. */
  pick(kind: 'faith' | 'problem', value: string) {
    this.filters.filterTo(kind, value);
    this.router.navigateByUrl('/personas');
  }
}
