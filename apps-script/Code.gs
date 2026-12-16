/**
 * Backend for the NASCO website. Lives inside your Google Sheet (container-bound script).
 *
 *  GET  ?action=data      → public site content (all tabs below, NEVER the "users" tab)
 *  POST type=contact      → contact form → "Messages" tab
 *  POST type=newsletter   → newsletter sign-up → "Subscribers" tab
 *  POST type=login        → checks username/password against the "users" tab
 *  POST type=adminData    → (login required) all tabs + Messages + Subscribers, for the admin panel
 *  POST type=save         → (login required) overwrites one content tab from the admin panel
 *  POST type=upload       → (login required) saves an image/PDF into the Drive folder "NASCO Website Files"
 *                           and returns its public link (used by the Upload buttons in the admin panel)
 *
 * "users" tab: row 1 = username | password ; one user per row, typed by hand (plain text).
 * Keep the spreadsheet PRIVATE (do not share it by link): the script runs as you and only
 * ever returns the public content tabs.
 *
 * Setup: Extensions → Apps Script → paste this file → Deploy → New deployment → Web app →
 * Execute as: Me · Who has access: Anyone → Deploy → copy the URL into src/config.js.
 * After editing this file, use Deploy → Manage deployments → Edit → New version.
 */

const NOTIFY_EMAIL = ''; // optional: address that gets an email for every new contact message

const CONTENT_TABS = ['settings', 'nav', 'content', 'services', 'sectors', 'process', 'why', 'glance',
  'values', 'certs', 'factory', 'projects', 'consultants', 'clients', 'customers', 'faq', 'privacy', 'blog'];
const LOG_TABS = ['Messages', 'Subscribers'];
const MAX_FAILS = 5;       // wrong passwords allowed…
const LOCK_SECONDS = 600;  // …before that username is locked for 10 minutes

function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'data') {
    return json_({ ok: true, tabs: readTabs_(CONTENT_TABS, false) });
  }
  return json_({ ok: false, error: 'unknown action' });
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad request' }); }

  try {
    switch (d.type) {
      case 'contact': {
        const sh = sheet_('Messages', ['Date', 'Name', 'Email', 'Phone', 'Company', 'Message', 'Page']);
        sh.appendRow([new Date(), plain_(d.name), plain_(d.email), plain_(d.phone), plain_(d.company), plain_(d.message), plain_(d.page)]);
        if (NOTIFY_EMAIL) {
          MailApp.sendEmail(NOTIFY_EMAIL, 'New website enquiry from ' + plain_(d.name),
            plain_(d.message) + '\n\n' + plain_(d.name) + '\n' + plain_(d.email) + '\n' + plain_(d.phone));
        }
        return json_({ ok: true });
      }
      case 'newsletter':
        sheet_('Subscribers', ['Date', 'Email']).appendRow([new Date(), plain_(d.email)]);
        return json_({ ok: true });

      case 'login': {
        const st = auth_(d);
        return json_(st === 'ok' ? { ok: true } : { ok: false, error: st });
      }
      case 'adminData': {
        const st = auth_(d);
        if (st !== 'ok') return json_({ ok: false, error: st });
        return json_({ ok: true, tabs: Object.assign(readTabs_(CONTENT_TABS, true), readTabs_(LOG_TABS, true, true)) });
      }
      case 'save': {
        const st = auth_(d);
        if (st !== 'ok') return json_({ ok: false, error: st });
        return json_(saveTab_(d));
      }
      case 'upload': {
        const st = auth_(d);
        if (st !== 'ok') return json_({ ok: false, error: st });
        return json_(uploadFile_(d));
      }
    }
    return json_({ ok: false, error: 'unknown type' });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

/* ───────────── helpers ───────────── */

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); if (header) sh.appendRow(header); }
  return sh;
}

