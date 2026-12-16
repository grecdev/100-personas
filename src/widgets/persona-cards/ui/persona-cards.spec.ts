import { TestBed } from '@angular/core/testing';
import { Persona } from '@/entities/persona';
import { PersonaCards } from './persona-cards';

const persona = (id: number, location: string | null): Persona =>
  ({
    id, location, faith: 'Skeptic', problem: 'Grief', usEvidence: 'likely', summary: 'Summary ' + id,
    story: '', wants: '', objections: '', funnelReaction: '', adHook: '',
    sources: [{ postId: 'a', url: 'u', subreddit: 'r/x', date: '2026-01-01', quote: 'q' }],
  }) as Persona;

describe('PersonaCards', () => {
  it('shows one card per persona and reports which one was tapped', async () => {
    const fixture = TestBed.createComponent(PersonaCards);
    fixture.componentRef.setInput('personas', [persona(3, 'Texas'), persona(7, null)]);
    const picked: number[] = [];
    fixture.componentInstance.select.subscribe((id) => picked.push(id));
    await fixture.whenStable();

    const cards = [...(fixture.nativeElement as HTMLElement).querySelectorAll('button.card')] as HTMLButtonElement[];
    expect(cards.map((c) => c.querySelector('.id')?.textContent)).toEqual(['#3', '#7']);
    expect(cards[0].querySelector('.summary')?.textContent).toBe('Summary 3');
    expect(cards[0].querySelector('.where')?.textContent).toBe('Texas');
    expect(cards[1].querySelector('.where')?.textContent).toBe('Not mentioned');
    expect(cards[0].querySelector('.foot')?.textContent).toContain('1 source');
    cards[1].click();
    expect(picked).toEqual([7]);
  });
});
