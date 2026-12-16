import { useSite, usePageTitle } from '../lib/site.jsx';
import { Btn, CtaBand, CustomersCarousel, Img, PageHero, Section } from '../components/ui.jsx';

export default function Services() {
  const { c, s, f, list } = useSite();
  usePageTitle(c('services.hero.title'));
  return (
    <>
      <PageHero title={c('services.hero.title')} text={c('services.hero.text')} />

      <Section>
        <div className="rows">
          {list('services').map((sv) => (
            <article className="row-item" key={sv.id} id={sv.id}>
              <Img src={sv.image} alt={f(sv, 'title')} />
              <div>
                <h3>{f(sv, 'title')}</h3>
                <p>{f(sv, 'desc')}</p>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <CtaBand title={c('services.cta.title')} text={c('services.cta.text')}>
        <Btn to="/contact/" variant="light">{c('btn.contact_team')}</Btn>
        <Btn href={s('brochure_url')} variant="ghost">{c('btn.profile')}</Btn>
      </CtaBand>

      <Section id="sectors" eyebrow={c('services.sectors.eyebrow')} title={c('services.sectors.title')} text={c('services.sectors.text')}>
        <div className="grid grid-3">
          {list('sectors').map((x, i) => (
            <article className="card feature" key={i}><h3>{f(x, 'title')}</h3><p>{f(x, 'desc')}</p></article>
          ))}
        </div>
        <div className="center-row"><Btn to="/projects/">{c('services.sectors.btn')}</Btn></div>
      </Section>

      <Section title={c('services.process.title')} alt>
        <ol className="timeline">
          {list('process').map((p, i) => (
            <li key={i}><span className="timeline-num">{i + 1}</span><div><h3>{f(p, 'title')}</h3><p>{f(p, 'desc')}</p></div></li>
          ))}
        </ol>
      </Section>

      <CustomersCarousel />
      <CtaBand />
    </>
  );
}
