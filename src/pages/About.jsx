import { Link } from 'react-router-dom';
import { useSite, usePageTitle } from '../lib/site.jsx';
import { Btn, CtaBand, CustomersCarousel, Img, PageHero, Section, SocialBand } from '../components/ui.jsx';

export default function About() {
  const { c, s, f, list } = useSite();
  usePageTitle(c('about.hero.title'));
  return (
    <>
      <PageHero eyebrow={c('about.hero.sub')} title={c('about.hero.title')} text={c('about.hero.text')}>
        <Btn href={s('brochure_url')}>{c('btn.brochure')}</Btn>
        <Btn to="/services/#sectors" variant="ghost">{c('about.sectors_btn')}</Btn>
      </PageHero>

      <Section title={c('about.glance.title')}>
        <ul className="check-list">
          {list('glance').map((g, i) => <li key={i}>{f(g, 'text')}</li>)}
        </ul>
      </Section>

      <Section title={c('about.values.title')} text={c('about.values.text')} alt>
        <div className="grid grid-3">
          {list('values').map((v, i) => (
            <article className="card feature" key={i}><h3>{f(v, 'title')}</h3><p>{f(v, 'desc')}</p></article>
          ))}
        </div>
        <div className="grid grid-2 vm">
          <article className="card"><h3>{c('about.vision.title')}</h3><p>{c('about.vision.text')}</p></article>
          <article className="card"><h3>{c('about.mission.title')}</h3><p>{c('about.mission.text')}</p></article>
        </div>
      </Section>

      <Section title={c('about.iso.title')} text={c('about.iso.text')}>
        <div className="grid grid-3">
          {list('certs').map((x, i) => <Img key={i} src={x.image} alt={f(x, 'title')} className="cert" contain />)}
        </div>
      </Section>

      <Section eyebrow={c('about.factory.line')} title={c('about.factory.title')} text={c('about.factory.text')} alt>
        <div className="gallery">
          {list('factory').map((x, i) => <Img key={i} src={x.image} alt={f(x, 'title')} />)}
        </div>
      </Section>

      <Section title={c('about.services.title')}>
        <div className="grid grid-3">
          {list('services').map((sv) => (
            <article className="card service" key={sv.id}>
              <Img src={sv.image} alt={f(sv, 'title')} />
              <div className="card-body">
                <h3>{f(sv, 'title')}</h3>
                <Link className="more" to="/services/">{c('btn.click_more')} →</Link>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <CtaBand title={c('about.custom.title')} text={c('about.custom.text')}>
        <Btn to="/contact/" variant="light">{c('btn.contact_experts')}</Btn>
      </CtaBand>
      <CustomersCarousel />
      <CtaBand />
      <SocialBand />
    </>
  );
}
