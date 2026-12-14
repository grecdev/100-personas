import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteHeader } from './site-header/site-header';

/** App shell: the site header, then the page for the current route (see app.routes.ts). */
@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  imports: [SiteHeader, RouterOutlet],
})
export class App {}
