import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SEED, SCHEMA } from '../data/seed.js';
import { callScript } from '../lib/submit.js';
import { resolveImage } from '../lib/img.js';
import { SCRIPT_URL } from '../config.js';
import '../admin.css';

const AUTH_KEY = 'admin-auth';
const CACHE_KEY = 'cms-cache-v2'; // public-site cache: cleared after a save so changes show immediately
const CONTENT_TABS = Object.keys(SCHEMA);
const LOG_TABS = ['Messages', 'Subscribers'];

const HELP = {
  settings: 'Company name, phones, email, address, WhatsApp, social links, brochure link, the four home-page numbers, hero image and map embed.',
  nav: 'Header menu. Order = row order.',
  content: 'Every heading, paragraph and button text on the site. "en" = English, "ar" = Arabic.',
  services: 'Service cards (About + Services pages). `image` = picture URL.',
  sectors: 'Sector cards on the Services page.',
  process: '"How we work" steps.',
  why: 'Home page "Why work with us" cards.',
  glance: 'About page "At a glance" bullets.',
  values: 'About page core values.',
  certs: 'ISO certificates (image URLs).',
  factory: 'Factory photos (image URLs).',
  projects: 'Projects. `id` becomes the page address (/projects/<id>), so use lowercase letters and dashes.',
  consultants: 'Consultant logos. Blank logo shows the name.',
  clients: 'Client logos. Blank logo shows the name.',
  customers: 'Logos in the "Why customers choose us" carousel.',
  faq: 'Questions and answers, grouped by the group columns.',
  privacy: 'Privacy-policy sections.',
  blog: 'Blog posts. `id` becomes the address (/blogs/<id>); date as YYYY-MM-DD.',
  Messages: 'Contact-form messages (read only).',
  Subscribers: 'Newsletter sign-ups (read only).',
};

const clone = (o) => JSON.parse(JSON.stringify(o));
const isLong = (col, val) => /^(desc|body|a|q|text|scope|excerpt|message|en|ar|value)(_|$)/.test(col) || val.length > 70;
const FILE_KEYS = ['brochure_url', 'prequalification_url']; // settings rows that hold a PDF link

// Which cells get an Upload button: 'image', 'file' (PDF) or null
function uploadKind(tab, row, columns, col) {
  if (col === 'image' || col === 'logo') return 'image';
  if (tab === 'settings' && col === 'value_en') {
    const key = row[columns.indexOf('key')];
    if (key === 'logo' || key === 'hero_image') return 'image';
    if (FILE_KEYS.includes(key)) return 'file';
  }
  return null;
}

const MAX_SIDE = 1800;
// Shrink big photos in the browser before uploading (keeps uploads fast and the site light)
async function prepareFile(file) {
  if (file.type === 'application/pdf' || file.type === 'image/svg+xml' || file.type === 'image/gif') return file;
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) throw new Error('Please choose a PNG, JPG, WebP, SVG or PDF file.');
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const type = file.type === 'image/png' ? 'image/png' : 'image/jpeg'; // keep transparency for PNG logos
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('Could not read the image.'))), type, 0.86));
}

const toBase64 = (blob) =>
  new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(String(fr.result).split(',')[1]);
    fr.onerror = () => rej(new Error('Could not read the file.'));
    fr.readAsDataURL(blob);
  });

// The sheet may predate newer settings/texts: append any keys it lacks (saved on the next Save)
function addMissingKeys(sheets) {
  const touched = [];
  for (const tab of ['settings', 'content']) {
    const s = sheets[tab];
    const ki = s.columns.indexOf('key');
    if (!s.exists || ki < 0) continue;
    const have = new Set(s.rows.map((r) => r[ki]));
    for (const seedRow of SEED[tab]) {
      if (have.has(seedRow.key)) continue;
      s.rows.push(s.columns.map((c) => seedRow[c] ?? ''));
      if (!touched.includes(tab)) touched.push(tab);
    }
  }
  return touched;
}

// Build the working copy of every tab: what the sheet has, or the sample content for tabs not created yet
function buildSheets(remote) {
  const out = {};
  for (const tab of CONTENT_TABS) {
    const r = remote[tab];
    out[tab] = r
      ? { columns: r.columns, rows: r.rows.map((o) => r.columns.map((c) => o[c] ?? '')), exists: true }
      : { columns: SCHEMA[tab], rows: clone(SEED[tab] || []).map((o) => SCHEMA[tab].map((c) => o[c] ?? '')), exists: false };
  }
  for (const tab of LOG_TABS) {
    const r = remote[tab];
    out[tab] = { columns: r?.columns || [], rows: (r?.rows || []).map((o) => r.columns.map((c) => o[c] ?? '')), exists: Boolean(r), readOnly: true };
  }
  return out;
}

