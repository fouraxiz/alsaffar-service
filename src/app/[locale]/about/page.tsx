import {setRequestLocale} from 'next-intl/server';
import {useTranslations, useLocale} from 'next-intl';
import {Target, Eye, Award, MapPin, Clock, FileText, Shield, Zap, Heart} from 'lucide-react';
import Image from 'next/image';
import type {Metadata} from 'next';
import {buildAlternates} from '@/lib/seo';
import PageBanner from '@/components/shared/PageBanner';
import CmsText from '@/components/shared/CmsText';
import {getSite} from '@/lib/getSite';
import {getPageCms, type PageCms} from '@/lib/getPageContent';

type Props = {params: Promise<{locale: string}>};

/** Titles the ERP seeds into the hero section; treated as "not customised". */
const PLACEHOLDER_HERO_TITLES = ['About', 'من نحن'];

const DEFAULT_STORY_IMAGE = 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&q=80';

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {locale} = await params;
  const isAr = locale === 'ar';
  const cms = await getPageCms('about', locale);
  const title = cms.meta.title || (isAr ? 'من نحن' : 'About Us');
  const description = cms.meta.description || (isAr
    ? 'تعرف على شركة الصفار للاستقدام — خبرة وموثوقية في استقدام العمالة بالمملكة العربية السعودية.'
    : 'Learn about Alsaffar Manpower Recruitment — trusted, licensed worker recruitment in Saudi Arabia.');
  const alternates = buildAlternates(locale, '/about');
  return {
    title,
    description,
    alternates,
    openGraph: {title, description, url: alternates.canonical},
  };
}

