import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { Site } from '../site';

const PAGE = 30;

@Component({
  selector: 'app-stock-list',
  template: `
    @let s = site.store()!;
    <h2>{{ site.w('stockTitle') }}</h2>
    @if (s.stockUpdatedOn) {
      <p class="stamp">{{ site.w('updated') }}: <strong>{{ s.stockUpdatedOn }}</strong></p>
    }
    <p class="intro">{{ site.w('stockNote') }} @if (!s.showsPrescription) {{{ site.w('rxHidden') }}}</p>

    @if (s.stock.length) {
      <div class="tools">
        <label>
          <span>{{ site.w('search') }}</span>
          <input type="search" autocomplete="off" [placeholder]="site.w('searchHint')" [value]="query()" (input)="query.set($any($event.target).value)" />
        </label>
        <p role="status">{{ found().length }} {{ site.w('results') }}</p>
      </div>
      @if (groups().length > 1) {
        <div class="chips" role="group" [attr.aria-label]="site.w('group')">
          <button type="button" [attr.aria-pressed]="!group()" (click)="group.set('')">{{ site.w('all') }}</button>
          @for (g of groups(); track g.en) {
            <button type="button" [attr.aria-pressed]="group() === g.en" (click)="group.set(g.en)">{{ site.t(g) }}</button>
          }
        </div>
      }
      @if (found().length) {
        <table class="stock">
          <thead>
            <tr>
              <th scope="col">{{ site.w('item') }}</th>
              <th scope="col">{{ site.w('maker') }}</th>
              <th scope="col">{{ site.w('pack') }}</th>
              @if (has().purchase) {<th scope="col" class="r">{{ site.w('purchase') }}</th>}
              @if (has().mrp) {<th scope="col" class="r">{{ site.w('mrp') }}</th>}
              @if (has().selling) {<th scope="col" class="r">{{ site.w('selling') }}</th>}
              <th scope="col">{{ site.w('inStock') }}</th>
            </tr>
          </thead>
          <tbody>
            @for (i of found().slice(0, shown()); track $index) {
              <tr>
                <th scope="row">
                  {{ i.name.en }}
                  @if (site.hindi(i.name); as hi) {<small lang="hi">{{ hi }}</small>}
                  @if (i.generic) {<small>{{ i.generic }}</small>}
                  @if (i.type === 'rx') {<em>{{ site.w('rx') }}</em>}
                </th>
                <td [attr.data-l]="site.w('maker')">{{ i.maker }}</td>
                <td [attr.data-l]="site.w('pack')">{{ i.pack }}</td>
                @if (has().purchase) {<td class="r" [attr.data-l]="site.w('purchase')">{{ rupees(i.purchase) }}</td>}
                @if (has().mrp) {<td class="r" [attr.data-l]="site.w('mrp')">{{ rupees(i.mrp) }}</td>}
                @if (has().selling) {<td class="r" [attr.data-l]="site.w('selling')">{{ rupees(i.selling) }}</td>}
                <td class="st"><span [class]="i.stock">{{ site.w(i.stock) }}</span></td>
              </tr>
            }
          </tbody>
        </table>
        @if (found().length > shown()) {
          <button type="button" class="btn more" (click)="shown.set(shown() + 60)">{{ site.w('more') }}</button>
        }
      } @else {
        <p class="empty">{{ site.w('none') }}</p>
      }
    } @else {
      <p class="empty">{{ site.w('stockDown') }}</p>
    }
  `,
})
export class StockList {
  protected readonly site = inject(Site);
  protected readonly query = signal('');
  protected readonly group = signal('');
  private readonly all = computed(() =>
    (this.site.store()?.stock ?? []).map((i) => ({
      i,
      key: [i.name.hi, i.name.en, i.generic, i.maker].join(' ').toLowerCase().normalize('NFC'),
    })),
  );
  protected readonly groups = computed(() => [
    ...new Map(this.all().filter((x) => x.i.group.en).map((x) => [x.i.group.en, x.i.group])).values(),
  ]);
  protected readonly has = computed(() => {
    const items = this.site.store()?.stock ?? [];
    return {
      mrp: items.some((i) => i.mrp),
      purchase: items.some((i) => i.purchase),
      selling: items.some((i) => i.selling),
    };
  });
  protected readonly found = computed(() => {
    const words = this.query().toLowerCase().normalize('NFC').split(/\s+/).filter(Boolean);
    return this.all()
      .filter((x) => (!this.group() || x.i.group.en === this.group()) && words.every((q) => x.key.includes(q)))
      .map((x) => x.i);
  });
  protected readonly shown = linkedSignal({ source: this.found, computation: () => PAGE });
  protected rupees = (v: string) => (v ? `₹${v.replace(/^₹\s*/, '')}` : '');
}
