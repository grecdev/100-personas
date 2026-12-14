import { Component, computed, input, output } from '@angular/core';
import { FAITHS, Persona, faithClass } from '../persona';

/** Home page: the title, totals and the faith / problem mix of all personas. */
@Component({
  selector: 'app-overview',
  templateUrl: './overview.html',
  styleUrl: './overview.css',
})
export class Overview {
  readonly personas = input.required<Persona[]>();
  readonly loading = input(false);
  readonly error = input('');
  /** Filters currently applied in the persona table, highlighted in the charts. */
  readonly activeFaith = input('');
  readonly activeProblem = input('');

  /** A bar was clicked: show the personas in that group. */
  readonly pick = output<{ kind: 'faith' | 'problem'; value: string }>();
  /** "Browse all personas" was clicked. */
  readonly browse = output<void>();

  readonly faithClass = faithClass;

  readonly faithCounts = computed(() =>
    FAITHS.map((f) => ({ f, n: this.personas().filter((p) => p.faith === f).length })),
  );

  readonly problemCounts = computed(() => {
    const counts = new Map<string, number>();
    for (const p of this.personas()) counts.set(p.problem, (counts.get(p.problem) ?? 0) + 1);
    return [...counts]
      .map(([pr, n]) => ({ pr, n }))
      .sort((a, b) => b.n - a.n || a.pr.localeCompare(b.pr));
  });

  readonly sourceCount = computed(() => this.personas().reduce((n, p) => n + p.sources.length, 0));
  readonly subCount = computed(
    () => new Set(this.personas().flatMap((p) => p.sources.map((s) => s.subreddit))).size,
  );

  pct(n: number) {
    const t = this.personas().length;
    return t ? Math.round((n / t) * 100) : 0;
  }
}
