import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Dialog } from './dialog';

@Component({
  imports: [Dialog],
  template: `@if (open()) { <app-dialog label="Persona 7" (closed)="open.set(false)"><p class="inside">Hello</p></app-dialog> }`,
})
class Host {
  readonly open = signal(true);
}

describe('Dialog', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    return { fixture, el, dialog: () => el.querySelector('dialog') };
  }

  it('opens with its label and content', async () => {
    const { dialog } = await setup();
    expect(dialog()?.hasAttribute('open')).toBe(true);
    expect(dialog()?.getAttribute('aria-label')).toBe('Persona 7');
    expect(dialog()?.querySelector('.inside')?.textContent).toBe('Hello');
  });

  it('closes on the × button, on Escape and on a backdrop click, but not on a click inside', async () => {
    for (const act of [
      (d: HTMLDialogElement) => (d.querySelector('.x') as HTMLButtonElement).click(),
      (d: HTMLDialogElement) => d.dispatchEvent(new Event('cancel', { cancelable: true })),
      (d: HTMLDialogElement) => d.dispatchEvent(new MouseEvent('click', { bubbles: true })),
    ]) {
      const { fixture, dialog } = await setup();
      (dialog()!.querySelector('.inside') as HTMLElement).click();
      await fixture.whenStable();
      expect(dialog()).not.toBeNull();
      act(dialog()!);
      await fixture.whenStable();
      expect(dialog()).toBeNull();
    }
  });
});