export default function Admin() {
  const [auth, setAuth] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(AUTH_KEY) || 'null'); } catch { return null; }
  });

  useEffect(() => {
    document.title = 'Admin';
    const m = document.createElement('meta');
    m.name = 'robots'; m.content = 'noindex,nofollow';
    document.head.appendChild(m);
    return () => m.remove();
  }, []);

  const logout = useCallback(() => { sessionStorage.removeItem(AUTH_KEY); setAuth(null); }, []);

  return (
    <div className="adm">
      {auth ? <Panel auth={auth} onLogout={logout} /> : <Login onLogin={(a) => { sessionStorage.setItem(AUTH_KEY, JSON.stringify(a)); setAuth(a); }} />}
    </div>
  );
}

/* ───────────────────────── Login ───────────────────────── */
function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [state, setState] = useState({ busy: false, error: '' });

  async function submit(e) {
    e.preventDefault();
    setState({ busy: true, error: '' });
    try {
      const r = await callScript({ type: 'login', username, password });
      if (r.ok) return onLogin({ username: username.trim(), password });
      setState({ busy: false, error: r.error === 'locked' ? 'Too many wrong attempts. Try again in 10 minutes.' : 'Wrong username or password.' });
    } catch (err) {
      setState({ busy: false, error: err.message === 'not-configured' ? 'Set SCRIPT_URL in src/config.js first (see README).' : 'Could not reach the server. Check your connection and the script URL.' });
    }
  }

  return (
    <div className="adm-login">
      <form className="adm-card" onSubmit={submit}>
        <img src="/logo.png" alt="NASCO" />
        <h1>Admin login</h1>
        <label>Username<input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" required autoFocus /></label>
        <label>Password
          <span className="adm-pass">
            <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
            <button type="button" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
          </span>
        </label>
        {state.error && <p className="adm-msg bad" role="alert">{state.error}</p>}
        <button className="adm-btn primary" disabled={state.busy}>{state.busy ? 'Signing in…' : 'Sign in'}</button>
        <Link to="/" className="adm-link">← Back to website</Link>
      </form>
    </div>
  );
}

