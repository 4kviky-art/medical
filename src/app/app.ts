import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Site } from './site';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  template: `
    @if (site.store(); as s) {
      <a class="skip" href="#main" (click)="skip($event)">{{ site.w('skip') }}</a>
      @if (s.sample) {
        <p class="sample">{{ site.w('sample') }}</p>
      }
      <header class="top">
        <div class="wrap top-row">
          <a class="top-name" routerLink="/" queryParamsHandling="preserve">{{ site.t(s.name) }}</a>
          <nav aria-label="Main">
            <a routerLink="/" fragment="licence" queryParamsHandling="preserve">{{ site.w('navLicence') }}</a>
            <a routerLink="/" fragment="stock" queryParamsHandling="preserve">{{ site.w('navStock') }}</a>
            <a routerLink="/" fragment="visit" queryParamsHandling="preserve">{{ site.w('navVisit') }}</a>
          </nav>
          <button
            type="button"
            class="lang"
            [attr.lang]="site.lang() === 'hi' ? 'en' : 'hi'"
            (click)="site.lang.set(site.lang() === 'hi' ? 'en' : 'hi')"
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
            <span>{{ site.t(s.name) }}</span>
            <span>{{ site.w('licNo') }} {{ s.licences.join(', ') }}</span>
            <a routerLink="/privacy" queryParamsHandling="preserve">{{ site.w('privacy') }}</a>
          </p>
        </div>
      </footer>
      @if (s.phone) {
        <div class="bar">
          <a class="btn sun" [href]="site.tel(s.phone)">{{ site.w('call') }}</a>
          @if (s.whatsapp) {
            <a class="btn" [href]="site.whatsappUrl(s.whatsapp)" target="_blank" rel="noopener">WhatsApp</a>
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
  protected skip(e: Event) {
    e.preventDefault();
    document.getElementById('main')?.focus();
  }
}
