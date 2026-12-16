import { Link } from 'react-router-dom';
import { useSite, usePageTitle } from '../lib/site.jsx';
import { resolveImage } from '../lib/img.js';
import { Btn, CtaBand, CustomersCarousel, Img, Section, SocialBand } from '../components/ui.jsx';
import { ProjectCard } from './Projects.jsx';

export default function Home() {
  const { c, s, list, f } = useSite();
  usePageTitle('');
  const stats = [
    ['stat_years', 'stat.years'],
    ['stat_done', 'stat.done'],
    ['stat_ongoing', 'stat.ongoing'],
    ['stat_employees', 'stat.employees'],
  ];
  const heroImg = resolveImage(s('hero_image'));

  return (
    <>
      <section className="hero">
        <div className="hero-bg" style={heroImg ? { backgroundImage: `url("${heroImg}")` } : undefined} />
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow light">{s('site_name')}</span>
            <h1>{c('home.hero.title')}</h1>
            <p className="lead">{c('home.hero.text')}</p>
            <div className="btn-row">
              <Btn to="/about/">{c('btn.learn_more')}</Btn>
              <Btn to="/contact/" variant="ghost">{c('btn.discuss')}</Btn>
            </div>
          </div>
          <div className="hero-logo"><img src={resolveImage(s('logo')) || '/logo.png'} alt={s('site_name')} /></div>
        </div>
      </section>

      <section className="stats">
        <div className="container">
          <h2 className="stats-title">{c('home.stats.title')}</h2>
          <div className="stats-grid">
            {stats.map(([k, label]) => (
              <div className="stat" key={k}>
                <strong dir="ltr">{s(k)}</strong>
                <span>{c(label)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Section title={c('home.featured.title')} text={c('home.featured.text')}>
        <div className="grid grid-3">
          {list('projects').slice(0, 6).map((p) => <ProjectCard key={p.id} p={p} compact />)}
        </div>
      </Section>

      <section className="cta-band dark">
        <div className="container">
          <h2>{c('home.innovate.title')}</h2>
          <p>{c('home.innovate.text')}</p>
          <div className="btn-row center">
            <Btn to="/projects/">{c('btn.view_projects')}</Btn>
            <Btn to="/contact/" variant="light">{c('btn.discuss')}</Btn>
            <Btn href={s('brochure_url')} variant="ghost">{c('btn.brochure')}</Btn>
          </div>
        </div>
      </section>

      <Section title={c('home.why.title')} text={c('home.why.tagline')} alt>
        <div className="grid grid-3">
          {list('why').map((w, i) => (
            <article className="card feature" key={i}>
              <span className="feature-num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{f(w, 'title')}</h3>
              <p>{f(w, 'desc')}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section title={c('home.e2e.title')} text={c('home.e2e.text')}>
        <ol className="steps-inline">
          {list('process').map((p, i) => (
            <li key={i}><span>{i + 1}</span>{f(p, 'title')}</li>
          ))}
        </ol>
        <div className="center-row"><Link className="btn btn-primary" to="/services/">{c('btn.learn_more')}</Link></div>
      </Section>

      <CustomersCarousel />
      <CtaBand />
      <SocialBand />
    </>
  );
}
