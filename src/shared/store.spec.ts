import { describe, expect, it } from 'vitest';
import { buildStore, checks, minutes, notAllowed, parseCsv, phoneNumber, pictureUrl, webUrl } from './store';

const head = ['Show', 'Name', 'Name (Hindi)', 'Generic name', 'Pack', 'Type', 'In stock'];
const stock = (...rows: string[][]) => ({ Stock: [head, ...rows] });

describe('reading the Sheet', () => {
  it('reads quoted commas, quotes and line breaks', () => {
    expect(parseCsv('a,"b, ""c""\nd"\r\n1,2')).toEqual([['a', 'b, "c"\nd'], ['1', '2']]);
  });
  it('reads times in 24-hour and AM/PM form', () => {
    expect([minutes('09:00'), minutes('9:30 PM'), minutes('12 am'), minutes('soon')]).toEqual([540, 1290, 0, NaN]);
  });
  it('cleans phone numbers', () => {
    expect([phoneNumber('+91 98765 43210'), phoneNumber('098765-43210')]).toEqual(['9876543210', '9876543210']);
  });
  it('turns Drive links into pictures and refuses unsafe links', () => {
    expect(pictureUrl('https://drive.google.com/file/d/abc_1/view?usp=sharing')).toContain('thumbnail?id=abc_1');
    expect(webUrl('javascript:alert(1)')).toBe('');
  });
});

describe('content rules', () => {
  it('hides rows without a type, and rows not marked to show', () => {
    const r = buildStore({}, stock(['Yes', 'A', '', '', '', '', 'Yes'], ['No', 'B', '', '', '', 'General item', 'Yes']));
    expect(r.store.stock).toEqual([]);
    expect(r.skipped).toHaveLength(1);
  });
  it('marks prescription medicines, and hides them when switched off', () => {
    const rows = stock(['Yes', 'A', '', '', '', 'Prescription medicine', 'Yes']);
    expect(buildStore({}, rows).store.stock[0].type).toBe('rx');
    expect(buildStore({}, rows, { showPrescription: false }).store.stock).toEqual([]);
  });
  it('shows the sample notice only when the store is set as a sample', () => {
    expect(buildStore({}).store.sample).toBe(false);
    expect(buildStore({}, {}, { sample: true }).store.sample).toBe(true);
  });
  it('opens in Hindi unless the store is set to English', () => {
    expect(buildStore({}).store.language).toBe('hi');
    expect(buildStore({}, {}, { language: 'en' }).store.language).toBe('en');
  });
  it('reads the colour theme, and stays green when the name is unknown', () => {
    const pick = (v: string) => buildStore({ 'Colour theme': [v, ''] }).store.theme;
    expect([pick(' Blue '), pick(''), pick('constructor')]).toEqual(['blue', 'green', 'green']);
  });
  it('reads the shop photo and QR code from Drive links', () => {
    const s = buildStore({ 'QR code link': ['https://drive.google.com/file/d/qr1/view', ''] }).store;
    expect(s.qrCode).toContain('thumbnail?id=qr1');
    expect(s.shopPhoto).toBe('');
  });
  it('skips offers and claims in both languages', () => {
    for (const t of ['20% off', 'Flat discount', '10 प्रतिशत छूट', 'गारंटी से ठीक']) expect(notAllowed(t)).toBe(true);
    for (const t of ['Sugar free sweetener', 'Alcohol-free wipes', 'पर्चा लाइए']) expect(notAllowed(t)).toBe(false);
    expect(buildStore({ Notice: ['', '50% off today'] }).store.notice.en).toBe('');
  });
  it('flags stock that is older than a week', () => {
    const s = buildStore({ 'Stock updated on': ['1 Dec 2026', ''] }).store;
    const fresh = (d: string) => checks(s, new Date(d)).find((c) => c.key === 'fresh')?.ok;
    expect([fresh('2026-12-05'), fresh('2026-12-20')]).toEqual([true, false]);
  });
});
