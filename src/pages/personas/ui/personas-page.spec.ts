import { TestBed } from '@angular/core/testing';
import { Persona, PersonaStore } from '@/entities/persona';
import { PersonasPage } from './personas-page';

const persona = (id: number, name: string, age: number | null): Persona =>
  ({
    id, name, age, gender: null, location: null, occupation: null, household: null, faith: 'Skeptic', problem: 'Grief',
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

  it('shows "Not mentioned" for unknown ages and keeps them last when sorting', async () => {
    const store = TestBed.inject(PersonaStore);
    const fixture = TestBed.createComponent(PersonasPage);
    while (store.loading()) await new Promise((r) => setTimeout(r));
    store.personas.set([persona(1, 'Cara', null), persona(2, 'Abe', 25), persona(3, 'Bo', 61)]);
    await fixture.whenStable();

    const el: HTMLElement = fixture.nativeElement;
    const ages = () => [...el.querySelectorAll('tbody tr')].map((tr) => tr.querySelectorAll('td')[2].textContent?.trim());
    const click = async () => { el.querySelectorAll('th')[2].querySelector('button')!.click(); await fixture.whenStable(); };

    expect(ages()).toEqual(['Not mentioned', '25', '61']);
    await click();
    expect(ages()).toEqual(['25', '61', 'Not mentioned']);
    await click();
    expect(ages()).toEqual(['61', '25', 'Not mentioned']);
  });

  it('the detail panel marks the name as a pseudonym, the details as from the post and the rest as predicted', async () => {
    const store = TestBed.inject(PersonaStore);
    const fixture = TestBed.createComponent(PersonasPage);
    while (store.loading()) await new Promise((r) => setTimeout(r));
    store.personas.set([{ ...persona(1, 'Cara', null), gender: 'Woman', fromPost: ['Was baptized this spring'] }]);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    (el.querySelector('tbody tr') as HTMLElement).click();
    await fixture.whenStable();

    const panel = el.querySelector('.panel')!;
    expect(panel.querySelector('h2')?.textContent?.trim()).toBe('Cara');
    expect(panel.querySelector('.pseudo')?.textContent).toContain('pseudonym');
    const facts = [...panel.querySelectorAll('dl.facts dd')].map((d) => d.textContent?.trim());
    expect(facts).toEqual(['Not mentioned', 'Woman', 'Not mentioned', 'Not mentioned', 'Not mentioned']);
    expect(panel.querySelector('.from-post')?.textContent).toContain('Was baptized this spring');
    expect(panel.querySelector('.predicted')?.textContent).toContain('Predicted');
    history.replaceState(null, '', location.pathname);
  });
});
