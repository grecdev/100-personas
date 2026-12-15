import { TestBed } from '@angular/core/testing';
import { Persona, PersonaStore } from '@/entities/persona';
import { PersonasPage } from './personas-page';

const persona = (id: number, name: string, age: number): Persona =>
  ({
    id, name, age, gender: '', location: '', occupation: '', household: '', faith: 'Skeptic', problem: 'Grief',
    summary: '', story: '', wants: '', objections: '', funnelReaction: '', adHook: '', sources: [],
  }) as Persona;

describe('PersonasPage', () => {
  beforeEach(async () => {
    globalThis.fetch = (async () => new Response(JSON.stringify({ personas: [], liveError: null }))) as typeof fetch;
    localStorage.removeItem('pt-filters');
    await TestBed.configureTestingModule({ imports: [PersonasPage] }).compileComponents();
  });

  it('sorts a column ascending, then descending, then back to the original order', async () => {
    const store = TestBed.inject(PersonaStore);
    const fixture = TestBed.createComponent(PersonasPage);
    while (store.loading()) await new Promise((r) => setTimeout(r)); // let the mocked fetch finish first
    store.personas.set([persona(1, 'Cara', 40), persona(2, 'Abe', 25), persona(3, 'Bo', 61)]);
    await fixture.whenStable();

    const el: HTMLElement = fixture.nativeElement;
    const ages = () => [...el.querySelectorAll('tbody tr')].map((tr) => tr.querySelectorAll('td')[2].textContent?.trim());
    const header = el.querySelectorAll('th')[2];
    const click = async () => { header.querySelector('button')!.click(); await fixture.whenStable(); };

    expect(ages()).toEqual(['40', '25', '61']);
    expect(header.getAttribute('aria-sort')).toBe('none');
    await click();
    expect(ages()).toEqual(['25', '40', '61']);
    expect(header.getAttribute('aria-sort')).toBe('ascending');
    await click();
    expect(ages()).toEqual(['61', '40', '25']);
    expect(header.getAttribute('aria-sort')).toBe('descending');
    await click();
    expect(ages()).toEqual(['40', '25', '61']);
    expect(header.getAttribute('aria-sort')).toBe('none');
  });

  it('only the number columns (# and Age) can be sorted', async () => {
    const store = TestBed.inject(PersonaStore);
    const fixture = TestBed.createComponent(PersonasPage);
    while (store.loading()) await new Promise((r) => setTimeout(r));
    store.personas.set([persona(1, 'Cara', 40)]);
    await fixture.whenStable();
    const sortable = [...fixture.nativeElement.querySelectorAll('th button')].map((b: Element) => b.textContent?.trim());
    expect(sortable).toEqual(['#', 'Age']);
  });
});
