import config from '../stores.json';
import {
  buildStore,
  checks,
  hasHeaders,
  parseCsv,
  storeFields,
  TABS,
  type Fields,
  type Settings,
  type Skipped,
  type Store,
  type TabName,
  theme,
  THEMES,
} from '../src/shared/store';

interface Env {
  ASSETS: Fetcher;
}
interface StoreConfig extends Settings {
  sheetId: string;
  domains: string[];
  backup: Fields;
}
interface Loaded {
  store: Store;
  skipped: Skipped[];
  at: number;
}

const stores = config.stores as unknown as Record<string, StoreConfig>;
const FRESH_MS = 120_000;
const RETRY_MS = 20_000;
const PAGES = ['/', '/qr', '/privacy', '/check'];
/** Last good copy of each store, kept while this Worker instance is alive. */
const memory = new Map<string, Loaded>();

const SECURITY = {
  'Content-Security-Policy':
    "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:; frame-ancestors 'none'; base-uri 'self'; form-action 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

function pickStore(url: URL): string {
  const host = url.hostname.replace(/^www\./, '');
  for (const [key, s] of Object.entries(stores)) if (s.domains.includes(host)) return key;
  // On a preview address, ?store=name opens any store before its domain is ready.
  const asked = url.searchParams.get('store');
  return asked && Object.hasOwn(stores, asked) ? asked : config.defaultStore;
}

async function readTab(sheetId: string, tab: TabName): Promise<string[][]> {
  const base = `https://docs.google.com/spreadsheets/d/${sheetId}`;
  const urls = [
    `${base}/export?format=csv&gid=${TABS[tab].gid}`,
    `${base}/gviz/tq?tqx=out:csv&headers=1&sheet=${tab}`,
  ];
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(6000),
        cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 60, '300-599': 0 } },
      });
      if (!res.ok) continue;
      const rows = parseCsv(await res.text());
      if (hasHeaders(tab, rows)) return rows;
    } catch {
      // Try the next address.
    }
  }
  throw new Error(`Could not read the ${tab} tab`);
}

async function load(key: string): Promise<Loaded> {
  const old = memory.get(key);
  if (old && Date.now() - old.at < FRESH_MS) return old;
  const cfg = stores[key];
  const names = Object.keys(TABS) as TabName[];
  const results = await Promise.allSettled(names.map((t) => readTab(cfg.sheetId, t)));
  const tabs: Partial<Record<TabName, string[][]>> = {};
  const failed: Skipped[] = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') tabs[names[i]] = r.value;
    else failed.push({ tab: names[i], row: 0, reason: 'This tab could not be read' });
  });

  // A half-read Sheet must not replace a complete copy.
  if (failed.length && old) {
    old.at = Date.now() - FRESH_MS + RETRY_MS;
    return old;
  }
  const built = buildStore(tabs.Store ? storeFields(tabs.Store) : cfg.backup, tabs, cfg);
  built.store.backupOnly = !tabs.Store || !tabs.Stock;
  const loaded: Loaded = {
    store: built.store,
    skipped: [...failed, ...built.skipped],
    at: failed.length ? Date.now() - FRESH_MS + RETRY_MS : Date.now(),
  };
  memory.set(key, loaded);
  return loaded;
}

