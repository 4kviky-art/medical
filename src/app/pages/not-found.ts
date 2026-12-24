import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Site } from '../site';

@Component({
  imports: [RouterLink],
  template: `<section class="wrap sec">
    <h1>{{ site.w('notFound') }}</h1>
    <p><a routerLink="/" queryParamsHandling="preserve">{{ site.w('home') }}</a></p>
  </section>`,
})
export class NotFound {
  protected readonly site = inject(Site);
}
