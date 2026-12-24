import {setRequestLocale} from 'next-intl/server';
import Hero from '@/components/home/Hero';
import ServicesSection from '@/components/home/ServicesSection';
import NationalityFlags from '@/components/home/NationalityFlags';
import TrustBadgesTop from '@/components/home/TrustBadgesTop';
import Stats from '@/components/home/Stats';
import CTABanner from '@/components/home/CTABanner';
import WhatsAppPopup from '@/components/shared/WhatsAppPopup';
import GuaranteeInfo from '@/components/home/GuaranteeInfo';
import { getServices } from '@/lib/getServices';
import { getHomeHeroContent, getPageCms } from '@/lib/getPageContent';
import { getSite } from '@/lib/getSite';

type Props = {params: Promise<{locale: string}>};

export default async function HomePage({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);
  const [{ services }, { hero }, homeCms, { site }] = await Promise.all([
    getServices(),
    getHomeHeroContent(locale),
    getPageCms('home', locale),
    getSite(),
  ]);

  return (
    <>
      <WhatsAppPopup />
      <Hero initialContent={hero} />
      <ServicesSection initialServices={services} />
      <NationalityFlags />
      <TrustBadgesTop section={homeCms.sections.accreditation} />
      <Stats section={homeCms.sections.stats} />
      <GuaranteeInfo section={homeCms.sections.guarantee} />
      <CTABanner section={homeCms.sections.cta} whatsappNumber={site.whatsapp ?? undefined} />
    </>
  );
}
