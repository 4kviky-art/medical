/** Turns the tabs of a store's Google Sheet into the data the website shows. */

export type Lang = 'hi' | 'en';
export type Text = Record<Lang, string>;
export type Fields = Record<string, [string, string]>;
/** Colour themes, each with its browser bar colour. The colours themselves are in styles.css. */
export const THEMES = { green: '#0b4f45', blue: '#12467f', maroon: '#7a1f33', purple: '#4b2e78' };
export type Theme = keyof typeof THEMES;
export const theme = (v: string | null): Theme | null => {
  const name = (v ?? '').trim().toLowerCase();
  return Object.hasOwn(THEMES, name) ? (name as Theme) : null;
};

export type StockType = 'general' | 'otc' | 'rx';
export type TabName = 'Store' | 'Hours' | 'Stock' | 'Services' | 'FAQs' | 'Photos';

export interface StockItem {
  name: Text;
  generic: string;
  maker: string;
  pack: string;
  group: Text;
  type: StockType;
  mrp: string;
  purchase: string;
  selling: string;
  stock: 'yes' | 'ask' | 'no';
}
export interface DayHours {
  open: boolean;
  /** Minutes after midnight, India time. */
  from: number;
  to: number;
}
export interface Store {
  name: Text;
  description: Text;
  sample: boolean;
  language: Lang;
  theme: Theme;
  tagline: Text;
  notice: Text;
  phone: string;
  whatsapp: string;
  email: string;
  address: Text;
  city: Text;
  district: Text;
  state: Text;
  pin: string;
  landmark: Text;
  mapsUrl: string;
  /** Pictures kept in the store's Google Drive folder. Empty when no link is given. */
  shopPhoto: string;
  qrCode: string;
  holder: Text;
  licences: { form: string; no: string }[];
  licenceValid: string;
  pharmacist: { name: Text; registration: string; photo: string };
  gstin: string;
  fssai: string;
  complaint: { name: Text; phone: string };
  drugOffice: string;
  since: string;
  checkedOn: string;
  stockUpdatedOn: string;
  showsPrescription: boolean;
  /** Monday first. Empty when the Hours tab is not filled. */
  hours: DayHours[];
  stock: StockItem[];
  services: { title: Text; text: Text }[];
  faqs: { q: Text; a: Text }[];
  photos: { url: string; caption: Text }[];
  /** True when the Sheet could not be read and only the backup details are shown. */
  backupOnly: boolean;
}
/** Settings that only the person running the website controls. They live in stores.json. */
export interface Settings {
  sample?: boolean;
  showPrescription?: boolean;
  /** Language a first-time visitor sees. */
  language?: Lang;
}
export interface Skipped {
  tab: TabName;
  row: number;
  reason: string;
}

/** Header cells that must be present, so that a wrong tab is never read by mistake. */
export const TABS: Record<TabName, { gid: number; headers: string[] }> = {
  Store: { gid: 101, headers: ['Hindi', 'English'] },
  Hours: { gid: 102, headers: ['Day', 'Open?', 'Opens at', 'Closes at'] },
  Stock: { gid: 103, headers: ['Show', 'Name', 'Type', 'In stock'] },
  Services: { gid: 104, headers: ['Title (Hindi)', 'Title (English)'] },
  FAQs: { gid: 105, headers: ['Question (Hindi)', 'Question (English)'] },
  Photos: { gid: 106, headers: ['Photo link'] },
};

export function parseCsv(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const text = csv.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (c === '\n') {
      row.push(cell.trim());
      rows.push(row);
      row = [];
      cell = '';
    } else if (c !== '\r') cell += c;
  }
  if (cell || row.length) {
    row.push(cell.trim());
    rows.push(row);
  }
  return rows;
}

export function hasHeaders(tab: TabName, rows: string[][]): boolean {
  return TABS[tab].headers.every((h) => rows[0]?.includes(h));
}

/** Discount, gift and cure wording that a medical store website should not carry. */
const NOT_ALLOWED =
  /discount|cash ?back|special offer|free gift|\d+\s*% ?off|buy \d+ get|guarantee|100% (cure|safe|effective)|miracle|permanent cure|छूट|डिस्काउंट|ऑफ़र|ऑफर|मुफ़्त|मुफ्त|गारंटी|कैशबैक|चमत्कार|जड़ से/i;

