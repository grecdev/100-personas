import { TestBed } from '@angular/core/testing';
import { Persona } from '@/entities/persona';
import { PersonaFilters } from './persona-filters';

const persona = (over: Partial<Persona>): Persona =>
  ({
    id: 1, name: 'Ana', age: 34, gender: '', location: 'Ohio', occupation: 'Nurse', household: '',
    faith: 'Skeptic', problem: 'Grief', summary: '', story: '', wants: '', objections: '',
    funnelReaction: '', adHook: '', sources: [], ...over,
  }) as Persona;

describe('PersonaFilters', () => {
  beforeEach(() => localStorage.removeItem('pt-filters'));

  it('matches on faith, problem, age band and search text', () => {
    const filters = TestBed.inject(PersonaFilters);
    const ana = persona({});
    const ben = persona({ id: 2, name: 'Ben', age: 61, faith: 'Spiritual seeker', problem: 'Anxiety' });

    expect([ana, ben].filter(filters.matches())).toEqual([ana, ben]);
    filters.faith.set('Skeptic');
    expect([ana, ben].filter(filters.matches())).toEqual([ana]);
    filters.reset();
    filters.ageBand.set('60+');
    expect([ana, ben].filter(filters.matches())).toEqual([ben]);
    filters.reset();
    filters.query.set('nurse');
    expect([ana, ben].filter(filters.matches()).length).toBe(2);
    filters.query.set('ben');
    expect([ana, ben].filter(filters.matches())).toEqual([ben]);
  });

  it('has a "Not mentioned" age band for personas whose posts give no age', () => {
    const filters = TestBed.inject(PersonaFilters);
    const ana = persona({});
    const kim = persona({ id: 2, age: null });
    filters.ageBand.set('Not mentioned');
    expect([ana, kim].filter(filters.matches())).toEqual([kim]);
    filters.ageBand.set('30–44');
    expect([ana, kim].filter(filters.matches())).toEqual([ana]);
  });

  it('filters on US evidence', () => {
    const filters = TestBed.inject(PersonaFilters);
    const ana = persona({ usEvidence: 'confirmed' });
    const ben = persona({ id: 2, usEvidence: 'likely' });
    filters.us.set('confirmed');
    expect([ana, ben].filter(filters.matches())).toEqual([ana]);
    filters.us.set('likely');
    expect([ana, ben].filter(filters.matches())).toEqual([ben]);
    filters.reset();
    expect(filters.us()).toBe('');
  });

  it('filterTo clears the other filters first', () => {
    const filters = TestBed.inject(PersonaFilters);
    filters.query.set('x');
    filters.faith.set('Skeptic');
    filters.filterTo('problem', 'Grief');
    expect([filters.query(), filters.faith(), filters.problem()]).toEqual(['', '', 'Grief']);
  });
});
