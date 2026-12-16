import { SCRIPT_URL } from '../config.js';

export const hasEndpoint = Boolean(SCRIPT_URL);

// Contact form / newsletter. Apps Script cannot answer cross-origin POSTs to a "no-cors" request,
// so this is fire-and-forget: the request is delivered but the reply cannot be read.
export async function submitToSheet(type, payload) {
  if (!SCRIPT_URL) throw new Error('not-configured');
  await fetch(SCRIPT_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ type, ...payload, page: location.href }),
  });
}

// Admin panel calls: same endpoint, but the JSON reply is read.
// (text/plain keeps it a "simple" request, so the browser does not need a CORS preflight.)
export async function callScript(payload) {
  if (!SCRIPT_URL) throw new Error('not-configured');
  const res = await fetch(SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
  return res.json();
}
