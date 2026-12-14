import { Component, DestroyRef, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';

/** Below this width the links move into the hamburger menu. Keep in step with site-header.css. */
const MOBILE_QUERY = '(max-width: 560px)';

/**
 * Top bar: the logo and the links to the app's pages (routes in app/routes/routes.ts).
 * On phones the links are in a sidebar that slides in from the hamburger button.
 */
@Component({
  selector: 'app-site-header',
  templateUrl: './site-header.html',
  styleUrl: './site-header.css',
  imports: [RouterLink, RouterLinkActive],
  host: { '(document:keydown.escape)': 'close()' },
})
export class SiteHeader {
  protected readonly links = [
    { path: '/', label: 'Overview', exact: true },
    { path: '/personas', label: 'Personas', exact: false },
    { path: '/posts', label: 'Live Reddit posts', exact: false },
  ];

  /** Whether the mobile sidebar is open. */
  protected readonly open = signal(false);

  private readonly menuButton = viewChild.required<ElementRef<HTMLButtonElement>>('menuButton');
  private readonly closeButton = viewChild.required<ElementRef<HTMLButtonElement>>('closeButton');

  constructor() {
    // Close after a link is followed.
    inject(Router).events
      .pipe(filter((e) => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => this.close());

    // Close when the window grows past the phone layout.
    const mobile = globalThis.matchMedia?.(MOBILE_QUERY);
    const onChange = () => { if (!mobile?.matches) this.close(); };
    mobile?.addEventListener('change', onChange);
    inject(DestroyRef).onDestroy(() => mobile?.removeEventListener('change', onChange));

    // While open, the page behind the sidebar does not scroll.
    effect((onCleanup) => {
      if (!this.open()) return;
      const before = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      onCleanup(() => (document.body.style.overflow = before));
    });
  }

  protected toggle() {
    if (this.open()) this.close();
    else {
      this.open.set(true);
      // The sidebar stops being inert once rendered; then move focus into it.
      setTimeout(() => this.closeButton().nativeElement.focus());
    }
  }

  protected close() {
    if (!this.open()) return;
    this.open.set(false);
    this.menuButton().nativeElement.focus();
  }
}