const json = (body: unknown) =>
  Response.json(body, { headers: { ...SECURITY, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
const safe = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c');

function structuredData(s: Store, origin: string) {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const hhmm = (m: number) =>
    `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Pharmacy',
    name: s.name.en,
    alternateName: s.name.hi,
    url: origin,
    telephone: s.phone ? `+91${s.phone}` : undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: s.address.en,
      addressLocality: s.city.en,
      addressRegion: s.state.en,
      postalCode: s.pin,
      addressCountry: 'IN',
    },
    openingHoursSpecification: s.hours.flatMap((h, i) =>
      h.open
        ? [{ '@type': 'OpeningHoursSpecification', dayOfWeek: days[i], opens: hhmm(h.from), closes: hhmm(h.to) }]
        : [],
    ),
  };
}

async function page(req: Request, env: Env, url: URL): Promise<Response> {
  const { store } = await load(pickStore(url));
  const shell = await env.ASSETS.fetch(new URL('/', url));
  const known = PAGES.includes(url.pathname);
  const hidden = store.sample || url.pathname !== '/';
  // ?theme=blue shows another colour, on sample stores only.
  const colour = (store.sample && theme(url.searchParams.get('theme'))) || store.theme;
  const title = [...new Set([store.name.en, store.name.hi, store.city.en])].filter(Boolean).join(' | ');
  const about = `${store.name.en}, ${store.address.en}, ${store.city.en}. Drug licence, registered pharmacist, timings and weekly stock.`;
  const html = new HTMLRewriter()
    .on('html', { element: (e) => void e.setAttribute('lang', store.language).setAttribute('data-theme', colour) })
    .on('meta[name="theme-color"]', { element: (e) => void e.setAttribute('content', THEMES[colour]) })
    .on('title', { element: (e) => void e.setInnerContent(title) })
    .on('meta[name="description"]', { element: (e) => void e.setAttribute('content', about) })
    .on('head', {
      element(e) {
        if (hidden) e.append('<meta name="robots" content="noindex">', { html: true });
        else {
          e.append(`<link rel="canonical" href="${url.origin}/">`, { html: true });
          e.append(
            `<script type="application/ld+json">${safe(structuredData(store, url.origin))}</script>`,
            { html: true },
          );
        }
      },
    })
    .on('noscript', {
      element: (e) =>
        void e.setInnerContent(
          [
            store.name.hi,
            store.name.en,
            `${store.address.en}, ${store.city.en} ${store.pin}`,
            `Phone: ${store.phone}`,
            `Drug licence: ${store.licences.map((l) => l.no).join(', ')}`,
            `Pharmacist: ${store.pharmacist.name.en} (${store.pharmacist.registration})`,
          ].join('. '),
        ),
    })
    // The stock list can be long, so the page asks for it separately after it opens.
    .on('body', {
      element: (e) =>
        void e.append(`<script type="application/json" id="store-data">${safe({ ...store, stock: [] })}</script>`, {
          html: true,
        }),
    })
    .transform(shell);
  const res = new Response(html.body, { status: known ? 200 : 404, headers: html.headers });
  res.headers.delete('ETag');
  res.headers.set('Cache-Control', 'no-cache');
  for (const [k, v] of Object.entries(SECURITY)) res.headers.set(k, v);
  return res;
}

export default {
  async fetch(req, env): Promise<Response> {
    if (req.method !== 'GET' && req.method !== 'HEAD')
      return new Response('Method not allowed', { status: 405 });
    const url = new URL(req.url);
    const path = url.pathname;
    if (path === '/api/store') return json((await load(pickStore(url))).store);
    if (path === '/api/stock') {
      const { store } = await load(pickStore(url));
      return Response.json(store.stock, {
        headers: { ...SECURITY, 'Cache-Control': 'public, max-age=60', 'X-Robots-Tag': 'noindex' },
      });
    }
    if (path === '/api/check') {
      const { store, skipped } = await load(pickStore(url));
      return json({ checks: checks(store), skipped, stockCount: store.stock.length });
    }
    if (path === '/robots.txt')
      return new Response(`User-agent: *\nAllow: /\nSitemap: ${url.origin}/sitemap.xml\n`);
    if (path === '/sitemap.xml')
      return new Response(
        `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url.origin}/</loc></url></urlset>`,
        { headers: { 'Content-Type': 'application/xml' } },
      );
    // Real files are served before the Worker runs, so a missing file is a plain 404.
    if (/\.\w{2,5}$/.test(path)) return new Response('Not found', { status: 404 });
    return page(req, env, url);
  },
} satisfies ExportedHandler<Env>;
