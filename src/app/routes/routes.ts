import { Routes } from '@angular/router';
import { OverviewPage } from '@/pages/overview';
import { PersonasPage } from '@/pages/personas';
import { PostsPage } from '@/pages/posts';

export const routes: Routes = [
  { path: '', component: OverviewPage, title: 'Overview · Bible Chat personas' },
  { path: 'personas', component: PersonasPage, title: 'Personas · Bible Chat personas' },
  { path: 'posts', component: PostsPage, title: 'Live Reddit posts · Bible Chat personas' },
  { path: '**', redirectTo: '' },
];
