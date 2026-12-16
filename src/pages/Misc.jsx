import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSite, usePageTitle } from '../lib/site.jsx';
import { hasEndpoint, submitToSheet } from '../lib/submit.js';
import { Btn, CtaBand, Img, PageHero, Section } from '../components/ui.jsx';
import { ProjectDetail } from './Projects.jsx';

export function ProjectRoute() {
  const { id } = useParams();
  return <ProjectDetail id={id} />;
}

/* ───────── FAQ ───────── */
export function Faq() {
  const { c, f, list, lang } = useSite();
  usePageTitle(c('faq.title'));
  const [open, setOpen] = useState('0');
  const rows = list('faq');
  const groups = [...new Set(rows.map((r) => f(r, 'group')))];
  return (
    <>
      <PageHero eyebrow={c('faq.eyebrow')} title={c('faq.title')} text={c('faq.text')} />
      <Section>
        <div className="faq" key={lang}>
          {groups.map((g) => (
            <div key={g}>
              <h3 className="faq-group">{g}</h3>
              {rows.map((r, i) => f(r, 'group') === g && (
                <div className={`faq-item ${open === String(i) ? 'open' : ''}`} key={i}>
                  <button aria-expanded={open === String(i)} onClick={() => setOpen(open === String(i) ? '' : String(i))}>
                    {f(r, 'q')}<span aria-hidden="true">+</span>
                  </button>
                  {open === String(i) && <p>{f(r, 'a')}</p>}
                </div>
              ))}
            </div>
          ))}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

/* ───────── Privacy ───────── */
export function Privacy() {
  const { c, f, list } = useSite();
  usePageTitle(c('privacy.title'));
  return (
    <>
      <PageHero title={c('privacy.title')} text={c('privacy.updated')} />
      <Section>
        <div className="prose">
          <p className="lead left">{c('privacy.intro')}</p>
          {list('privacy').map((p, i) => (
            <div key={i}><h3>{i + 1}. {f(p, 'title')}</h3><p>{f(p, 'body')}</p></div>
          ))}
        </div>
      </Section>
    </>
  );
}

/* ───────── Blog ───────── */
export function Blog() {
  const { c, f, list } = useSite();
  usePageTitle(c('blog.title'));
  const posts = [...list('blog')].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const [email, setEmail] = useState('');
  const [state, setState] = useState('idle');

  async function subscribe(e) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setState('invalid');
    try {
      if (hasEndpoint) await submitToSheet('newsletter', { email });
      setState('sent'); setEmail('');
    } catch { setState('error'); }
  }

  return (
    <>
      <PageHero eyebrow={c('blog.eyebrow')} title={c('blog.title')} text={c('blog.text')} />
      <Section>
        {posts.length === 0 ? (
          <p className="muted center-text">{c('blog.empty')}</p>
        ) : (
          <div className="grid grid-3">
            {posts.map((p) => (
              <article className="card project" key={p.id}>
                <Link to={`/blogs/${p.id}`} className="project-img"><Img src={p.image} alt={f(p, 'title')} /></Link>
                <div className="card-body">
                  {p.date && <time className="muted">{p.date}</time>}
                  <h3><Link to={`/blogs/${p.id}`}>{f(p, 'title')}</Link></h3>
                  <p>{f(p, 'excerpt')}</p>
                  <Link className="more" to={`/blogs/${p.id}`}>{c('btn.read_more')} →</Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </Section>
      <Section title={c('blog.subscribe.title')} alt>
        <form className="subscribe" onSubmit={subscribe} noValidate>
          <input type="email" dir="ltr" placeholder={c('blog.subscribe.placeholder')} value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn btn-primary">{c('blog.subscribe.btn')}</button>
        </form>
        {state === 'sent' && <p className="notice ok center-text">{c('blog.subscribe.ok')}</p>}
        {(state === 'error' || state === 'invalid') && <p className="notice bad center-text">{c('form.error')}</p>}
      </Section>
    </>
  );
}

export function BlogPost() {
  const { id } = useParams();
  const { c, f, list } = useSite();
  const p = list('blog').find((x) => x.id === id);
  usePageTitle(p ? f(p, 'title') : '');
  if (!p) return <PageHero title={c('notfound.title')}><Btn to="/blogs/">{c('btn.back_blog')}</Btn></PageHero>;
  return (
    <>
      <PageHero title={f(p, 'title')} text={p.date}><Btn to="/blogs/" variant="ghost">{c('btn.back_blog')}</Btn></PageHero>
      <Section>
        <div className="prose">
          {p.image && <Img src={p.image} alt={f(p, 'title')} className="detail-img" />}
          {f(p, 'body').split(/\n+/).map((para, i) => <p key={i}>{para}</p>)}
        </div>
      </Section>
    </>
  );
}

export function NotFound() {
  const { c } = useSite();
  return <PageHero title={c('notfound.title')} text={c('notfound.text')}><Btn to="/">{c('notfound.btn')}</Btn></PageHero>;
}
