import { Link } from 'react-router-dom';
import { useSite, usePageTitle } from '../lib/site.jsx';
import { Btn, CtaBand, CustomersCarousel, Img, PageHero, Section } from '../components/ui.jsx';

export function ProjectCard({ p, compact = false }) {
  const { f, c } = useSite();
  const rows = compact
    ? []
    : [
        ['label.client', f(p, 'client')],
        ['label.status', f(p, 'status')],
        ['label.scope', f(p, 'scope')],
        ['label.location', f(p, 'location')],
      ];
  return (
    <article className="card project">
      <Link to={`/projects/${p.id}`} className="project-img"><Img src={p.image} alt={f(p, 'title')} /></Link>
      <div className="card-body">
        <h3><Link to={`/projects/${p.id}`}>{f(p, 'title')}</Link></h3>
        {rows.length > 0 && (
          <dl className="meta">
            {rows.filter(([, v]) => v).map(([k, v]) => (<div key={k}><dt>{c(k)}</dt><dd>{v}</dd></div>))}
          </dl>
        )}
        {!compact && <Link className="btn btn-outline btn-sm" to={`/projects/${p.id}`}>{c('btn.view_details')}</Link>}
      </div>
    </article>
  );
}

export default function Projects() {
  const { c, s, list } = useSite();
  usePageTitle(c('projects.eyebrow'));
  return (
    <>
      <PageHero title={c('projects.hero.title')} text={c('projects.hero.text')}>
        <Btn href={s('prequalification_url')}>{c('projects.hero.btn')}</Btn>
        <ul className="tags">
          <li>{c('projects.tag1')}</li><li>{c('projects.tag2')}</li><li>{c('projects.tag3')}</li>
        </ul>
      </PageHero>
      <Section eyebrow={c('projects.eyebrow')} title={c('projects.title')} text={c('projects.text')}>
        <div className="grid grid-3">{list('projects').map((p) => <ProjectCard key={p.id} p={p} />)}</div>
      </Section>
      <CustomersCarousel />
      <CtaBand />
    </>
  );
}

export function ProjectDetail({ id }) {
  const { c, f, list } = useSite();
  const p = list('projects').find((x) => x.id === id);
  usePageTitle(p ? f(p, 'title') : '');
  if (!p) return <PageHero title={c('notfound.title')}><Btn to="/projects/">{c('btn.back_projects')}</Btn></PageHero>;
  const rows = [
    ['label.client', f(p, 'client')], ['label.status', f(p, 'status')], ['label.scope', f(p, 'scope')],
    ['label.location', f(p, 'location')], ['label.aluminium', p.aluminium], ['label.glass', p.glass],
  ].filter(([, v]) => v);
  return (
    <>
      <PageHero title={f(p, 'title')}><Btn to="/projects/" variant="ghost">{c('btn.back_projects')}</Btn></PageHero>
      <Section>
        <div className="detail">
          <Img src={p.image} alt={f(p, 'title')} className="detail-img" />
          <div>
            <dl className="meta big">
              {rows.map(([k, v]) => (
                <div key={k}><dt>{c(k)}</dt><dd>{k === 'label.location' && p.location_url ? <a href={p.location_url} target="_blank" rel="noreferrer">{v}</a> : v}</dd></div>
              ))}
            </dl>
            {f(p, 'desc') && <p className="lead left">{f(p, 'desc')}</p>}
          </div>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
