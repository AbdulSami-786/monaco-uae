// Generates apps-script/Setup.gs: the "Setup sheet" button for Google Sheets.
// It embeds the built-in sample content (src/data/seed.js) so one click fills your sheet.
// Re-run after changing seed.js:  npm run export-setup
import { readFileSync, writeFileSync } from 'node:fs';
import { SEED, SCHEMA } from '../src/data/seed.js';

const data = {};
for (const [tab, columns] of Object.entries(SCHEMA)) {
  data[tab] = { columns, rows: (SEED[tab] || []).map((r) => columns.map((c) => String(r[c] ?? ''))) };
}

const code = `/**
 * SETUP BUTTON for the NASCO website sheet.  (generated file: do not edit by hand)
 *
 * How to use
 *   1. Apps Script editor → "+" next to Files → Script → name it "Setup" → paste this whole file.
 *   2. Pick the function  setup  in the toolbar drop-down → press  Run  (allow access when asked).
 *      Or reload your Google Sheet and use the new menu:  NASCO Website → Setup sheet.
 *
 * What it does (safe to run again; it never overwrites a tab that already has data)
 *   - creates every content tab with the sample content (English + Arabic)
 *   - creates "users" with one admin user and a random password (shown in a pop-up and in the tab)
 *   - creates the empty "Messages" and "Subscribers" tabs
 */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('NASCO Website').addItem('Setup sheet', 'setup').addToUi();
}

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var created = [], kept = [];

  Object.keys(SEED_DATA).forEach(function (tab) {
    var t = SEED_DATA[tab];
    var sh = ss.getSheetByName(tab);
    if (sh && sh.getLastRow() > 1) { kept.push(tab); return; } // already has content: leave it alone
    if (!sh) sh = ss.insertSheet(tab);
    sh.clearContents();
    var all = [t.columns].concat(t.rows);
    var range = sh.getRange(1, 1, all.length, t.columns.length);
    range.setNumberFormat('@'); // plain text, so values like "+971..." stay text
    range.setValues(all);
    sh.getRange(1, 1, 1, t.columns.length).setFontWeight('bold');
    sh.setFrozenRows(1);
    created.push(tab);
  });

  ['Messages:Date,Name,Email,Phone,Company,Message,Page', 'Subscribers:Date,Email'].forEach(function (spec) {
    var parts = spec.split(':'), name = parts[0], head = parts[1].split(',');
    if (!ss.getSheetByName(name)) {
      var s = ss.insertSheet(name);
      s.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
      s.setFrozenRows(1);
    }
  });

  var note = '';
  var users = ss.getSheetByName('users');
  if (!users || users.getLastRow() < 2) {
    var password = randomPassword_(10);
    if (!users) users = ss.insertSheet('users');
    users.clearContents();
    var urange = users.getRange(1, 1, 2, 2);
    urange.setNumberFormat('@');
    urange.setValues([['username', 'password'], ['admin', password]]);
    users.getRange(1, 1, 1, 2).setFontWeight('bold');
    users.setFrozenRows(1);
    note = '\\n\\nAdmin login:\\n   username: admin\\n   password: ' + password + '\\n(also in the "users" tab: change it there any time)';
  }

  // remove the empty default sheet
  var def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Sheet 1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);

  var msg = 'Created ' + created.length + ' tab(s).' + (kept.length ? ' Left ' + kept.length + ' existing tab(s) untouched.' : '') + note;
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert('NASCO setup done', msg, SpreadsheetApp.getUi().ButtonSet.OK); } catch (e) { /* no UI when run from the editor */ }
}

function randomPassword_(n) {
  var chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = '';
  for (var i = 0; i < n; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
  return out;
}

var SEED_DATA = ${JSON.stringify(data)};
`;

writeFileSync(new URL('../apps-script/Setup.gs', import.meta.url), code, 'utf8');
console.log(`apps-script/Setup.gs written (${Math.round(code.length / 1024)} KB, ${Object.keys(data).length} tabs)`);

// One-paste version: backend (Code.gs) + setup button (Setup.gs) in a single file
const backend = readFileSync(new URL('../apps-script/Code.gs', import.meta.url), 'utf8');
const all = `// ═══════════ NASCO website: ALL-IN-ONE Apps Script (generated: do not edit by hand) ═══════════
// Paste this ENTIRE file into the Apps Script editor of your Google Sheet (replace everything there), then:
//   1. choose function  setup           → Run → Allow     (fills the sheet with all tabs + admin login)
//   2. choose function  authorizeDrive  → Run → Allow     (lets the admin panel upload images)
//   3. Deploy → Manage deployments → pencil icon → Version: New version → Deploy
// ════════════════════════════════════════════════════════════════════════════════════════════════

${backend}

${code}`;
writeFileSync(new URL('../apps-script/NASCO-All-In-One.gs', import.meta.url), all, 'utf8');
console.log(`apps-script/NASCO-All-In-One.gs written (${Math.round(all.length / 1024)} KB)`);
