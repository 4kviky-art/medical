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

    @if (!site.stock()) {
      <p class="empty" role="status">{{ site.w('stockLoading') }}</p>
    } @else if (site.stock()!.length) {
      <div class="tools">
        <label>
          <span>{{ site.w('search') }}</span>
          <input type="search" autocomplete="off" [placeholder]="site.w('searchHint')" [value]="query()" (input)="query.set($any($event.target).value)" />
        </label>
        <button type="button" class="btn plain" (click)="download()">{{ site.w('download') }}</button>
      </div>
      @if (groups().length > 1) {
        <div class="chips" role="group" [attr.aria-label]="site.w('group')">
          <button type="button" [attr.aria-pressed]="!group()" (click)="group.set('')">{{ site.w('all') }}</button>
          @for (g of groups(); track g.en) {
            <button type="button" [attr.aria-pressed]="group() === g.en" (click)="group.set(g.en)">{{ site.t(g) }}</button>
          }
        </div>
      }
      <p class="count" role="status">{{ countText() }}</p>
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
      <button type="button" class="btn plain more" (click)="site.loadStock()">{{ site.w('retry') }}</button>
    }
  `,
})
export class StockList {
  protected readonly site = inject(Site);
  protected readonly query = signal('');
  protected readonly group = signal('');
  private readonly all = computed(() =>
    (this.site.stock() ?? []).map((i) => ({
      i,
      key: [i.name.hi, i.name.en, i.generic, i.maker].join(' ').toLowerCase().normalize('NFC'),
    })),
  );
  protected readonly groups = computed(() => [
    ...new Map(this.all().filter((x) => x.i.group.en).map((x) => [x.i.group.en, x.i.group])).values(),
  ]);
  protected readonly has = computed(() => {
    const items = this.site.stock() ?? [];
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
  protected readonly countText = computed(() => {
    const total = this.found().length;
    const now = Math.min(this.shown(), total);
    return this.site.lang() === 'hi' ? `${total} में से ${now} दिख रहे हैं` : `Showing ${now} of ${total}`;
  });
  /** The whole list, whatever is typed in the search box, as a file that Excel opens. */
  protected download() {
    const s = this.site.store()!;
    const types = { general: 'General item', otc: 'Medicine without prescription', rx: 'Prescription medicine' };
    const stock = { yes: 'In stock', ask: 'Call to ask', no: 'Out of stock' };
    const rows = [
      ['Name', 'Name (Hindi)', 'Generic name', 'Company', 'Pack', 'Group', 'Type', 'MRP', 'Purchase price', 'Selling price', 'Stock', 'Stock updated on'],
      ...(this.site.stock() ?? []).map((i) => [
        i.name.en, this.site.hindi(i.name), i.generic, i.maker, i.pack, i.group.en, types[i.type],
        i.mrp, i.purchase, i.selling, stock[i.stock], s.stockUpdatedOn,
      ]),
    ];
    // A leading apostrophe stops Excel from running a cell as a formula.
    const cell = (v: string) => `"${v.replace(/^[=+\-@\t]/, "'$&").replace(/"/g, '""')}"`;
    const csv = '\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `${s.name.en} stock ${s.stockUpdatedOn}.csv`.replace(/[\\/:*?"<>|]+/g, '-');
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  }
  protected rupees = (v: string) => (v ? `₹${v.replace(/^₹\s*/, '')}` : '');
}
