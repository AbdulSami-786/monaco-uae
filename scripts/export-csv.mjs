// Writes one CSV per sheet tab into ./sheet-template, from the built-in content.
// Import each file into a tab of the same name in Google Sheets (File → Import → Insert new sheet).
import { mkdirSync, writeFileSync } from 'node:fs';
import { SEED, SCHEMA } from '../src/data/seed.js';
import { toCsv } from '../src/lib/csv.js';

const out = new URL('../sheet-template/', import.meta.url);
mkdirSync(out, { recursive: true });
for (const [tab, cols] of Object.entries(SCHEMA)) {
  writeFileSync(new URL(`${tab}.csv`, out), '﻿' + toCsv(cols, SEED[tab] || []), 'utf8'); // BOM keeps Arabic intact in Excel/Sheets
  console.log(`sheet-template/${tab}.csv  (${(SEED[tab] || []).length} rows)`);
}
