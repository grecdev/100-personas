import { getJson } from '@/shared/api';
import { Persona } from '../model/types';

export interface PersonasResponse {
  personas: Persona[];
  /** Why sources could not be checked live on Reddit, or null. */
  liveError: string | null;
}

export function fetchPersonas(): Promise<PersonasResponse> {
  return getJson<PersonasResponse>('api/personas');
}