function AboutContent({officeAddress, cms}: {officeAddress: string; cms: PageCms}) {
  const t = useTranslations('about');
  const locale = useLocale();
  const isAr = locale === 'ar';

  /** ERP value for section/field, or the static default when the client has not filled it. */
  const txt = (section: string, field: string, fallback: string): string =>
    cms.sections[section]?.[field] || fallback;

  const heroHeading = cms.sections.hero?.heading;
  const heroTitle = heroHeading && !PLACEHOLDER_HERO_TITLES.includes(heroHeading) ? heroHeading : t('title');
  const heroSubtitle = cms.sections.hero?.body || t('subtitle');

  const storyImage = cms.sections['about-story']?.image_url;

  const stats = [
    {n: 1, number: '15+', label: isAr ? 'سنة خبرة' : 'Years Experience'},
    {n: 2, number: '5,000+', label: isAr ? 'عامل تم توظيفه' : 'Workers Placed'},
    {n: 3, number: '12+', label: isAr ? 'دولة مصدر' : 'Source Countries'},
    {n: 4, number: '98%', label: isAr ? 'رضا العملاء' : 'Client Satisfaction'},
  ].map((s) => ({
    number: txt('about-stats', `stat${s.n}_number`, s.number),
    label: txt('about-stats', `stat${s.n}_label`, s.label),
  }));

  const values = [
    {n: 1, icon: <Shield size={30} />, key: 'integrity', color: 'text-brand-orange bg-brand-orange/10', title: isAr ? 'النزاهة' : 'Integrity', desc: isAr ? 'نلتزم بالشفافية والأمانة في كل ما نقدمه' : 'Transparency and honesty in everything we do'},
    {n: 2, icon: <Award size={30} />, key: 'quality', color: 'text-violet-600 bg-violet-50', title: isAr ? 'الجودة' : 'Quality', desc: isAr ? 'نختار فقط العمالة المؤهلة والمدربة' : 'Only qualified, screened, and trained workers'},
    {n: 3, icon: <Zap size={30} />, key: 'speed', color: 'text-sky-600 bg-sky-50', title: isAr ? 'السرعة' : 'Speed', desc: isAr ? 'نسرّع عمليات الاستقدام لتوفير وقتك' : 'Fast-tracked processes to save your time'},
    {n: 4, icon: <Heart size={30} />, key: 'support', color: 'text-rose-600 bg-rose-50', title: isAr ? 'الدعم' : 'Support', desc: isAr ? 'خدمة ما بعد التوظيف ودعم مستمر' : 'After-placement service and ongoing care'},
  ].map((v) => ({
    ...v,
    title: txt('about-values', `value${v.n}_title`, v.title),
    desc: txt('about-values', `value${v.n}_body`, v.desc),
  }));

  const credentials = [
    {icon: <FileText size={26} />, label: t('crNumber'), value: txt('about-credentials', 'cr_number', '2053034759')},
    {icon: <FileText size={26} />, label: t('licenseNumber'), value: txt('about-credentials', 'license_number', '3704231')},
    {icon: <Award size={26} />, label: t('musanedId'), value: txt('about-credentials', 'musaned_id', '3704231')},
    {icon: <MapPin size={26} />, label: t('officeAddress'), value: officeAddress},
    {icon: <Clock size={26} />, label: t('officeHours'), value: txt('about-credentials', 'office_hours', t('hoursValue'))},
  ];

  return (
    <>
      {/* Hero banner */}
      <div>
        <PageBanner
          title={heroTitle}
          subtitle={heroSubtitle}
          badgeText={isAr ? 'من نحن' : 'Who We Are'}
          iconType="about"
        />
      </div>

      {/* Stats bar */}
      <section className="bg-brand-orange">
        <div className="max-w-7xl mx-auto px-4 py-7">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-white">
            {stats.map((stat, i) => (
              <div key={i}>
                <div className="text-4xl font-black">{stat.number}</div>
                <div className="text-white/80 text-sm font-medium mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story section */}
      <section className="py-24 bg-white/45">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <div>
              <div className="inline-block bg-brand-orange/10 text-brand-orange text-sm font-bold px-4 py-1.5 rounded-full mb-5">
                {isAr ? 'قصتنا' : 'Our Story'}
              </div>
              <h2 className="text-4xl font-black text-brand-dark mb-6 leading-tight">
                {txt('about-story', 'heading', isAr ? 'رائدون في استقدام العمالة منذ أكثر من 15 عامًا' : 'Leading Recruitment Excellence for 15+ Years')}
              </h2>
              <CmsText text={txt('about-story', 'body', t('story'))} className="text-gray-500 text-lg leading-relaxed" />
            </div>
            <div className="relative min-h-[400px] rounded-2xl overflow-hidden shadow-2xl">
              <Image
                src={storyImage || DEFAULT_STORY_IMAGE}
                alt="Recruitment office"
                fill
                unoptimized={!!storyImage}
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-24 bg-brand-gray/45">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-black text-brand-dark">
              {txt('about-mission-vision', 'heading', isAr ? 'مهمتنا ورؤيتنا' : 'Mission & Vision')}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl p-10 shadow-sm border-b-4 border-brand-orange">
              <div className="w-16 h-16 bg-brand-orange/10 rounded-2xl flex items-center justify-center mb-6">
                <Target size={34} className="text-brand-orange" />
              </div>
              <h3 className="text-2xl font-black text-brand-dark mb-4">{txt('about-mission-vision', 'mission_title', t('mission'))}</h3>
              <CmsText text={txt('about-mission-vision', 'mission_body', t('missionText'))} className="text-gray-500 text-lg leading-relaxed" />
            </div>
            <div className="bg-brand-dark rounded-2xl p-10 shadow-sm">
              <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-6">
                <Eye size={34} className="text-white" />
              </div>
              <h3 className="text-2xl font-black text-white mb-4">{txt('about-mission-vision', 'vision_title', t('vision'))}</h3>
              <CmsText text={txt('about-mission-vision', 'vision_body', t('visionText'))} className="text-white/70 text-lg leading-relaxed" />
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 bg-white/45">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-14">
            <div className="inline-block bg-brand-orange/10 text-brand-orange text-sm font-bold px-4 py-1.5 rounded-full mb-4">
              {isAr ? 'قيمنا' : 'Our Values'}
            </div>
            <h2 className="text-4xl font-black text-brand-dark">
              {txt('about-values', 'heading', isAr ? 'ما الذي يميزنا' : 'What Sets Us Apart')}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((val) => (
              <div key={val.key} className="text-center p-8 rounded-2xl bg-brand-gray hover:shadow-md transition-shadow">
                <div className={`w-16 h-16 ${val.color} rounded-2xl flex items-center justify-center mx-auto mb-5`}>
                  {val.icon}
                </div>
                <h3 className="text-xl font-black text-brand-dark mb-3">{val.title}</h3>
                <CmsText text={val.desc} className="text-gray-500 leading-relaxed" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Credentials */}
      <section className="py-28 bg-brand-dark relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{background: 'radial-gradient(ellipse at 75% 25%, rgba(232,135,10,0.07) 0%, transparent 60%)'}}
        />
        <div className="relative max-w-7xl mx-auto px-4">
          <div className="text-center mb-14">
            <div className="w-12 h-1 bg-brand-orange mx-auto mb-4 rounded-full" />
            <div className="inline-block bg-white/10 text-white text-sm font-bold px-4 py-1.5 rounded-full mb-4">
              {isAr ? 'ترخيص رسمي' : 'Officially Licensed'}
            </div>
            <h2 className="text-4xl font-black text-white">{txt('about-credentials', 'heading', t('credentials'))}</h2>
            <p className="text-white/50 mt-3 text-base max-w-md mx-auto">
              {isAr
                ? 'مرخصون رسمياً للعمل في جميع أنحاء المملكة العربية السعودية'
                : 'Fully licensed to operate across Saudi Arabia'}
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            {/* License Credentials — 3 cards, 2-col grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
              {credentials.slice(0, 3).map((cred, i) => (
                <div
                  key={i}
                  className={`flex items-start gap-5 bg-white/5 hover:bg-white/10 rounded-2xl p-6 transition-all duration-200 hover:scale-[1.02] hover:shadow-lg hover:shadow-brand-orange/10 border-t border-b border-white/10 ${isAr ? 'border-l border-l-white/10 border-r-4 border-r-brand-orange' : 'border-r border-r-white/10 border-l-4 border-l-brand-orange'} ${i === 2 ? 'md:col-span-2' : ''}`}
                >
                  <div className="w-16 h-16 bg-brand-orange/15 ring-1 ring-brand-orange/30 rounded-xl flex items-center justify-center text-brand-orange flex-shrink-0">
                    {cred.icon}
                  </div>
                  <div>
                    <div className="text-brand-orange/70 text-xs uppercase tracking-wider font-medium mb-1.5">
                      {cred.label}
                    </div>
                    <div className="font-bold text-white text-xl whitespace-pre-line">{cred.value}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Divider */}
            <div className="flex items-center gap-4 mb-5">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-white/30 text-xs uppercase tracking-widest">
                {isAr ? 'معلومات التواصل' : 'Contact Details'}
              </span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* Contact Details — 2 cards, 2-col grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {credentials.slice(3).map((cred, i) => (
                <div
                  key={i}
                  className={`flex items-start gap-5 bg-white/5 hover:bg-white/10 rounded-2xl p-6 transition-all duration-200 hover:scale-[1.02] hover:shadow-lg hover:shadow-brand-orange/10 border-t border-b border-white/10 ${isAr ? 'border-l border-l-white/10 border-r-4 border-r-brand-orange' : 'border-r border-r-white/10 border-l-4 border-l-brand-orange'}`}
                >
                  <div className="w-16 h-16 bg-brand-orange/15 ring-1 ring-brand-orange/30 rounded-xl flex items-center justify-center text-brand-orange flex-shrink-0">
                    {cred.icon}
                  </div>
                  <div>
                    <div className="text-brand-orange/70 text-xs uppercase tracking-wider font-medium mb-1.5">
                      {cred.label}
                    </div>
                    <div className="font-bold text-white text-xl whitespace-pre-line">{cred.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default async function AboutPage({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);
  const [{site}, cms] = await Promise.all([getSite(), getPageCms('about', locale)]);
  const officeAddress = (locale === 'ar' ? site.address.ar : site.address.en) || '';
  return <AboutContent officeAddress={officeAddress} cms={cms} />;
}
