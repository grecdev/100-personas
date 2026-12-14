import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteHeader } from '@/widgets/site-header';

/** App shell: the site header, then the page for the current route (see app/routes/routes.ts). */
@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  imports: [SiteHeader, RouterOutlet],
})
export class App {}
