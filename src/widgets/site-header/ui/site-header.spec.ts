import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { SiteHeader } from './site-header';

@Component({ template: '' })
class Blank {}

describe('SiteHeader', () => {
  it('links to each page and marks the current one', async () => {
    await TestBed.configureTestingModule({
      imports: [SiteHeader],
      providers: [provideRouter([{ path: '', component: Blank }, { path: 'personas', component: Blank }, { path: 'posts', component: Blank }])],
    }).compileComponents();
    const fixture = TestBed.createComponent(SiteHeader);
    await TestBed.inject(Router).navigateByUrl('/personas');
    await fixture.whenStable();

    const el: HTMLElement = fixture.nativeElement;
    expect([...el.querySelectorAll('nav a')].map((a) => a.getAttribute('href'))).toEqual(['/', '/personas', '/posts']);
    expect(el.querySelector('.brand')?.getAttribute('href')).toBe('/');
    expect(el.querySelector('[aria-current="page"]')?.textContent).toContain('Personas');
  });
});
