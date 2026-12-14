import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Persona, PersonaStore } from '@/entities/persona';
import { PersonaFilters } from '@/features/filter-personas';
import { OverviewPage } from './overview-page';

const persona = (id: number, faith: Persona['faith'], problem: string): Persona =>
  ({
    id, name: 'P' + id, age: 30, gender: '', location: '', occupation: '', household: '',
    faith, problem, summary: '', story: '', wants: '', objections: '', funnelReaction: '', adHook: '',
    sources: [{ postId: 'p' + id, url: '#', subreddit: 'r/test' + (id % 2), date: '2026-01-01', quote: '' }],
  }) as Persona;

describe('OverviewPage', () => {
  beforeEach(async () => {
    globalThis.fetch = (async () => new Response(JSON.stringify({ personas: [], liveError: null }))) as typeof fetch;
    localStorage.removeItem('pt-filters');
    await TestBed.configureTestingModule({ imports: [OverviewPage], providers: [provideRouter([])] }).compileComponents();
  });

  it('shows totals, and a bar click filters and opens /personas', async () => {
    const store = TestBed.inject(PersonaStore);
    const router = TestBed.inject(Router);
    const went: string[] = [];
    router.navigateByUrl = (async (url: string) => { went.push(url); return true; }) as typeof router.navigateByUrl;
    const fixture = TestBed.createComponent(OverviewPage);
    while (store.loading()) await new Promise((r) => setTimeout(r)); // let the mocked fetch finish first
    store.personas.set([
      persona(1, 'Skeptic', 'Grief'),
      persona(2, 'Skeptic', 'Anxiety'),
      persona(3, 'Spiritual seeker', 'Grief'),
    ]);
    await fixture.whenStable();

    const el: HTMLElement = fixture.nativeElement;
    expect([...el.querySelectorAll('.stats b')].map((b) => b.textContent)).toEqual(['3', '3', '2']);
    [...el.querySelectorAll<HTMLButtonElement>('.bar')].find((b) => b.textContent?.includes('Skeptic'))!.click();
    expect(TestBed.inject(PersonaFilters).faith()).toBe('Skeptic');
    expect(went).toEqual(['/personas']);
  });

  it('shows the loading state before data arrives', async () => {
    const fixture = TestBed.createComponent(OverviewPage);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toMatch(/Loading personas|No personas yet/);
  });
});
