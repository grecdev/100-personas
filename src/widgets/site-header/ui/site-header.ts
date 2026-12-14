import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/** Top bar: the logo and the links to the app's pages (routes in app/routes/routes.ts). */
@Component({
  selector: 'app-site-header',
  templateUrl: './site-header.html',
  styleUrl: './site-header.css',
  imports: [RouterLink, RouterLinkActive],
})
export class SiteHeader {}
