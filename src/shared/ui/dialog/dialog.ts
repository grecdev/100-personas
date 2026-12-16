import { Component, ElementRef, OnDestroy, afterNextRender, input, output, viewChild } from '@angular/core';

/**
 * A modal dialog built on the native <dialog>: it traps focus, closes on Escape, the × button or a
 * click on the backdrop, and gives focus back to what had it before. The parent shows it with
 * @if and removes it when (closed) fires.
 */
@Component({
  selector: 'app-dialog',
  templateUrl: './dialog.html',
  styleUrl: './dialog.css',
})
export class Dialog implements OnDestroy {
  /** Accessible name, read out when the dialog opens. */
  readonly label = input.required<string>();
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly returnFocus = document.activeElement as HTMLElement | null;

  constructor() {
    afterNextRender(() => {
      const el = this.dialog().nativeElement;
      // showModal is missing in some test DOMs; there the dialog is just shown.
      if (typeof el.showModal === 'function') el.showModal();
      else el.setAttribute('open', '');
    });
  }

  /** Escape fires "cancel"; let the parent decide, so the open state lives in one place. */
  protected onCancel(e: Event) {
    e.preventDefault();
    this.closed.emit();
  }

  /** A click on the dialog element itself, not its content, is a click on the backdrop. */
  protected onClick(e: MouseEvent) {
    if (e.target === this.dialog().nativeElement) this.closed.emit();
  }

  ngOnDestroy() {
    this.returnFocus?.focus?.();
  }
}
