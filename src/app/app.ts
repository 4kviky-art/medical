import { ViewportScroller } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Icon } from './icon';
import { Site } from './site';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, Icon],
  template: `
    @if (site.store(); as s) {
      <a class="skip" href="#main" (click)="skip($event)">{{ site.w('skip') }}</a>
      @if (s.sample) {
        <p class="sample">{{ site.w('sample') }}</p>
      }
      <header class="top">
        <div class="wrap top-row">
          <a class="top-name" routerLink="/" queryParamsHandling="preserve">{{ s.name.en }}</a>
          <nav aria-label="Main">
            <a routerLink="/" fragment="licence" queryParamsHandling="preserve">{{ site.w('navLicence') }}</a>
            <a routerLink="/" fragment="stock" queryParamsHandling="preserve">{{ site.w('navStock') }}</a>
            <a routerLink="/" fragment="visit" queryParamsHandling="preserve">{{ site.w('navVisit') }}</a>
          </nav>
          <button
            type="button"
            class="lang"
            [attr.lang]="site.lang() === 'hi' ? 'en' : 'hi'"
            (click)="site.switchLang()"
          >
            {{ site.lang() === 'hi' ? 'English' : 'हिन्दी' }}
          </button>
        </div>
      </header>
      <main id="main" tabindex="-1"><router-outlet /></main>
      <footer class="foot">
        <div class="wrap">
          <p>{{ site.w('footer') }}</p>
          <p class="foot-row">
            <span>{{ s.name.en }}</span>
            <span>{{ site.w('licNo') }} {{ s.licences.join(', ') }}</span>
            <a routerLink="/privacy" queryParamsHandling="preserve">{{ site.w('privacy') }}</a>
          </p>
        </div>
      </footer>
      @if (s.phone) {
        <div class="bar">
          <a class="btn sun" [href]="site.tel(s.phone)"><app-icon name="phone" />{{ site.w('call') }}</a>
          @if (s.whatsapp) {
            <a class="btn" [href]="site.whatsappUrl(s.whatsapp)" target="_blank" rel="noopener"><app-icon name="chat" />WhatsApp</a>
          }
        </div>
      }
    } @else if (site.failed()) {
      <p class="wrap load">वेबसाइट नहीं खुल पाई। पेज दोबारा खोलें। The page did not load. Please reload it.</p>
    }
  `,
})
export class App {
  protected readonly site = inject(Site);
  constructor() {
    // Menu links stop below the sticky header, which is shorter on phones.
    inject(ViewportScroller).setOffset(() => [0, matchMedia('(max-width: 46rem)').matches ? 60 : 72]);
  }
  protected skip(e: Event) {
    e.preventDefault();
    document.getElementById('main')?.focus();
  }
}
