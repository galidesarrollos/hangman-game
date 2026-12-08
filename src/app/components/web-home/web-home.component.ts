import { Component, inject, ViewEncapsulation } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import links from '../../config/platform-links.json';
import metadata from '../../config/web-home-metadata.json';

@Component({
  selector: 'app-web-home',
  standalone: true,
  templateUrl: './web-home.component.html',
  styleUrls: ['./web-home.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class WebHomeComponent {
  // The web build renders this same template as static HTML, using the same links.
  readonly links = links;

  constructor() {
    inject(Title).setTitle(metadata.title);
    const meta = inject(Meta);
    meta.updateTag({ name: 'description', content: metadata.description });
    meta.removeTag('name="robots"');
    const document = inject(DOCUMENT);
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]') ?? document.createElement('link');
    canonical.rel = 'canonical';
    canonical.href = links.web;
    if (!canonical.isConnected) document.head.appendChild(canonical);
  }
}
