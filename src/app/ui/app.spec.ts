import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from '../routes/routes';

describe('App', () => {
  beforeEach(async () => {
    globalThis.fetch = (async (url: string) =>
      new Response(JSON.stringify(String(url).includes('subreddits') ? [] : { personas: [], liveError: null }))) as typeof fetch;
    await TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] }).compileComponents();
  });

  it('creates the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows the overview at /', async () => {
    const harness = await RouterTestingHarness.create('/');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('100 people');
  });

  it('has a route for each page', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/personas');
    expect(harness.routeNativeElement?.querySelector('#q')).toBeTruthy();
    await harness.navigateByUrl('/posts'); // hidden until Reddit API access: goes to the overview
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('100 people');
    await harness.navigateByUrl('/nowhere');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('100 people');
  });
});
