import { Component, inject, signal } from '@angular/core';
import type { Check, Skipped } from '../../shared/store';
import { Site } from '../site';

const LABELS: Record<string, [string, string]> = {
  real: ['Real store details', 'Set Sample website to No in the Store tab once the details are real'],
  name: ['Shop name', 'Fill Store name'],
  licence: ['Drug licence number', 'Fill Drug licence 1 and Drug licence 2 with the real numbers'],
  holder: ['Licence holder', 'Fill Owner or firm name'],
  address: ['Address of the licensed premises', 'Fill Address, City and a 6-digit PIN code'],
  pharmacist: ['Pharmacist name and registration number', 'Fill both pharmacist fields'],
  photo: ['Pharmacist photo', 'Add the photo link, shared as Anyone with the link: Viewer'],
  stock: ['Stock list', 'Add rows to the Stock tab'],
  fresh: ['Stock updated in the last 7 days', 'Update the Stock tab, then change Stock updated on'],
  phone: ['Working mobile number', 'Fill Phone with a 10-digit mobile number'],
};

/** For the person who runs the website: what is ready and what is missing. */
@Component({
  template: `<section class="wrap sec prose">
    <h1>Website check</h1>
    <p>Compares this store’s Google Sheet with the details that press reports say the UP FSDA website order asks for. It cannot confirm legal compliance. Check the final website against the order itself.</p>
    @if (data(); as d) {
      <ul class="checks">
        @for (c of d.checks; track c.key) {
          <li [class.bad]="!c.ok"><b>{{ c.ok ? 'Ready' : 'Missing' }}</b><span>{{ label(c.key)[0] }}@if (!c.ok) {<small>{{ label(c.key)[1] }}</small>}</span></li>
        }
      </ul>
      <p>{{ d.stockCount }} stock rows are shown.</p>
      @if (d.skipped.length) {
        <h2>Rows not shown on the website</h2>
        <ul>
          @for (x of d.skipped; track $index) {
            <li>{{ x.tab }} tab@if (x.row) {, row {{ x.row }}}: {{ x.reason }}</li>
          }
        </ul>
      }
    } @else if (failed()) {
      <p>The check did not load. Reload the page to try again.</p>
    }
  </section>`,
})
export class CheckPage {
  private readonly site = inject(Site);
  protected readonly data = signal<{ checks: Check[]; skipped: Skipped[]; stockCount: number } | null>(null);
  protected readonly failed = signal(false);
  protected label = (k: string) => LABELS[k] ?? [k, ''];
  constructor() {
    this.site
      .api<{ checks: Check[]; skipped: Skipped[]; stockCount: number }>('check')
      .then((d) => this.data.set(d))
      .catch(() => this.failed.set(true));
  }
}
