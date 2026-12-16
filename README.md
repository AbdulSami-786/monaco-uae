# NASCO Aluminium Factory: website

React (Vite) website with **all content managed from Google Sheets through a built-in admin panel**, English + Arabic (RTL), fully responsive.

Pages: Home · About · Services · Projects (+ detail) · Consultants & Clients · Contact · Blog · FAQ · Privacy
Admin panel: **`/admin/nascoo`**

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in /dist
```

There is no `.env` file. The only setting is in [`src/config.js`](src/config.js). Without it the site shows the built-in sample content.

## Connect Google Sheets (one-time, ~5 minutes)

**One-file sheet (recommended):** run `npm run export-xlsx`. It writes `sheet-template/NASCO-Website-Sheet.xlsx` with every tab already filled in (README, users, all content tabs, Messages, Subscribers) and prints the admin login. Upload it to Google Drive → open it → **File → Save as Google Sheets**. **Keep that sheet private** (do not share it by link).

1. In that sheet: *Extensions → Apps Script* → paste all of [`apps-script/Code.gs`](apps-script/Code.gs) → *Deploy → New deployment → Web app* → **Execute as: Me**, **Who has access: Anyone** → Deploy.
2. Still in the editor, choose the function **`authorizeDrive`** → **Run** → Allow. (Needed for image/PDF uploads.) Then *Deploy → Manage deployments → Edit → Version: New version → Deploy*.
3. Copy the web-app URL into `SCRIPT_URL` in `src/config.js`, then rebuild/redeploy the site.
4. Open `https://your-site/admin/nascoo` and sign in with the `users` tab row. From now on edit in the admin panel (or directly in the sheet, both work).

*Fastest path (one paste):* open [`apps-script/NASCO-All-In-One.gs`](apps-script/NASCO-All-In-One.gs), paste the whole file into the Apps Script editor of your sheet (replace everything), run **`setup`**, run **`authorizeDrive`**, then *Deploy → Manage deployments → Edit → New version → Deploy*. This fills the sheet itself, so the workbook import is not needed.

*Alternative to the workbook:* start from an empty sheet, add the file [`apps-script/Setup.gs`](apps-script/Setup.gs) to Apps Script and run **`setup`** (or the menu **NASCO Website → Setup sheet**); it creates the same tabs and a random admin login. It never overwrites a tab that already has data. Regenerate it with `npm run export-setup` after changing `src/data/seed.js`.

Users are rows in the **`users`** tab (`username` / `password`, typed by hand, plain text). Add, change or delete them there at any time.

> After changing `Code.gs` later: *Deploy → Manage deployments → Edit → Version: New version → Deploy*.

## Admin panel

- Log in with a `username` / `password` row from the `users` tab. Add or remove users by editing that tab; no deploy needed.
- Pick a section in the dropdown, edit the cards, then **Save this section** (or **Save all**). Visitors see changes on their next page load.
- Each text has an English (`_en`) and Arabic (`_ar`) field; an empty Arabic field falls back to English.
- **Images and files:** every `image` / `logo` cell has an **Upload** button (photos are shrunk in the browser first). So do the settings `logo`, `hero_image`, `brochure_url` and `prequalification_url` (PDF). Uploads are stored in a Drive folder called "NASCO Website Files" and linked automatically. You can still paste any image URL instead. A thumbnail preview appears.
- Newer settings/texts that an older sheet lacks are added automatically when you open the panel; press Save to store them.
- Rows can be re-ordered (↑ ↓), deleted, or hidden from the site with the "Hide" checkbox.
- **Messages** and **Subscribers** show what the contact form and newsletter collected.
- 5 wrong passwords lock that username for 10 minutes.

### Security notes

- The `users` tab is read only by the script on Google's side; it is never sent to the browser or included in the public data. This is why the sheet must stay private.
- Passwords are stored in plain text, as requested, so anyone who can open the sheet can read them: share it with nobody else, and use unique passwords.
- The script URL is in the website code, so it is public by design; it only exposes the public content tabs and accepts logins.

## Deploy

Any static host (Netlify, Vercel, Cloudflare Pages). `public/_redirects` and `vercel.json` already contain the single-page-app rewrite so `/admin/nascoo` and every page work on refresh.

## Before launch: replace the placeholders

All text, numbers, contact details, project/client/consultant names, certificates and photos are **sample placeholders**. Replace them in the admin panel (start with `settings`). Add your brochure PDF link to `settings → brochure_url`.
