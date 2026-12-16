import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../lib/site.jsx';
import { resolveImage } from '../lib/img.js';

// Picture with a branded placeholder when the sheet has no image (or it fails to load)
export function Img({ src, alt = '', className = '', contain = false }) {
  const url = resolveImage(src);
  return url ? (
    <img
      className={`img ${contain ? 'img-contain' : ''} ${className}`}
      src={url}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
    />
  ) : (
    <div className={`img placeholder ${className}`} role="img" aria-label={alt}>
      <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="m21 16-5-5-8 8" />
      </svg>
    </div>
  );
}

// Button that works for internal routes, hash links and external files
export function Btn({ to, href, variant = 'primary', children }) {
  const cls = `btn btn-${variant}`;
  if (to) return <Link className={cls} to={to}>{children}</Link>;
  if (!href) return null;
  return <a className={cls} href={href} target="_blank" rel="noreferrer">{children}</a>;
}

export function Section({ id, eyebrow, title, text, alt, center = true, children }) {
  return (
    <section id={id} className={`section ${alt ? 'section-alt' : ''}`}>
      <div className="container">
        {(eyebrow || title || text) && (
          <header className={`section-head ${center ? 'center' : ''}`}>
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            {title && <h2>{title}</h2>}
            {text && <p className="lead">{text}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}

export function PageHero({ eyebrow, title, text, children }) {
  return (
    <section className="page-hero">
      <div className="container">
        {eyebrow && <span className="eyebrow light">{eyebrow}</span>}
        <h1>{title}</h1>
        {text && <p className="lead">{text}</p>}
        {children && <div className="btn-row">{children}</div>}
      </div>
    </section>
  );
}

const ICONS = {
  facebook: 'M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z',
  linkedin: 'M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 1 1 0-4.1 2.1 2.1 0 0 1 0 4.1zM7.1 20.5H3.6V9h3.5v11.5z',
  instagram: 'M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 4 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 3.7a6.1 6.1 0 1 0 0 12.2 6.1 6.1 0 0 0 0-12.2zm0 10.1a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-10.4a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z',
  whatsapp: 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.300 1.200-1.800 1.200-.5.100-1 .200-3.300-.700-2.800-1.100-4.600-3.900-4.700-4.100-.100-.200-1.100-1.500-1.100-2.800 0-1.300.7-1.900.9-2.200.2-.200.500-.300.700-.300h.5c.2 0 .4 0 .6.500.2.500.8 1.900.8 2 .1.100.1.300 0 .500-.1.200-.1.300-.3.500l-.4.500c-.1.100-.3.300-.1.600.2.300.7 1.200 1.600 1.900 1.100 1 2 1.300 2.300 1.400.3.100.5.100.600-.1.200-.2.700-.8.900-1.100.2-.3.400-.2.600-.1.300.1 1.600.8 1.900.9.300.200.500.2.500.4.100.1.100.7-.100 1.400z',
};

export function SocialIcons({ whatsapp = false }) {
  const { s } = useSite();
  const links = [
    ['facebook', s('facebook')],
    ['linkedin', s('linkedin')],
    ['instagram', s('instagram')],
  ];
  if (whatsapp && s('whatsapp')) links.push(['whatsapp', `https://wa.me/${s('whatsapp').replace(/\D/g, '')}`]);
  return (
    <div className="social">
      {links.filter(([, url]) => url).map(([name, url]) => (
        <a key={name} href={url} target="_blank" rel="noreferrer" aria-label={name}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d={ICONS[name]} /></svg>
        </a>
      ))}
    </div>
  );
}

// "Why customers choose us" strip with prev/next controls
export function CustomersCarousel() {
  const { list, f, c, isRTL } = useSite();
  const ref = useRef(null);
  const items = list('customers');
  const scroll = (dir) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * (isRTL ? -1 : 1) * el.clientWidth * 0.8, behavior: 'smooth' });
  };
  return (
    <Section title={c('customers.title')} text={c('customers.text')} alt>
      <div className="carousel">
        <button className="carousel-btn" onClick={() => scroll(-1)} aria-label={c('btn.prev')}>{isRTL ? '›' : '‹'}</button>
        <div className="carousel-track" ref={ref}>
          {items.map((it, i) => (
            <div className="logo-tile" key={i}>
              {it.logo ? <Img src={it.logo} alt={f(it, 'name')} contain /> : <span>{f(it, 'name')}</span>}
            </div>
          ))}
        </div>
        <button className="carousel-btn" onClick={() => scroll(1)} aria-label={c('btn.next')}>{isRTL ? '‹' : '›'}</button>
      </div>
    </Section>
  );
}

export function CtaBand({ title, text, children }) {
  const { c } = useSite();
  return (
    <section className="cta-band">
      <div className="container">
        <h2>{title ?? c('cta.title')}</h2>
        <p>{text ?? c('cta.text')}</p>
        <div className="btn-row center">{children ?? <Btn to="/contact/" variant="light">{c('btn.contact_now')}</Btn>}</div>
      </div>
    </section>
  );
}

export function SocialBand() {
  const { c } = useSite();
  return (
    <div className="social-band">
      <div className="container">
        <span>{c('footer.connect')}</span>
        <SocialIcons />
      </div>
    </div>
  );
}

export function LogoGrid({ items }) {
  const { f } = useSite();
  return (
    <div className="logo-grid">
      {items.map((it, i) => (
        <figure className="logo-card" key={i}>
          <div className="logo-card-img">
            {it.logo ? <Img src={it.logo} alt={f(it, 'name')} contain /> : <span className="logo-fallback">{f(it, 'name').slice(0, 2).toUpperCase()}</span>}
          </div>
          <figcaption>{f(it, 'name')}</figcaption>
        </figure>
      ))}
    </div>
  );
}
