// Builds ONE ready-to-use workbook with every tab filled in: sheet-template/NASCO-Website-Sheet.xlsx
// Upload it to Google Drive → open → "Save as Google Sheets". Run:  npm run export-xlsx
import { mkdirSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import ExcelJS from 'exceljs';
import { SEED, SCHEMA } from '../src/data/seed.js';

const DARK = 'FF3F4B5B';
const BLUE = 'FF0AA5F0';
const wb = new ExcelJS.Workbook();
wb.creator = 'NASCO website';

const password = Array.from({ length: 10 }, () => 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[randomInt(54)]).join('');

function table(name, columns, rows, { tab = DARK, widths = {} } = {}) {
  const ws = wb.addWorksheet(name, { properties: { tabColor: { argb: tab } }, views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = columns.map((c) => ({ header: c, key: c, width: widths[c] ?? (/^(desc|body|a|q|text|scope|excerpt|message|en|ar|value)(_|$)/.test(c) ? 55 : /^(id|key|path)$/.test(c) ? 24 : 30) }));
  rows.forEach((r) => ws.addRow(columns.map((c) => String(r[c] ?? ''))));
  ws.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: DARK } };
    cell.alignment = { vertical: 'middle' };
  });
  ws.eachRow((row, n) => { if (n > 1) row.eachCell((c) => { c.alignment = { wrapText: true, vertical: 'top' }; c.numFmt = '@'; }); });
  return ws;
}

// 1) README
const readme = wb.addWorksheet('README', { properties: { tabColor: { argb: BLUE } } });
readme.getColumn(1).width = 110;
[
  ['NASCO website: content sheet', true],
  ['This one Google Sheet holds ALL website content (text in English + Arabic, image links, settings). The website reads it; the admin panel edits it.', false],
  ['', false],
  ['SETUP (once)', true],
  ['1. Keep this sheet PRIVATE (do not share it by link). The "users" tab holds the admin login in plain text.', false],
  ['2. Extensions → Apps Script → paste apps-script/Code.gs from the project → Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.', false],
  ['3. In the Apps Script editor choose the function "authorizeDrive" → Run → Allow (needed for image uploads). Then Deploy → Manage deployments → Edit → New version.', false],
  ['4. Paste the web-app URL into src/config.js (SCRIPT_URL) in the website project and rebuild.', false],
  ['5. Open  your-site/admin/nascoo  and sign in with the row from the "users" tab.', false],
  ['', false],
  ['TABS', true],
  ['users: admin logins (username / password). Add or remove rows any time.', false],
  ['settings, nav, content, services, sectors, process, why, glance, values, certs, factory, projects, consultants, clients, customers, faq, privacy, blog: website content.', false],
  ['Messages, Subscribers: filled automatically by the contact form and the newsletter box.', false],
  ['Columns ending _en are English, _ar are Arabic. Leave an Arabic cell empty to show the English text. Put TRUE in a "hidden" column to hide a row.', false],
  ['Images: use the Upload buttons in the admin panel, or paste an image link / Google Drive share link into the image or logo columns.', false],
].forEach(([text, bold], i) => {
  const c = readme.getCell(i + 1, 1);
  c.value = text;
  c.alignment = { wrapText: true, vertical: 'top' };
  if (bold) c.font = { bold: true, size: i === 0 ? 16 : 12, color: { argb: DARK } };
});

// 2) users
table('users', ['username', 'password'], [{ username: 'admin', password }], { tab: 'FFD33F3F', widths: { username: 24, password: 28 } });

// 3) content tabs, then the two inbox tabs
for (const [tab, columns] of Object.entries(SCHEMA)) table(tab, columns, SEED[tab] || []);
table('Messages', ['Date', 'Name', 'Email', 'Phone', 'Company', 'Message', 'Page'], [], { tab: BLUE, widths: { Message: 60, Page: 40 } });
table('Subscribers', ['Date', 'Email'], [], { tab: BLUE });

mkdirSync(new URL('../sheet-template/', import.meta.url), { recursive: true });
const out = new URL('../sheet-template/NASCO-Website-Sheet.xlsx', import.meta.url);
await wb.xlsx.writeFile(out);
console.log(`Written: sheet-template/NASCO-Website-Sheet.xlsx  (${wb.worksheets.length} tabs)`);
console.log(`Admin login in the "users" tab:  admin / ${password}`);
