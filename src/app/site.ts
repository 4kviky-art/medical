import { computed, effect, Injectable, signal } from '@angular/core';
import { DayHours, Lang, Store, Text } from '../shared/store';
import { Word, WORDS } from './words';

function readLang(): Lang {
  try {
    return localStorage.getItem('lang') === 'en' ? 'en' : 'hi';
  } catch {
    return 'hi';
  }
}

/** Today's index (Monday = 0) and minutes after midnight, always in India time. */
export function indiaNow(d = new Date()): { day: number; minute: number } {
  const t = new Date(d.getTime() + 330 * 60_000);
  return { day: (t.getUTCDay() + 6) % 7, minute: t.getUTCHours() * 60 + t.getUTCMinutes() };
}

export function openUntil(hours: DayHours[], now: { day: number; minute: number }): number | null {
  const h = hours[now.day];
  const y = hours[(now.day + 6) % 7];
  if (h?.open) {
    const late = h.to <= h.from;
    if (now.minute >= h.from && (late || now.minute < h.to)) return h.to;
  }
  // Yesterday's hours can run past midnight.
  if (y?.open && y.to <= y.from && now.minute < y.to) return y.to;
  return null;
}

@Injectable({ providedIn: 'root' })
export class Site {
  readonly lang = signal<Lang>(readLang());
  readonly store = signal<Store | null>(null);
  readonly failed = signal(false);
  readonly now = signal(indiaNow());
  readonly openTill = computed(() => openUntil(this.store()?.hours ?? [], this.now()));
  /** Keeps ?store=name on preview addresses. */
  readonly query = new URLSearchParams(location.search).get('store');

  constructor() {
    effect(() => {
      document.documentElement.lang = this.lang();
      try {
        localStorage.setItem('lang', this.lang());
      } catch {
        // The choice is simply not remembered.
      }
    });
    setInterval(() => this.now.set(indiaNow()), 30_000);
    this.start();
  }

  private async start() {
    try {
      const inline = document.getElementById('store-data')?.textContent;
      this.store.set(inline ? JSON.parse(inline) : await this.api('store'));
    } catch {
      this.failed.set(true);
    }
  }
  async api<T>(name: string): Promise<T> {
    const res = await fetch(`/api/${name}${this.query ? `?store=${encodeURIComponent(this.query)}` : ''}`);
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  }

  w = (k: Word) => WORDS[k][this.lang()];
  t = (x: Text | undefined) => x?.[this.lang()] ?? '';

  time(m: number): string {
    const h = Math.floor(m / 60) % 24;
    const min = m % 60 ? `:${String(m % 60).padStart(2, '0')}` : '';
    const clock = `${h % 12 || 12}${min}`;
    if (this.lang() === 'en') return `${clock} ${h < 12 ? 'am' : 'pm'}`;
    return `${h < 4 ? 'रात' : h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : h < 20 ? 'शाम' : 'रात'} ${clock}`;
  }
  tel = (n: string) => `tel:+91${n}`;
  nice = (n: string) => (n.length === 10 ? `${n.slice(0, 5)} ${n.slice(5)}` : n);
  whatsappUrl(n: string): string {
    const msg =
      this.lang() === 'hi'
        ? 'नमस्ते, मुझे दवा की उपलब्धता के बारे में पूछना है।'
        : 'Hello, I want to ask whether a medicine is in stock.';
    return `https://wa.me/91${n}?text=${encodeURIComponent(msg)}`;
  }
}
