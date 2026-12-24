# Medical store website

One Angular project for many medical stores. Each store's details come from its own Google Sheet, so a new store needs no new code.

- Hindi and English
- Drug licence, licence holder, premises, and registered pharmacist with photo
- Weekly stock list with search and the date it was last updated
- Printable QR poster for the billing counter at `/qr`
- `/check` lists what is still missing for a store
- No online sales, payments, forms or tracking

## How it works

`worker/index.ts` runs on Cloudflare. It finds the store from the website address, reads its Google Sheet and puts the details into the page. Changes in the Sheet normally appear within about 5 minutes, with no new deployment.

If Google is slow or down, the last good copy is shown. If there is no copy yet, the `backup` details in `stores.json` are shown.

## Deploy on Cloudflare

Workers & Pages > Create application > import this GitHub repository, then use:

| Setting | Value |
| --- | --- |
| Project name | `medical` (must match `name` in `wrangler.jsonc`) |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

The stock list loads from `/api/stock` after the page opens, so a list of thousands of items does not slow the first view. **Download full list** gives the whole list as a CSV file that Excel opens.

## Add a new store

1. Copy the sample Google Sheet and name it after the store. Share the copy as **Anyone with the link: Viewer**, and give the store owner edit access to that copy only.
2. Replace every sample detail with the store's real details.
3. Add the store to `stores.json`. The Sheet ID is the long code in the Sheet's link.

   ```json
   "gupta": {
     "sheetId": "SHEET_ID",
     "domains": ["guptamedical.in"],
     "sample": false,
     "language": "hi",
     "showPrescription": true,
     "backup": { "Store name": ["गुप्ता मेडिकल", "Gupta Medical"], "Phone": ["9XXXXXXXXX", ""] }
   }
   ```
   `sample: true` shows a sample notice and hides the site from Google Search. `showPrescription: false` hides Schedule H, H1 and X items. `language` is the one a first-time visitor sees, `hi` or `en`.
4. Add the domain to the Worker in Cloudflare (Settings > Domains & Routes). A subdomain works the same way.
5. Before the domain is ready, preview the store at `https://<worker address>/?store=gupta`.
6. Make a Drive folder for the store's pictures and share it as **Anyone with the link: Viewer**. Download the QR picture from `/qr`, keep it there with the photos, and paste each picture's link in the Store tab. Without a QR link, the website makes the code itself.
7. Open `/check` and fix anything marked Missing. Then print the poster at `/qr`.

Everything in the picture folder can be opened by anyone with its link, so keep licence scans and bills out of it.

Do not rename the tabs or header rows in a Sheet, and do not share the Drive folder that holds all the stores' Sheets.

This repository is public. Never put passwords or customer details in it or in a Sheet.

## Colour themes

In the Store tab, add a row named `Colour theme` and write Green, Blue, Maroon or Purple in the Hindi column. Without it, the website is green. On a sample store, add `?theme=blue` to the address to show a customer another colour.

## Rules the website follows

Checked on 24 December 2026 from press reports. The original order was not available online, so confirm the wording with the district Drug Inspector.

| Rule | What the website does |
| --- | --- |
| UP FSDA circular FSDA/OC/2026-27/3208, reported to apply from 1 November 2026 | Shows the licence, licence holder, premises, pharmacist's name, registration number and photo, and weekly stock. Provides the counter QR poster |
| Drugs Rules 1945, Rule 65: Schedule H, H1 and X only on prescription | Marks these items "Prescription needed" and sells nothing online |
| Draft G.S.R. 861(E), 28 September 2026, on advertising Schedule H, H1 and X (not final when checked) | Lists them as plain stock with no promotion. `showPrescription` in `stores.json` can switch them off |
| Drugs and Magic Remedies (Objectionable Advertisements) Act 1954 | Skips rows with common cure or guarantee wording |
| Pharmacy Practice Regulations 2015 | Skips rows with common discount or offer wording |

The wording filter catches common phrases only. Read the final text yourself. Hospital pharmacies are reported to need purchase and selling prices too, and the Stock tab has columns for both.

## Work on the code

```sh
npm install
npm start        # build and run at http://localhost:8787
npm run check    # type check, tests and production build
```