export function notAllowed(...parts: string[]): boolean {
  return NOT_ALLOWED.test(parts.join(' ').normalize('NFC'));
}

const yes = (v: string) => /^(yes|y|true|हाँ|हां)$/i.test(v);
const digits = (v: string) => v.replace(/\D/g, '');

export function phoneNumber(v: string): string {
  const d = digits(v);
  if (d.length === 12 && d.startsWith('91')) return d.slice(2);
  if (d.length === 11 && d.startsWith('0')) return d.slice(1);
  return d;
}

/** Accepts 21:30, 9:30 PM and 9 pm. */
export function minutes(v: string): number {
  const m = /^(\d{1,2})(?:[:.](\d{2}))?(?::\d{2})?\s*([ap])?\.?m?\.?$/i.exec(v.trim());
  if (!m) return NaN;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (m[3]) h = (h % 12) + (m[3].toLowerCase() === 'p' ? 12 : 0);
  return h > 24 || min > 59 ? NaN : h * 60 + min;
}

/** Only web links are allowed. A Google Drive sharing link becomes a direct picture link. */
export function pictureUrl(v: string): string {
  const url = webUrl(v);
  const id = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*?id=)([\w-]+)/.exec(url)?.[1];
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w1200` : url;
}
export function webUrl(v: string): string {
  try {
    const u = new URL(v);
    return u.protocol === 'https:' ? u.href : '';
  } catch {
    return '';
  }
}

export function storeFields(rows: string[][]): Fields {
  const f: Fields = {};
  for (const r of rows.slice(1)) if (r[0]) f[r[0]] = [r[1] ?? '', r[2] ?? ''];
  return f;
}

/** Rows as objects keyed by the header, with the row number seen in the Sheet. */
function records(rows: string[][] | undefined) {
  if (!rows?.length) return [];
  const head = rows[0];
  return rows
    .slice(1)
    .map((r, i) => ({ row: i + 2, get: (h: string) => r[head.indexOf(h)] ?? '' }))
    .filter((r) => yes(r.get('Show')));
}

const TYPES: Record<string, StockType> = {
  'general item': 'general',
  'medicine without prescription': 'otc',
  'prescription medicine': 'rx',
};

export function buildStore(
  fields: Fields,
  tabs: Partial<Record<TabName, string[][]>> = {},
  settings: Settings = {},
): { store: Store; skipped: Skipped[] } {
  const skipped: Skipped[] = [];
  const skip = (tab: TabName, row: number, reason: string) => skipped.push({ tab, row, reason });
  const raw = (k: string) => fields[k]?.[0] || fields[k]?.[1] || '';
  const text = (hi: string, en: string): Text => ({ hi: hi || en, en: en || hi });
  const field = (k: string) => text(fields[k]?.[0] ?? '', fields[k]?.[1] ?? '');
  const promo = (k: string): Text => {
    const t = field(k);
    if (!notAllowed(t.hi, t.en)) return t;
    skip('Store', Object.keys(fields).indexOf(k) + 2, `${k} mentions an offer or a claim`);
    return text('', '');
  };
  const showsPrescription = settings.showPrescription !== false;

  const stock: StockItem[] = [];
  for (const r of records(tabs.Stock)) {
    const name = r.get('Name');
    const type = TYPES[r.get('Type').toLowerCase()];
    if (!name) skip('Stock', r.row, 'Name is empty');
    else if (!type) skip('Stock', r.row, 'Type is empty or not one of the three choices');
    else if (notAllowed(name, r.get('Name (Hindi)'), r.get('Generic name'), r.get('Pack')))
      skip('Stock', r.row, 'Mentions an offer or a claim');
    else if (type === 'rx' && !showsPrescription)
      skip('Stock', r.row, 'Prescription medicines are switched off for this store');
    else {
      const s = r.get('In stock').toLowerCase();
      stock.push({
        name: text(r.get('Name (Hindi)'), name),
        generic: r.get('Generic name'),
        maker: r.get('Manufacturer'),
        pack: r.get('Pack'),
        group: text(r.get('Group (Hindi)'), r.get('Group (English)')),
        type,
        mrp: r.get('MRP (₹)'),
        purchase: r.get('Purchase price (₹)'),
        selling: r.get('Selling price (₹)'),
        stock: s === 'yes' ? 'yes' : s === 'no' ? 'no' : 'ask',
      });
    }
  }

  const pairs = (tab: 'Services' | 'FAQs', a: string, b: string) =>
    records(tabs[tab]).flatMap((r) => {
      const x = text(r.get(`${a} (Hindi)`), r.get(`${a} (English)`));
      const y = text(r.get(`${b} (Hindi)`), r.get(`${b} (English)`));
      if (!x.hi) return [];
      if (notAllowed(x.hi, x.en, y.hi, y.en)) {
        skip(tab, r.row, 'Mentions an offer or a claim');
        return [];
      }
      return [{ x, y }];
    });

  const hours = (tabs.Hours ?? []).slice(1, 8).map((r, i): DayHours => {
    const from = minutes(r[2] ?? '');
    const to = minutes(r[3] ?? '');
    const open = yes(r[1] ?? '');
    if (open && (isNaN(from) || isNaN(to))) skip('Hours', i + 2, 'Time is not clear. Use 09:00');
    return open && !isNaN(from) && !isNaN(to)
      ? { open: true, from, to }
      : { open: false, from: 0, to: 0 };
  });

  return {
    skipped,
    store: {
      name: field('Store name'),
      description: field('Description'),
      sample: settings.sample === true,
      language: settings.language === 'en' ? 'en' : 'hi',
      theme: theme(raw('Colour theme')) ?? 'green',
      tagline: promo('Main line'),
      notice: promo('Notice'),
      phone: phoneNumber(raw('Phone')),
      whatsapp: phoneNumber(raw('WhatsApp')),
      email: raw('Email'),
      address: field('Address'),
      city: field('City'),
      district: field('District'),
      state: field('State'),
      pin: raw('PIN code'),
      landmark: field('Landmark'),
      mapsUrl: webUrl(raw('Google Maps link')),
      shopPhoto: pictureUrl(raw('Shop photo link')),
      qrCode: pictureUrl(raw('QR code link')),
      holder: field('Owner or firm name'),
      licences: [
        { form: '20', no: raw('Drug licence 1') },
        { form: '21', no: raw('Drug licence 2') },
      ].filter((l) => l.no),
      licenceValid: raw('Licence valid until'),
      pharmacist: {
        name: field('Pharmacist name'),
        registration: raw('Pharmacist registration number'),
        photo: pictureUrl(raw('Pharmacist photo link')),
      },
      gstin: raw('GSTIN'),
      fssai: raw('FSSAI licence'),
      complaint: {
        name: field('Complaint contact name'),
        phone: phoneNumber(raw('Complaint phone')),
      },
      drugOffice: raw('Drug office contact'),
      since: raw('Year started'),
      checkedOn: raw('Last checked on'),
      stockUpdatedOn: raw('Stock updated on'),
      showsPrescription,
      hours: hours.length === 7 ? hours : [],
      stock,
      services: pairs('Services', 'Title', 'Details').map(({ x, y }) => ({ title: x, text: y })),
      faqs: pairs('FAQs', 'Question', 'Answer').map(({ x, y }) => ({ q: x, a: y })),
      photos: records(tabs.Photos)
        .map((r) => ({
          url: pictureUrl(r.get('Photo link')),
          caption: text(r.get('Caption (Hindi)'), r.get('Caption (English)')),
        }))
        .filter((p) => p.url),
      backupOnly: false,
    },
  };
}

export interface Check {
  key: string;
  ok: boolean;
}

/** The details that press reports say the UP FSDA order asks for. */
export function checks(s: Store, now = new Date()): Check[] {
  const updated = Date.parse(`${s.stockUpdatedOn} GMT+0530`);
  const age = (now.getTime() - updated) / 86_400_000;
  return [
    { key: 'real', ok: !s.sample },
    { key: 'name', ok: !!s.name.hi },
    { key: 'licence', ok: s.licences.length > 0 && !s.licences.some((l) => /sample/i.test(l.no)) },
    { key: 'holder', ok: !!s.holder.hi },
    { key: 'address', ok: !!s.address.hi && !!s.city.hi && /^\d{6}$/.test(s.pin) },
    { key: 'pharmacist', ok: !!s.pharmacist.name.hi && !!s.pharmacist.registration },
    { key: 'photo', ok: !!s.pharmacist.photo },
    { key: 'stock', ok: s.stock.length > 0 },
    { key: 'fresh', ok: age > -1 && age <= 7 },
    { key: 'phone', ok: /^[6-9]\d{9}$/.test(s.phone) },
  ];
}
