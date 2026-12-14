import { TestBed } from '@angular/core/testing';
import { Overview } from './overview';
import { Persona } from '../persona';

const persona = (id: number, faith: Persona['faith'], problem: string): Persona =>
  ({
    id, name: 'P' + id, age: 30, gender: '', location: '', occupation: '', household: '',
    faith, problem, summary: '', story: '', wants: '', objections: '', funnelReaction: '', adHook: '',
    sources: [{ postId: 'p' + id, url: '#', subreddit: 'r/test' + (id % 2), date: '2026-01-01', quote: '' }],
  }) as Persona;

describe('Overview', () => {
  it('shows totals and emits the clicked group', async () => {
    await TestBed.configureTestingModule({ imports: [Overview] }).compileComponents();
    const fixture = TestBed.createComponent(Overview);
    fixture.componentRef.setInput('personas', [
      persona(1, 'Skeptic', 'Grief'),
      persona(2, 'Skeptic', 'Anxiety'),
      persona(3, 'Spiritual seeker', 'Grief'),
    ]);
    const picked: unknown[] = [];
    fixture.componentInstance.pick.subscribe((e) => picked.push(e));
    await fixture.whenStable();

    const el: HTMLElement = fixture.nativeElement;
    expect([...el.querySelectorAll('.stats b')].map((b) => b.textContent)).toEqual(['3', '3', '2']);
    const skeptic = [...el.querySelectorAll<HTMLButtonElement>('.bar')].find((b) => b.textContent?.includes('Skeptic'))!;
    skeptic.click();
    expect(picked).toEqual([{ kind: 'faith', value: 'Skeptic' }]);
  });

  it('shows the loading state before data arrives', async () => {
    await TestBed.configureTestingModule({ imports: [Overview] }).compileComponents();
    const fixture = TestBed.createComponent(Overview);
    fixture.componentRef.setInput('personas', []);
    fixture.componentRef.setInput('loading', true);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Loading personas');
  });
});
