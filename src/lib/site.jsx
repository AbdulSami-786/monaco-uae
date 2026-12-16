import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SEED, SCHEMA } from '../data/seed.js';
import { SCRIPT_URL } from '../config.js';

const CACHE_KEY = 'cms-cache-v2';
const LANG_KEY = 'site-lang';

const truthy = (v) => /^(true|yes|1|y|x)$/i.test(String(v || '').trim());

function clean(tab, rows) {
  let out = rows.filter((r) => !truthy(r.hidden));
  if (tab !== 'settings' && tab !== 'content' && out.some((r) => r.order)) {
    out = [...out].sort((a, b) => (parseFloat(a.order) || 999) - (parseFloat(b.order) || 999));
  }
  return out;
}

// One request to the Apps Script returns every public tab (the private "users" tab is never included).
async function loadFromSheet() {
  const res = await fetch(`${SCRIPT_URL}?action=data`);
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || 'sheet error');
  const data = {};
  for (const tab of Object.keys(SCHEMA)) {
    const rows = json.tabs?.[tab];
    // only accept a tab whose header matches what the site expects
    if (Array.isArray(rows) && (rows.length === 0 || SCHEMA[tab][0] in rows[0])) data[tab] = rows;
    else if (rows) console.warn('[CMS] ignoring tab with unexpected columns:', tab);
  }
  return data;
}

const SiteContext = createContext(null);
export const useSite = () => useContext(SiteContext);

export function SiteProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const q = new URLSearchParams(window.location.search).get('lang'); // e.g. /?lang=ar
    if (q === 'ar' || q === 'en') return q;
    try { return localStorage.getItem(LANG_KEY) || 'en'; } catch { return 'en'; }
  });
  const [remote, setRemote] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}'); } catch { return {}; }
  });
  const [synced, setSynced] = useState(!SCRIPT_URL);

  useEffect(() => {
    if (!SCRIPT_URL) return;
    let alive = true;
    loadFromSheet()
      .then((data) => {
        if (!alive) return;
        setRemote(data);
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch { /* storage full */ }
      })
      .catch((e) => console.warn('[CMS] sheet unavailable, using cache/built-in content', e))
      .finally(() => alive && setSynced(true));
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem(LANG_KEY, lang); } catch { /* ignore */ }
  }, [lang]);

  const value = useMemo(() => {
    const tabData = (tab) => clean(tab, remote[tab] ?? SEED[tab] ?? []);
    const contentMap = (() => {
      const m = {};
      for (const r of SEED.content) m[r.key] = r;
      for (const r of remote.content || []) m[r.key] = r; // sheet wins
      return m;
    })();
    const settingsMap = (() => {
      const m = {};
      for (const r of SEED.settings) m[r.key] = r;
      for (const r of remote.settings || []) m[r.key] = r;
      return m;
    })();

    // text block by key, in the current language (falls back to English, then to the built-in text)
    const c = (key) => {
      const r = contentMap[key];
      if (!r) return '';
      return (lang === 'ar' ? r.ar || r.en : r.en) || '';
    };
    // company setting by key
    const s = (key) => {
      const r = settingsMap[key];
      if (!r) return '';
      return (lang === 'ar' ? r.value_ar || r.value_en : r.value_en) || '';
    };
    // localised field of a row: f(row,'title') → row.title_ar || row.title_en
    const f = (row, field) => (lang === 'ar' ? row[`${field}_ar`] || row[`${field}_en`] : row[`${field}_en`]) || '';
    return { lang, setLang, list: tabData, c, s, f, synced, isRTL: lang === 'ar' };
  }, [lang, remote, synced]);

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function usePageTitle(title) {
  const { s } = useSite();
  const name = s('site_name');
  useEffect(() => {
    document.title = title ? `${title} | ${name}` : name;
  }, [title, name]);
}

export const useToggleLang = () => {
  const { lang, setLang } = useSite();
  return useCallback(() => setLang(lang === 'ar' ? 'en' : 'ar'), [lang, setLang]);
};
