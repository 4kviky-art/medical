import { Component, inject, signal } from '@angular/core';
import * as QRCode from 'qrcode';
import { Site } from '../site';

/** A4 page to print and place at the billing counter. */
@Component({
  template: `
    @let s = site.store()!;
    <section class="wrap sec poster-page">
      <div class="noprint">
        <h1>बिलिंग काउंटर का QR पोस्टर</h1>
        <p>Print this page on A4 paper and place it where customers can see it at the billing counter. Print it only after the store’s final domain is working, because the code opens the address shown below it.</p>
        @if (s.qrCode && !broken()) {
          <p>This QR picture comes from the QR code link in the store’s Sheet. Scan it once before printing, and check that it opens the address shown below it.</p>
        }
        <p class="acts">
          <button type="button" class="btn" (click)="print()">Print poster</button>
          @if (code()) {
            <a class="btn plain" [href]="code()" [download]="s.name.en + ' QR.png'">Download QR picture</a>
          }
        </p>
      </div>
      <article class="poster">
        <p class="p-name">{{ s.name.en }}</p>
        @if (site.hindi(s.name); as hi) {
          <p class="p-en" lang="hi">{{ hi }}</p>
        }
        <p class="p-ask">लाइसेंस, फार्मासिस्ट और दवा का स्टॉक देखने के लिए स्कैन करें</p>
        <p class="p-ask2">Scan to see our licence, pharmacist and medicine stock</p>
        @if (s.qrCode && !broken()) {
          <img [src]="s.qrCode" alt="QR code" width="360" height="360" referrerpolicy="no-referrer" (error)="broken.set(true)" />
        } @else if (code()) {
          <img [src]="code()" alt="QR code" width="360" height="360" />
        }
        <p class="p-url">{{ shown }}</p>
        <p class="p-lic">ड्रग लाइसेंस नं. {{ s.licences.join(', ') }}</p>
        @if (s.sample) {
          <p class="p-lic"><strong>SAMPLE / नमूना</strong></p>
        }
      </article>
    </section>
  `,
})
export class Qr {
  protected readonly site = inject(Site);
  private readonly url = `${location.origin}/${this.site.query ? `?store=${encodeURIComponent(this.site.query)}` : ''}`;
  protected readonly shown = this.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  protected readonly code = signal('');
  protected readonly broken = signal(false);
  constructor() {
    QRCode.toDataURL(this.url, { errorCorrectionLevel: 'M', margin: 2, width: 1080 }).then((c) => this.code.set(c));
  }
  protected print() {
    window.print();
  }
}
