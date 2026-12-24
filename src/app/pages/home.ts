import { Component, computed, inject, signal } from '@angular/core';
import { DAYS } from '../words';
import { Site } from '../site';
import { Icon } from '../icon';
import { Shelf } from './shelf';
import { StockList } from './stock-list';

@Component({
  selector: 'app-home',
  imports: [StockList, Icon, Shelf],
  template: `
    @let s = site.store()!;
    <section class="board">
      <div class="wrap">
        <div class="sign">
          <div class="sign-text">
          <h1>{{ s.name.en }}</h1>
          @if (site.hindi(s.name); as hi) {
            <p class="hi-name" lang="hi">{{ hi }}</p>
          }
          <p class="desc">{{ site.t(s.description) }}</p>
          @if (s.since) {
            <p>{{ site.lang() === 'hi' ? s.since + ' ' + site.w('since') : site.w('since') + ' ' + s.since }}</p>
          }
          <p class="tag">{{ site.t(s.tagline) }}</p>
          <div class="acts">
            @if (s.phone) {
              <a class="btn sun in-bar" [href]="site.tel(s.phone)"><app-icon name="phone" />{{ site.w('call') }}</a>
            }
            @if (s.whatsapp) {
              <a class="btn line" [class.in-bar]="s.phone" [href]="site.whatsappUrl(s.whatsapp)" target="_blank" rel="noopener"><app-icon name="chat" />{{ site.w('whatsapp') }}</a>
            }
            @if (s.mapsUrl) {
              <a class="btn line" [href]="s.mapsUrl" target="_blank" rel="noopener"><app-icon name="map" />{{ site.w('directions') }}</a>
            }
          </div>
          </div>
          <div class="sign-pic">
            @if (s.shopPhoto && !photoBroken()) {
              <img [src]="s.shopPhoto" [alt]="s.name.en" referrerpolicy="no-referrer" (error)="photoBroken.set(true)" />
            } @else {
              <app-shelf />
            }
          </div>
        </div>
        <dl class="facts">
          @if (s.hours.length) {
            <div>
              <dt>{{ site.w('shopNow') }}</dt>
              <dd [class.shut]="site.openTill() === null">
                @if (site.openTill() === null) {
                  {{ site.w('closedNow') }}
                } @else if (site.lang() === 'hi') {
                  {{ site.w('openNow') }}, {{ site.time(site.openTill()!) }} {{ site.w('until') }}
                } @else {
                  {{ site.w('openNow') }} {{ site.w('until') }} {{ site.time(site.openTill()!) }}
                }
              </dd>
            </div>
          }
          @if (s.licences.length) {
            <div><dt>{{ site.w('licNo') }}</dt><dd>{{ site.licenceNos(s) }}</dd></div>
          }
          @if (s.pharmacist.registration) {
            <div><dt>{{ site.w('pharmacistReg') }}</dt><dd>{{ s.pharmacist.registration }}</dd></div>
          }
        </dl>
      </div>
    </section>

    @if (s.hours.length) {
      <section class="wrap strip" [attr.aria-label]="site.w('hours')">
        <ol class="blister">
          @for (h of s.hours; track $index) {
            <li [class.now]="$index === site.now().day" [class.shut]="!h.open" [attr.aria-current]="$index === site.now().day ? 'date' : null">
              <b>{{ site.t(days[$index]) }}</b>
              @if (h.open) {
                <span>{{ site.time(h.from) }}</span><span>{{ site.time(h.to) }}</span>
              } @else {
                <span>{{ site.w('closed') }}</span>
              }
            </li>
          }
        </ol>
      </section>
    }

    @if (site.t(s.notice)) {
      <p class="wrap"><span class="notice">{{ site.t(s.notice) }}</span></p>
    }

    <section id="licence" class="wrap sec">
      <h2>{{ site.w('licenceTitle') }}</h2>
      <p class="intro">{{ site.w('licenceIntro') }}</p>
      <div class="frames">
        <article class="frame">
          <h3>{{ site.w('drugLicence') }}</h3>
          <dl>
            <div><dt>{{ site.w('shopName') }}</dt><dd>{{ s.name.en }}</dd></div>
            @if (site.t(s.holder)) {
              <div><dt>{{ site.w('holder') }}</dt><dd>{{ site.t(s.holder) }}</dd></div>
            }
            @if (s.licences.length) {
              <div><dt>{{ site.w('licenceNos') }}</dt><dd class="num">@for (l of s.licences; track l.form) {<span><small>{{ site.w('form') }} {{ l.form }}</small>{{ l.no }}</span>}</dd></div>
            }
            <div><dt>{{ site.w('premises') }}</dt><dd>{{ fullAddress() }}</dd></div>
            @if (s.licenceValid) {
              <div><dt>{{ site.w('valid') }}</dt><dd>{{ s.licenceValid }}</dd></div>
            }
            @if (s.gstin) {
              <div><dt>{{ site.w('gst') }}</dt><dd>{{ s.gstin }}</dd></div>
            }
            @if (s.fssai) {
              <div><dt>{{ site.w('fssai') }}</dt><dd>{{ s.fssai }}</dd></div>
            }
          </dl>
        </article>
        @if (s.pharmacist.registration) {
          <article class="frame person">
            <h3>{{ site.w('pharmacist') }}</h3>
            @if (s.pharmacist.photo) {
              <img [src]="s.pharmacist.photo" [alt]="site.t(s.pharmacist.name)" width="132" height="160" referrerpolicy="no-referrer" />
            } @else {
              <span class="nophoto">{{ site.w('photoMissing') }}</span>
            }
            <dl>
              <div><dt>{{ site.w('name') }}</dt><dd>{{ site.t(s.pharmacist.name) }}</dd></div>
              <div><dt>{{ site.w('regNo') }}</dt><dd class="num">{{ s.pharmacist.registration }}</dd></div>
            </dl>
          </article>
        }
      </div>
      @if (s.checkedOn) {
        <p class="small">{{ site.w('checked') }}: {{ s.checkedOn }}</p>
      }
    </section>

    <app-stock-list id="stock" class="wrap sec" />

    <section class="rx">
      <div class="wrap">
        <h2>{{ site.w('rxTitle') }}</h2>
        <ol>
          <li>{{ site.w('rx1') }}</li>
          <li>{{ site.w('rx2') }}</li>
          <li>{{ site.w('rx3') }}</li>
        </ol>
      </div>
    </section>

    @if (s.services.length) {
      <section class="wrap sec split">
        <h2>{{ site.w('services') }}</h2>
        <dl class="serv">
          @for (x of s.services; track $index) {
            <div><dt>{{ site.t(x.title) }}</dt><dd>{{ site.t(x.text) }}</dd></div>
          }
        </dl>
      </section>
    }

    @if (s.photos.length) {
      <section class="wrap sec">
        <h2>{{ site.w('photos') }}</h2>
        <div class="pics">
          @for (p of s.photos; track p.url) {
            <figure>
              <img [src]="p.url" [alt]="site.t(p.caption)" loading="lazy" referrerpolicy="no-referrer" />
              <figcaption>{{ site.t(p.caption) }}</figcaption>
            </figure>
          }
        </div>
      </section>
    }

    @if (s.faqs.length) {
      <section class="wrap sec split">
        <h2>{{ site.w('faqs') }}</h2>
        <div class="faqs">
          @for (f of s.faqs; track $index) {
            <details><summary>{{ site.t(f.q) }}</summary><p>{{ site.t(f.a) }}</p></details>
          }
        </div>
      </section>
    }

    <section id="visit" class="visit">
      <div class="wrap">
        <h2>{{ site.w('visit') }}</h2>
        <div class="cols">
          <div>
            <h3>{{ site.w('address') }}</h3>
            <p>{{ fullAddress() }}</p>
            @if (site.t(s.landmark)) {
              <p>{{ site.t(s.landmark) }}</p>
            }
            @if (s.mapsUrl) {
              <p><a [href]="s.mapsUrl" target="_blank" rel="noopener">{{ site.w('directions') }}</a></p>
            }
          </div>
          <div>
            <h3>{{ site.w('contact') }}</h3>
            @if (s.phone) {
              <p><a [href]="site.tel(s.phone)">{{ site.nice(s.phone) }}</a></p>
            }
            @if (s.whatsapp) {
              <p><a [href]="site.whatsappUrl(s.whatsapp)" target="_blank" rel="noopener">{{ site.w('whatsapp') }}</a></p>
            }
            @if (s.email) {
              <p><a [href]="'mailto:' + s.email">{{ s.email }}</a></p>
            }
          </div>
          @if (s.complaint.phone || s.drugOffice) {
            <div>
              <h3>{{ site.w('complaint') }}</h3>
              @if (s.complaint.phone) {
                <p>{{ site.t(s.complaint.name) }} <a [href]="site.tel(s.complaint.phone)">{{ site.nice(s.complaint.phone) }}</a></p>
              }
              @if (s.drugOffice) {
                <p>{{ site.w('drugOffice') }}: {{ s.drugOffice }}</p>
              }
            </div>
          }
          <div>
            <h3>{{ site.w('side') }}</h3>
            <p>{{ site.w('sideText') }} <a href="tel:18001803024">1800 180 3024</a></p>
            <p>{{ site.w('emergency') }} <a href="tel:112">112</a>, <a href="tel:108">108</a></p>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class Home {
  protected readonly site = inject(Site);
  protected readonly days = DAYS;
  protected readonly photoBroken = signal(false);
  protected readonly fullAddress = computed(() => {
    const s = this.site.store()!;
    const t = this.site.t;
    const district = t(s.district) === t(s.city) ? '' : t(s.district);
    return [t(s.address), t(s.city), district, [t(s.state), s.pin].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  });
}
