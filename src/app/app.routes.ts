import { Routes } from '@angular/router';
import { Overview } from './overview/overview';
import { Personas } from './personas/personas';
import { Posts } from './posts/posts';

export const routes: Routes = [
  { path: '', component: Overview, title: 'Overview · Bible Chat personas' },
  { path: 'personas', component: Personas, title: 'Personas · Bible Chat personas' },
  { path: 'posts', component: Posts, title: 'Live Reddit posts · Bible Chat personas' },
  { path: '**', redirectTo: '' },
];
