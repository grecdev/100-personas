import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { SiteHeader } from './site-header';

@Component({ template: '' })
class Blank {}

async function setup(url = '/personas') {
  await TestBed.configureTestingModule({
    imports: [SiteHeader],
    providers: [provideRouter([{ path: '', component: Blank }, { path: 'personas', component: Blank }, { path: 'posts', component: Blank }])],
  }).compileComponents();
  const fixture = TestBed.createComponent(SiteHeader);
  await TestBed.inject(Router).navigateByUrl(url);
  await fixture.whenStable();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

describe('SiteHeader', () => {
  it('links to each page and marks the current one', async () => {
    const { el } = await setup();
    expect([...el.querySelectorAll('.site-nav a')].map((a) => a.getAttribute('href'))).toEqual(['/', '/personas', '/posts']);
    expect([...el.querySelectorAll('.sidebar a')].map((a) => a.getAttribute('href'))).toEqual(['/', '/personas', '/posts']);
    expect(el.querySelector('.brand')?.getAttribute('href')).toBe('/');
    expect(el.querySelector('.site-nav [aria-current="page"]')?.textContent).toContain('Personas');
  });

  it('opens the sidebar from the hamburger and closes it again', async () => {
    const { fixture, el } = await setup();
    const button = el.querySelector<HTMLButtonElement>('.menu-button')!;
    const sidebar = el.querySelector<HTMLElement>('.sidebar')!;
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(sidebar.inert).toBe(true);

    button.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(sidebar.classList).toContain('open');
    expect(sidebar.inert).toBe(false);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(sidebar.classList).not.toContain('open');

    button.click();
    await fixture.whenStable();
    await TestBed.inject(Router).navigateByUrl('/posts');
    await fixture.whenStable();
    expect(sidebar.classList).not.toContain('open');
  });
});
