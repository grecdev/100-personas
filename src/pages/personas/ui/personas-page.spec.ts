import { TestBed } from '@angular/core/testing';
import { Persona, PersonaStore } from '@/entities/persona';
import { PersonasPage } from './personas-page';

const persona = (id: number, location: string | null = null): Persona =>
  ({
    id, location, faith: 'Skeptic', problem: 'Grief',
    summary: '', story: '', wants: '', objections: '', funnelReaction: '', adHook: '', sources: [],
  }) as Persona;

describe('PersonasPage', () => {
  beforeEach(async () => {
    globalThis.fetch = (async () => new Response(JSON.stringify({ personas: [], liveError: null }))) as typeof fetch;
    localStorage.removeItem('pt-filters');
    await TestBed.configureTestingModule({ imports: [PersonasPage] }).compileComponents();
  });

  async function setup(personas: Persona[]) {
    const store = TestBed.inject(PersonaStore);
    const fixture = TestBed.createComponent(PersonasPage);
    while (store.loading()) await new Promise((r) => setTimeout(r)); // let the mocked fetch finish first
    store.personas.set(personas);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('sorts # ascending, then descending, then back to the original order', async () => {
    const { fixture, el } = await setup([persona(2), persona(1), persona(3)]);
    const ids = () => [...el.querySelectorAll('tbody tr')].map((tr) => tr.querySelectorAll('td')[0].textContent?.trim());
    const header = el.querySelectorAll('th')[0];
    const click = async () => { header.querySelector('button')!.click(); await fixture.whenStable(); };

    expect(ids()).toEqual(['1', '2', '3']);
    expect(header.getAttribute('aria-sort')).toBe('none');
    await click();
    expect(ids()).toEqual(['1', '2', '3']);
    expect(header.getAttribute('aria-sort')).toBe('ascending');
    await click();
    expect(ids()).toEqual(['3', '2', '1']);
    expect(header.getAttribute('aria-sort')).toBe('descending');
    await click();
    expect(ids()).toEqual(['1', '2', '3']);
    expect(header.getAttribute('aria-sort')).toBe('none');
  });

  it('has no name, age, gender, work or home-life columns, and only # can be sorted', async () => {
    const { el } = await setup([persona(1, 'Texas'), persona(2)]);
    const headers = [...el.querySelectorAll('th')].map((th) => th.textContent?.trim());
    expect(headers).toEqual(['#', 'Where', 'Faith', 'Problem', 'Right now', 'Sources']);
    expect([...el.querySelectorAll('th button')].map((b) => b.textContent?.trim())).toEqual(['#']);
    const where = [...el.querySelectorAll('tbody tr')].map((tr) => tr.querySelectorAll('td')[1].textContent?.trim());
    expect(where).toEqual(['Texas', 'Not mentioned']);
  });

  it('the detail dialog is titled by number and marks the predictions as predicted', async () => {
    const { fixture, el } = await setup([{ ...persona(1), fromPost: ['Was baptized this spring'] }]);
    (el.querySelector('tbody tr') as HTMLElement).click();
    await fixture.whenStable();

    const panel = el.querySelector('dialog')!;
    expect(panel.getAttribute('aria-label')).toBe('Persona 1');
    expect(panel.querySelector('h2')?.textContent?.trim()).toBe('Persona 1');
    expect(panel.querySelector('.pseudo')?.textContent).toContain('only from the source posts');
    expect([...panel.querySelectorAll('dl.facts dt')].map((d) => d.textContent)).toEqual(['Where']);
    expect(panel.querySelector('dl.facts dd')?.textContent?.trim()).toBe('Not mentioned');
    expect(panel.querySelector('.from-post')?.textContent).toContain('Was baptized this spring');
    expect(panel.querySelector('.predicted')?.textContent).toContain('Predicted');
    history.replaceState(null, '', location.pathname);
  });
});
