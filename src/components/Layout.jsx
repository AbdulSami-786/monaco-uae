import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useSite, useToggleLang } from '../lib/site.jsx';
import { SocialIcons } from './ui.jsx';
import { resolveImage } from '../lib/img.js';

function Header() {
  const { list, f, c, s } = useSite();
  const toggle = useToggleLang();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <header className={`header ${scrolled ? 'scrolled' : ''}`}>
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label={s('site_name')}>
          <img src={resolveImage(s('logo')) || '/logo.png'} alt={s('site_name')} height="52" />
        </Link>
        <nav className={`nav ${open ? 'open' : ''}`} aria-label="Main">
          {list('nav').map((n) => (
            <NavLink key={n.path} to={n.path} end={n.path === '/'}>{f(n, 'label')}</NavLink>
          ))}
          <div className="nav-extra">
            <button className="lang-btn" onClick={toggle}>{c('lang.switch')}</button>
            <SocialIcons />
          </div>
        </nav>
        <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span /><span /><span />
        </button>
      </div>
    </header>
  );
}

function Footer() {
  const { list, f, c, s } = useSite();
  const nav = list('nav');
  const phone = (p) => p.replace(/[^\d+]/g, '');
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <img className="footer-logo" src={resolveImage(s('logo')) || '/logo.png'} alt={s('site_name')} height="60" />
          <p>{c('footer.about')}</p>
          <SocialIcons />
        </div>
        <div>
          <h4>{c('footer.pages')}</h4>
          <ul>{nav.slice(0, 4).map((n) => <li key={n.path}><Link to={n.path}>{f(n, 'label')}</Link></li>)}</ul>
        </div>
        <div>
          <h4>{c('footer.useful')}</h4>
          <ul>
            <li><Link to="/contact/">{f(nav.find((n) => n.path === '/contact/') || { label_en: 'Contact Us' }, 'label')}</Link></li>
            <li><Link to="/blogs/">{c('footer.blog')}</Link></li>
            <li><Link to="/privacy/">{c('footer.privacy')}</Link></li>
            <li><Link to="/faq/">{c('footer.faq')}</Link></li>
          </ul>
        </div>
        <div>
          <h4>{c('footer.contact')}</h4>
          <ul className="contact-list">
            {s('address') && <li>{s('address')}</li>}
            {s('email') && <li><a href={`mailto:${s('email')}`}>{s('email')}</a></li>}
            {s('phone1') && <li><a href={`tel:${phone(s('phone1'))}`} dir="ltr">{s('phone1')}</a></li>}
            {s('phone2') && <li><a href={`tel:${phone(s('phone2'))}`} dir="ltr">{s('phone2')}</a></li>}
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">© {new Date().getFullYear()} {s('site_name')}. {c('footer.rights')}.</div>
      </div>
    </footer>
  );
}

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 80);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function Layout() {
  const { s, c } = useSite();
  const wa = s('whatsapp').replace(/\D/g, '');
  return (
    <>
      <ScrollManager />
      <Header />
      <main><Outlet /></main>
      <Footer />
      {wa && (
        <a className="wa-float" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" aria-label={c('contact.whatsapp')}>
          <svg viewBox="0 0 24 24" width="28" height="28" fill="#fff"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.300-.7-2.800-1.100-4.600-3.900-4.700-4.100-.1-.2-1.100-1.500-1.100-2.800 0-1.300.7-1.900.9-2.200.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5.2.5.8 1.900.8 2 .1.1.1.3 0 .5-.1.2-.1.3-.3.5l-.4.5c-.1.1-.3.3-.1.6.2.3.7 1.200 1.600 1.900 1.100 1 2 1.300 2.300 1.400.3.1.5.1.6-.1.2-.2.7-.8.9-1.100.2-.3.4-.2.6-.1.3.1 1.600.8 1.900.9.3.2.5.2.5.4.1.1.1.7-.1 1.400z" /></svg>
        </a>
      )}
    </>
  );
}