/* ───────────────────────── Panel ───────────────────────── */
function Panel({ auth, onLogout }) {
  const [sheets, setSheets] = useState(null);
  const [dirty, setDirty] = useState({});
  const [tab, setTab] = useState('content');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState({ kind: '', text: '' });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setStatus({ kind: 'info', text: 'Loading…' });
    try {
      const r = await callScript({ type: 'adminData', ...auth });
      if (!r.ok) { if (r.error === 'bad' || r.error === 'locked') return onLogout(); throw new Error(r.error); }
      const built = buildSheets(r.tabs || {});
      const added = addMissingKeys(built);
      setSheets(built);
      setDirty(Object.fromEntries(added.map((t) => [t, true])));
      setStatus(added.length
        ? { kind: 'info', text: `New settings were added to “${added.join('”, “')}”. Press Save to store them in your sheet.` }
        : { kind: '', text: '' });
    } catch (e) {
      setStatus({ kind: 'bad', text: `Could not load data (${e.message}).` });
    }
  }, [auth, onLogout]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const warn = (e) => { if (Object.keys(dirty).length) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const current = sheets?.[tab];
  const setRows = (t, rows) => {
    setSheets((s) => ({ ...s, [t]: { ...s[t], rows } }));
    setDirty((d) => ({ ...d, [t]: true }));
  };

  async function saveTabs(names) {
    setBusy(true);
    try {
      for (const t of names) {
        setStatus({ kind: 'info', text: `Saving “${t}”…` });
        const s = sheets[t];
        const r = await callScript({ type: 'save', ...auth, tab: t, columns: s.columns, rows: s.rows });
        if (!r.ok) throw new Error(`${t}: ${r.error}`);
        setSheets((all) => ({ ...all, [t]: { ...all[t], exists: true } }));
        setDirty((d) => { const n = { ...d }; delete n[t]; return n; });
      }
      try { localStorage.removeItem(CACHE_KEY); } catch { /* ignore */ }
      setStatus({ kind: 'ok', text: 'Saved. The website now shows your changes.' });
    } catch (e) {
      setStatus({ kind: 'bad', text: `Save failed: ${e.message}` });
    } finally {
      setBusy(false);
    }
  }

  const pending = useMemo(
    () => sheets ? CONTENT_TABS.filter((t) => dirty[t] || !sheets[t].exists) : [],
    [sheets, dirty],
  );

  return (
    <>
      <header className="adm-top">
        <img src="/logo.png" alt="NASCO" />
        <strong className="adm-title">Admin</strong>
        <span className="adm-grow" />
        <span className="adm-user">{auth.username}</span>
        <Link className="adm-btn" to="/" target="_blank">View site</Link>
        <button className="adm-btn" onClick={onLogout}>Log out</button>
      </header>

      {!sheets ? (
        <p className={`adm-msg ${status.kind}`} style={{ margin: '2rem' }}>{status.text}</p>
      ) : (
        <div className="adm-wrap">
          <div className="adm-bar">
            <select value={tab} onChange={(e) => { setTab(e.target.value); setQuery(''); }} aria-label="Section">
              <optgroup label="Website content">
                {CONTENT_TABS.map((t) => <option key={t} value={t}>{t}{dirty[t] ? ' •' : ''}{!sheets[t].exists ? ' (not saved yet)' : ''}</option>)}
              </optgroup>
              <optgroup label="Received">
                {LOG_TABS.map((t) => <option key={t} value={t}>{t} ({sheets[t].rows.length})</option>)}
              </optgroup>
            </select>
            <input className="adm-search" type="search" placeholder="Search…" value={query} onChange={(e) => setQuery(e.target.value)} />
            <span className="adm-grow" />
            <button className="adm-btn" onClick={load} disabled={busy}>Reload</button>
            {!current.readOnly && (
              <button className="adm-btn primary" disabled={busy || !(dirty[tab] || !current.exists)} onClick={() => saveTabs([tab])}>Save this section</button>
            )}
            {pending.length > 1 && (
              <button className="adm-btn primary" disabled={busy} onClick={() => saveTabs(pending)}>Save all ({pending.length})</button>
            )}
          </div>

          {status.text && <p className={`adm-msg ${status.kind}`} role="status">{status.text}</p>}
          <p className="adm-help">{HELP[tab]}{!current.exists && !current.readOnly && ' This section is not in your Google Sheet yet: the sample content is shown. Press Save to create it.'}</p>

          {current.readOnly
            ? <LogTable sheet={current} query={query} />
            : <Editor key={tab} tab={tab} sheet={current} query={query} auth={auth} onStatus={setStatus} setRows={(rows) => setRows(tab, rows)} />}
        </div>
      )}
    </>
  );
}

