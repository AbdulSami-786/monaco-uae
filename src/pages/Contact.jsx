import { useState } from 'react';
import { useSite, usePageTitle } from '../lib/site.jsx';
import { resolveMapSrc } from '../lib/img.js';
import { hasEndpoint, submitToSheet } from '../lib/submit.js';
import { Btn, CtaBand, CustomersCarousel, PageHero, Section, SocialIcons } from '../components/ui.jsx';

export default function Contact() {
  const { c, s } = useSite();
  usePageTitle(c('contact.title'));
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', message: '', website: '' });
  const [state, setState] = useState('idle'); // idle | sending | sent | error | invalid
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const map = resolveMapSrc(s('map_embed'));
  const digits = (v) => v.replace(/[^\d+]/g, '');

  async function onSubmit(e) {
    e.preventDefault();
    if (form.website) return; // honeypot: bots fill the hidden field
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || !form.message.trim()) return setState('invalid');
    setState('sending');
    try {
      if (hasEndpoint) {
        await submitToSheet('contact', form);
      } else {
        // No Google Sheet endpoint configured yet: fall back to the visitor's email app.
        const body = `${form.message}\n\n${form.name}\n${form.phone}\n${form.company}\n${form.email}`;
        window.location.href = `mailto:${s('email')}?subject=${encodeURIComponent('Website enquiry')}&body=${encodeURIComponent(body)}`;
      }
      setState('sent');
      setForm({ name: '', email: '', phone: '', company: '', message: '', website: '' });
    } catch {
      setState('error');
    }
  }

  return (
    <>
      <PageHero title={c('contact.title')} text={c('contact.text')} />
      {map && (
        <div className="map"><iframe title="map" src={map} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /></div>
      )}
      <Section>
        <div className="contact-grid">
          <form className="card form" onSubmit={onSubmit} noValidate>
            <div className="field-row">
              <label>{c('form.name')} *<input value={form.name} onChange={set('name')} autoComplete="name" required /></label>
              <label>{c('form.email')} *<input type="email" dir="ltr" value={form.email} onChange={set('email')} autoComplete="email" required /></label>
            </div>
            <div className="field-row">
              <label>{c('form.phone')}<input type="tel" dir="ltr" value={form.phone} onChange={set('phone')} autoComplete="tel" /></label>
              <label>{c('form.company')}<input value={form.company} onChange={set('company')} autoComplete="organization" /></label>
            </div>
            <label>{c('form.message')} *<textarea rows="6" value={form.message} onChange={set('message')} required /></label>
            <input className="hp" tabIndex="-1" autoComplete="off" aria-hidden="true" value={form.website} onChange={set('website')} />
            <button className="btn btn-primary" disabled={state === 'sending'}>{state === 'sending' ? c('form.sending') : c('form.send')}</button>
            {state === 'sent' && <p className="notice ok" role="status">{c('form.sent')}</p>}
            {state === 'error' && <p className="notice bad" role="alert">{c('form.error')}</p>}
            {state === 'invalid' && <p className="notice bad" role="alert">{c('form.required')}</p>}
          </form>

          <aside className="card info">
            {s('address') && <div><h4>{c('contact.address')}</h4><p>{s('address')}</p></div>}
            {(s('phone1') || s('phone2')) && (
              <div><h4>{c('contact.phone')}</h4>
                {[s('phone1'), s('phone2')].filter(Boolean).map((p) => <p key={p}><a href={`tel:${digits(p)}`} dir="ltr">{p}</a></p>)}
              </div>
            )}
            {s('email') && <div><h4>{c('contact.email')}</h4><p><a href={`mailto:${s('email')}`}>{s('email')}</a></p></div>}
            <div className="btn-row">
              {s('whatsapp') && <Btn href={`https://wa.me/${s('whatsapp').replace(/\D/g, '')}`} variant="outline">{c('contact.whatsapp')}</Btn>}
              <Btn href={s('brochure_url')} variant="outline">{c('btn.brochure')}</Btn>
            </div>
            <SocialIcons />
            {map && <p className="muted">{c('contact.map')}</p>}
          </aside>
        </div>
      </Section>
      <CustomersCarousel />
      <CtaBand />
    </>
  );
}