// Keep visitor text from being interpreted as a spreadsheet formula
function plain_(v) {
  v = String(v == null ? '' : v).slice(0, 4000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

// Reads tabs into { name: [rowObjects] } (public) or { name: {columns, rows} } (admin).
// keepCase: keep header names as typed (for Messages/Subscribers); otherwise lower-case them.
function readTabs_(names, withColumns, keepCase) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const out = {};
  names.forEach(function (name) {
    const sh = ss.getSheetByName(name);
    if (!sh || sh.getLastRow() < 1 || sh.getLastColumn() < 1) return;
    const values = sh.getDataRange().getDisplayValues();
    const columns = values[0].map(function (h) { h = String(h).trim(); return keepCase ? h : h.toLowerCase(); });
    const rows = values.slice(1)
      .filter(function (r) { return r.some(function (c) { return String(c).trim() !== ''; }); })
      .map(function (r) {
        const o = {};
        columns.forEach(function (c, i) { if (c) o[c] = String(r[i] == null ? '' : r[i]).trim(); });
        return o;
      });
    out[name] = withColumns ? { columns: columns.filter(String), rows: rows } : rows;
  });
  return out;
}

// 'ok' | 'bad' | 'locked'. Plain-text passwords in the "users" tab, as requested.
function auth_(d) {
  const user = String(d.username || '').trim().toLowerCase();
  const pass = String(d.password || '').trim();
  if (!user || !pass) return 'bad';

  const cache = CacheService.getScriptCache();
  const key = 'fail_' + user.replace(/[^a-z0-9]/g, '').slice(0, 40);
  const fails = Number(cache.get(key) || 0);
  if (fails >= MAX_FAILS) return 'locked';

  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('users');
  if (sh && sh.getLastRow() > 1) {
    const v = sh.getDataRange().getDisplayValues();
    const head = v[0].map(function (h) { return String(h).trim().toLowerCase(); });
    const ui = head.indexOf('username'), pi = head.indexOf('password');
    if (ui >= 0 && pi >= 0) {
      for (let i = 1; i < v.length; i++) {
        if (String(v[i][ui]).trim().toLowerCase() === user && String(v[i][pi]).trim() === pass) {
          cache.remove(key);
          return 'ok';
        }
      }
    }
  }
  cache.put(key, String(fails + 1), LOCK_SECONDS);
  return 'bad';
}

/**
 * Run this ONCE from the editor (pick "authorizeDrive" → Run) so Google asks you to allow Drive access.
 * It is needed for the Upload buttons in the admin panel. Then deploy a new version of the web app.
 */
function authorizeDrive() {
  DriveApp.getRootFolder();
  Logger.log('Drive access granted.');
}

function uploadFile_(d) {
  const mime = String(d.mime || '');
  if (!/^(image\/(png|jpe?g|webp|gif|svg\+xml)|application\/pdf)$/.test(mime)) return { ok: false, error: 'file type not allowed' };
  const bytes = Utilities.base64Decode(String(d.data || ''));
  if (!bytes.length) return { ok: false, error: 'empty file' };
  if (bytes.length > 8 * 1024 * 1024) return { ok: false, error: 'file too large (max 8 MB)' };

  const name = String(d.filename || 'file').replace(/[^\w.\- ]+/g, '_').slice(0, 80);
  const folders = DriveApp.getFoldersByName('NASCO Website Files');
  const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder('NASCO Website Files');
  const file = folder.createFile(Utilities.newBlob(bytes, mime, Date.now() + '-' + name));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  const id = file.getId();
  let url;
  if (mime === 'application/pdf') url = 'https://drive.google.com/file/d/' + id + '/view';
  else if (mime === 'image/svg+xml') url = 'https://drive.google.com/uc?export=view&id=' + id;
  else url = 'https://drive.google.com/thumbnail?id=' + id + '&sz=w2000';
  return { ok: true, url: url, id: id };
}

function saveTab_(d) {
  const tab = String(d.tab || '');
  if (CONTENT_TABS.indexOf(tab) < 0) return { ok: false, error: 'tab not allowed' };
  const columns = (d.columns || []).map(function (c) { return String(c).trim().toLowerCase(); }).filter(String).slice(0, 40);
  const rows = (d.rows || []).slice(0, 3000);
  if (!columns.length) return { ok: false, error: 'no columns' };

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = sheet_(tab);
    sh.clearContents();
    const data = [columns].concat(rows.map(function (r) {
      return columns.map(function (_, i) { return String(r[i] == null ? '' : r[i]).slice(0, 5000); });
    }));
    const range = sh.getRange(1, 1, data.length, columns.length);
    range.setNumberFormat('@'); // store as plain text so "+971…" or "=…" stay text
    range.setValues(data);
    sh.getRange(1, 1, 1, columns.length).setFontWeight('bold');
    sh.setFrozenRows(1);
  } finally {
    lock.releaseLock();
  }
  return { ok: true, rows: rows.length };
}
