import {setRequestLocale} from 'next-intl/server';
import type {Metadata} from 'next';
import {buildAlternates} from '@/lib/seo';
import {getPageCms} from '@/lib/getPageContent';
import ContactPageClient from './ContactPageClient';

type Props = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {locale} = await params;
  const isAr = locale === 'ar';
  const cms = await getPageCms('contact', locale);
  const title = cms.meta.title || (isAr ? 'تواصل معنا' : 'Contact Us');
  const description = cms.meta.description || (isAr
    ? 'تواصل مع الصفار للاستقدام — اتصل بنا أو راسلنا عبر واتساب أو البريد الإلكتروني support@alsaffar.pro.'
    : 'Contact Alsaffar Manpower Recruitment — call, WhatsApp, or email support@alsaffar.pro.');
  const alternates = buildAlternates(locale, '/contact');
  return {
    title,
    description,
    alternates,
    openGraph: {title, description, url: alternates.canonical},
  };
}

export default async function ContactPage({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);
  const cms = await getPageCms('contact', locale);
  const content = {
    bannerTitle: cms.sections.hero?.heading,
    bannerSubtitle: cms.sections.hero?.body,
    formHeading: cms.sections['contact-form']?.heading,
    formBody: cms.sections['contact-form']?.body,
    sidebarHeading: cms.sections['contact-form']?.sidebar_heading,
  };
  return <ContactPageClient content={content} />;
}
