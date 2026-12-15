import { Routes } from '@angular/router';
import { OverviewPage } from '@/pages/overview';
import { PersonasPage } from '@/pages/personas';

export const routes: Routes = [
  { path: '', component: OverviewPage, title: 'Overview · Bible Chat personas' },
  { path: 'personas', component: PersonasPage, title: 'Personas · Bible Chat personas' },
  // The 'Live Reddit posts' page (src/pages/posts) is hidden until Reddit approves API access;
  // to bring it back, add { path: 'posts', component: PostsPage, title: 'Live Reddit posts · Bible Chat personas' }
  // and its link in the site header.
  { path: '**', redirectTo: '' },
];
