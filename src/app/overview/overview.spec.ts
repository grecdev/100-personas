import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Overview } from './overview';
import { Persona } from '../persona';
import { PersonaStore } from '../persona-store';

const persona = (id: number, faith: Persona['faith'], problem: string): Persona =>
  ({
    id, name: 'P' + id, age: 30, gender: '', location: '', occupation: '', household: '',
    faith, problem, summary: '', story: '', wants: '', objections: '', funnelReaction: '', adHook: '',
    sources: [{ postId: 'p' + id, url: '#', subreddit: 'r/test' + (id % 2), date: '2026-01-01', quote: '' }],
  }) as Persona;

describe('Overview', () => {
  beforeEach(async () => {
    globalThis.fetch = (async () => new Response(JSON.stringify({ personas: [], liveError: null }))) as typeof fetch;
    localStorage.removeItem('pt-filters');
    await TestBed.configureTestingModule({ imports: [Overview], providers: [provideRouter([])] }).compileComponents();
  });

  it('shows totals, and a bar click filters and opens /personas', async () => {
    const store = TestBed.inject(PersonaStore);
    const router = TestBed.inject(Router);
    const went: string[] = [];
    router.navigateByUrl = (async (url: string) => { went.push(url); return true; }) as typeof router.navigateByUrl;
    const fixture = TestBed.createComponent(Overview);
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
    expect(store.faith()).toBe('Skeptic');
    expect(went).toEqual(['/personas']);
  });

  it('shows the loading state before data arrives', async () => {
    const fixture = TestBed.createComponent(Overview);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toMatch(/Loading personas|No personas yet/);
  });
});