/* ───────────────────────── Log tables (read only) ───────────────────────── */
function LogTable({ sheet, query }) {
  const q = query.toLowerCase();
  const rows = [...sheet.rows].reverse().filter((r) => !q || r.join(' ').toLowerCase().includes(q));
  if (!sheet.rows.length) return <p className="adm-empty">Nothing received yet.</p>;
  return (
    <div className="adm-scroll">
      <table className="adm-table">
        <thead><tr>{sheet.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}>{v}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

/* ───────────────────────── Editor (one card per row) ───────────────────────── */
function Editor({ tab, sheet, query, setRows, auth, onStatus }) {
  const { columns, rows } = sheet;
  const [uploading, setUploading] = useState('');

  async function upload(ri, ci, file) {
    if (!file) return;
    const id = `${ri}-${ci}`;
    setUploading(id);
    onStatus({ kind: 'info', text: `Uploading “${file.name}”…` });
    try {
      const blob = await prepareFile(file);
      if (blob.size > 6 * 1024 * 1024) throw new Error('File is too large (max 6 MB).');
      const r = await callScript({ type: 'upload', ...auth, filename: file.name, mime: blob.type || file.type, data: await toBase64(blob) });
      if (!r.ok) throw new Error(r.error === 'bad' || r.error === 'locked' ? 'Session expired, please log in again.' : r.error);
      setRows(rowsRef.current.map((row, i) => (i === ri ? row.map((x, j) => (j === ci ? r.url : x)) : row)));
      onStatus({ kind: 'ok', text: 'Uploaded. Press Save to publish the change.' });
    } catch (e) {
      onStatus({ kind: 'bad', text: `Upload failed: ${e.message}` });
    } finally {
      setUploading('');
    }
  }
  const rowsRef = useRef(rows);
  rowsRef.current = rows;
  const q = query.trim().toLowerCase();
  const searching = Boolean(q);
  const hiddenIdx = columns.indexOf('hidden');
  const labelIdx = Math.max(0, columns.findIndex((c) => /^(title_en|name_en|key|path|q_en|text_en|id)$/.test(c)));

  const setCell = (ri, ci, v) => setRows(rows.map((r, i) => (i === ri ? r.map((x, j) => (j === ci ? v : x)) : r)));
  const move = (ri, d) => {
    const j = ri + d;
    if (j < 0 || j >= rows.length) return;
    const next = [...rows];
    [next[ri], next[j]] = [next[j], next[ri]];
    setRows(next);
  };
  const remove = (ri) => {
    if (window.confirm('Delete this row?')) setRows(rows.filter((_, i) => i !== ri));
  };
  const add = () => setRows([...rows, columns.map(() => '')]);

  const visible = rows.map((r, ri) => ({ r, ri })).filter(({ r }) => !q || r.join(' ').toLowerCase().includes(q));
  const fixedList = tab === 'settings' || tab === 'content' || tab === 'nav'; // keys are fixed: no add/delete

  return (
    <>
      {visible.length === 0 && <p className="adm-empty">{rows.length ? 'No rows match your search.' : 'No rows yet.'}</p>}
      <div className="adm-rows">
        {visible.map(({ r, ri }) => (
          <article className={`adm-row ${hiddenIdx >= 0 && /^(true|yes|1)$/i.test(r[hiddenIdx]) ? 'is-hidden' : ''}`} key={ri}>
            <header>
              <span className="adm-num">{ri + 1}</span>
              <span className="adm-label">{r[labelIdx] || '(empty)'}</span>
              <span className="adm-grow" />
              {!searching && <button className="adm-icon" title="Move up" onClick={() => move(ri, -1)} disabled={ri === 0}>↑</button>}
              {!searching && <button className="adm-icon" title="Move down" onClick={() => move(ri, 1)} disabled={ri === rows.length - 1}>↓</button>}
              {!(tab === 'settings' || tab === 'content') && <button className="adm-icon danger" title="Delete row" onClick={() => remove(ri)}>✕</button>}
            </header>
            <div className="adm-fields">
              {columns.map((col, ci) => {
                const val = r[ci] ?? '';
                if (col === 'hidden') {
                  return (
                    <label key={col} className="adm-check">
                      <input type="checkbox" checked={/^(true|yes|1)$/i.test(val)} onChange={(e) => setCell(ri, ci, e.target.checked ? 'TRUE' : '')} />
                      Hide this on the website
                    </label>
                  );
                }
                const rtl = /_ar$|^ar$/.test(col) || (tab === 'settings' && col === 'value_ar');
                const kind = uploadKind(tab, r, columns, col);
                const fid = `f-${tab}-${ri}-${ci}`;
                const busyHere = uploading === `${ri}-${ci}`;
                return (
                  <div key={col} className={`fld ${isLong(col, val) && !kind ? 'wide' : ''}`}>
                    <label htmlFor={fid}>{col}</label>
                    {isLong(col, val) && !kind
                      ? <textarea id={fid} rows={Math.min(8, Math.max(2, Math.ceil(val.length / 60)))} dir={rtl ? 'rtl' : 'auto'} value={val} onChange={(e) => setCell(ri, ci, e.target.value)} />
                      : (
                        <div className="adm-inputrow">
                          <input id={fid} dir={rtl ? 'rtl' : 'auto'} value={val} readOnly={col === 'key'} className={col === 'key' ? 'locked' : ''}
                            placeholder={kind ? (kind === 'image' ? 'Paste an image link or press Upload' : 'Paste a PDF link or press Upload') : ''}
                            onChange={(e) => setCell(ri, ci, e.target.value)} />
                          {kind && (
                            <label className={`adm-btn upload ${busyHere ? 'is-busy' : ''}`}>
                              {busyHere ? 'Uploading…' : 'Upload'}
                              <input type="file" hidden disabled={Boolean(uploading)}
                                accept={kind === 'image' ? 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml' : 'application/pdf'}
                                onChange={(e) => { upload(ri, ci, e.target.files[0]); e.target.value = ''; }} />
                            </label>
                          )}
                        </div>
                      )}
                    {kind === 'image' && val && <img className="adm-thumb" src={resolveImage(val)} alt="" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
                    {kind === 'file' && val && <a className="adm-filelink" href={val} target="_blank" rel="noreferrer">Open file ↗</a>}
                  </div>
                );
              })}
            </div>
          </article>
        ))}
      </div>
      {!fixedList && !searching && <button className="adm-btn add" onClick={add}>+ Add row</button>}
      {tab === 'content' || tab === 'settings' ? <p className="adm-help">Keys are used by the website code, so they are fixed: you can edit the texts and values, but not add, delete or rename keys.</p> : null}
      {!SCRIPT_URL && null}
    </>
  );
}
