import { useSite, usePageTitle } from '../lib/site.jsx';
import { CtaBand, CustomersCarousel, LogoGrid, PageHero, Section } from '../components/ui.jsx';

export default function Consultants() {
  const { c, list } = useSite();
  usePageTitle(c('consultants.title'));
  return (
    <>
      <PageHero title={c('consultants.title')} />
      <Section eyebrow={c('consultants.partners')}>
        <LogoGrid items={list('consultants')} />
      </Section>
      <Section title={c('clients.title')} text={c('clients.text')} alt>
        <LogoGrid items={list('clients')} />
      </Section>
      <CustomersCarousel />
      <CtaBand />
    </>
  );
}
