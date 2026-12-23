'use client';

import { useTranslations, useLocale } from 'next-intl';
import { Phone, Mail, MapPin, Clock, Send } from 'lucide-react';
import { useState } from 'react';
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import PageBanner from '@/components/shared/PageBanner';
import { useSite } from '@/components/site/SiteProvider';

const WhatsAppIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

/** ERP-managed overrides resolved on the server; undefined = use the translated default. */
export type ContactContent = {
  bannerTitle?: string;
  bannerSubtitle?: string;
  formHeading?: string;
  formBody?: string;
  sidebarHeading?: string;
};

export default function ContactPageClient({content = {}}: {content?: ContactContent}) {
  const t = useTranslations('contactPage');
  const locale = useLocale();
  const site = useSite();
  const isAr = locale === 'ar';
  const phoneDisplay = site.phone || '+966 920 021 201';
  const phoneHref = site.phone_tel || 'tel:+966920021201';
  const email = site.email || 'support@alsaffar.pro';
  const hours = (isAr ? site.hours.ar : site.hours.en) || t('hoursValue');
  const address = (isAr ? site.address.ar : site.address.en) || '';
  const waHref = site.whatsapp_url || 'https://wa.me/966920021201';
  const mapEmbed = site.map_embed_url || '';
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', service: '', message: '' });
  const [phoneError, setPhoneError] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  // Honeypot — hidden field; only bots fill it.
  const [website, setWebsite] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!form.phone || !isValidPhoneNumber(form.phone)) {
      setPhoneError(true);
      return;
    }
    setPhoneError(false);
    setSending(true);
    try {
      // Fire email in background — WhatsApp delivery is not blocked by email status.
      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          website,
          medium: 'contact',
          source: 'website',
          landing_path: `/${locale}/contact`,
        }),
      }).catch(() => {});

      // Always open WhatsApp regardless of email result.
      const waText = [
        'New inquiry from Alsaffar website',
        '',
        `Name: ${form.name}`,
        `Phone: ${form.phone}`,
        `Service: ${form.service || '-'}`,
        `Message: ${form.message || '-'}`,
      ].join('\n');
      const sep = waHref.includes('?') ? '&' : '?';
      window.open(`${waHref}${sep}text=${encodeURIComponent(waText)}`, '_blank');

      setSubmitted(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Hero banner */}
      <div>
        <PageBanner
          title={content.bannerTitle || t('title')}
          subtitle={content.bannerSubtitle || t('subtitle')}
          badgeText={locale === 'ar' ? 'تواصل معنا' : 'Get In Touch'}
          iconType="contact"
        />
      </div>

      {/* Quick contact strip */}
      <section className="bg-brand-orange">
        <div className="max-w-7xl mx-auto px-4 py-5">
          <div className="flex flex-wrap justify-center gap-6 text-white">
            <a href={phoneHref} className="flex items-center gap-2 font-bold hover:text-white/80 transition-colors">
              <Phone size={18} />
              <span dir="ltr">{phoneDisplay}</span>
            </a>
            <span className="text-white/30 hidden sm:block self-center">|</span>
            <a href={`mailto:${email}`} className="flex items-center gap-2 font-bold hover:text-white/80 transition-colors">
              <Mail size={18} />
              {email}
            </a>
            <span className="text-white/30 hidden sm:block self-center">|</span>
            <span className="flex items-center gap-2 font-bold whitespace-pre-line text-sm sm:text-base leading-tight">
              <Clock size={18} />
              {hours}
            </span>
          </div>
        </div>
      </section>

      {/* Main content */}
      <section className="py-24 bg-white/45">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-14">

            {/* Contact form */}
            <div className="lg:col-span-3">
              <h2 className="text-3xl font-black text-brand-dark mb-2">
                {content.formHeading || (locale === 'ar' ? 'أرسل لنا رسالة' : 'Send Us a Message')}
              </h2>
              <p className="text-gray-500 text-lg mb-8">
                {content.formBody || (locale === 'ar' ? 'سنرد عليك في أقرب وقت ممكن' : "We'll get back to you as soon as possible")}
              </p>

              {submitted ? (
                <div className="flex flex-col items-center justify-center py-24 text-center bg-brand-gray/70 rounded-2xl">
                  <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-5">
                    <Send size={36} className="text-emerald-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-brand-dark mb-2">
                    {locale === 'ar' ? 'تم الإرسال!' : 'Message Sent!'}
                  </h3>
                  <p className="text-gray-500 text-lg">{t('form.success')}</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block font-semibold text-brand-dark mb-2">
                        {t('form.name')} *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder={t('form.namePlaceholder')}
                        className="w-full border-2 border-gray-200 rounded-xl px-5 py-4 text-brand-dark placeholder:text-gray-400 focus:outline-none focus:border-brand-orange transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-brand-dark mb-2">
                        {t('form.phone')} *
                      </label>
                      <div
                        dir="ltr"
                        className={`w-full border-2 rounded-xl px-5 py-4 transition-colors focus-within:border-brand-orange ${
                          phoneError ? 'border-red-400' : 'border-gray-200'
                        }`}
                      >
                        <PhoneInput
                          international
                          withCountryCallingCode
                          defaultCountry={undefined}
                          value={form.phone}
                          onChange={(value) => {
                            setForm({ ...form, phone: value || '' });
                            if (phoneError) setPhoneError(false);
                          }}
                          placeholder={t('form.phonePlaceholder')}
                        />
                      </div>
                      {phoneError && (
                        <p className="text-red-500 text-sm mt-1.5">
                          {locale === 'ar' ? 'يرجى إدخال رقم هاتف صحيح مع رمز الدولة' : 'Please enter a valid phone number with country code'}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-brand-dark mb-2">
                      {t('form.service')}
                    </label>
                    <select
                      value={form.service}
                      onChange={(e) => setForm({ ...form, service: e.target.value })}
                      className="w-full border-2 border-gray-200 rounded-xl px-5 py-4 text-brand-dark focus:outline-none focus:border-brand-orange transition-colors bg-white"
                    >
                      <option value="">{locale === 'ar' ? 'اختر الخدمة' : 'Select a service'}</option>
                      <option value="domestic">{locale === 'ar' ? 'عمالة منزلية' : 'Domestic Workers'}</option>
                      <option value="drivers">{locale === 'ar' ? 'سائقون' : 'Drivers'}</option>
                      <option value="skilled">{locale === 'ar' ? 'عمالة ماهرة' : 'Skilled Workers'}</option>
                      <option value="corporate">{locale === 'ar' ? 'توظيف مؤسسي' : 'Corporate Staffing'}</option>
                      <option value="visa">{locale === 'ar' ? 'تأشيرات' : 'Visa Processing'}</option>
                      <option value="other">{locale === 'ar' ? 'أخرى' : 'Other'}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-brand-dark mb-2">
                      {t('form.message')}
                    </label>
                    <textarea
                      rows={6}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder={t('form.messagePlaceholder')}
                      className="w-full border-2 border-gray-200 rounded-xl px-5 py-4 text-brand-dark placeholder:text-gray-400 focus:outline-none focus:border-brand-orange transition-colors resize-none"
                    />
                  </div>

                  {/* Honeypot — hidden from real users */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="hidden"
                  />

                  {errorMsg && (
                    <p className="text-red-500 text-sm font-medium">{errorMsg}</p>
                  )}

                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full flex items-center justify-center gap-2 bg-brand-orange hover:bg-brand-orange-dark text-white font-bold py-4 rounded-xl transition-colors duration-200 text-lg disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <Send size={20} />
                    {sending
                      ? (locale === 'ar' ? 'جارٍ الإرسال...' : 'Sending...')
                      : t('form.submit')}
                  </button>
                </form>
              )}
            </div>

            {/* Contact info sidebar */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-3xl font-black text-brand-dark mb-6">
                {content.sidebarHeading || (locale === 'ar' ? 'تواصل معنا' : 'Get in Touch')}
              </h2>

              <a
                href={site.map_link_url || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 bg-brand-gray/70 hover:bg-brand-orange/5 rounded-2xl p-6 transition-colors group"
              >
                <div className="w-14 h-14 bg-brand-orange/10 group-hover:bg-brand-orange rounded-xl flex items-center justify-center text-brand-orange group-hover:text-white flex-shrink-0 transition-colors">
                  <MapPin size={26} />
                </div>
                <div>
                  <div className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1.5">{t('office')}</div>
                  <div className="font-bold text-brand-dark text-lg">{address}</div>
                </div>
              </a>

              <a
                href={phoneHref}
                className="flex items-start gap-4 bg-brand-gray/70 hover:bg-brand-orange/5 rounded-2xl p-6 transition-colors group"
              >
                <div className="w-14 h-14 bg-brand-orange/10 group-hover:bg-brand-orange rounded-xl flex items-center justify-center text-brand-orange group-hover:text-white flex-shrink-0 transition-colors">
                  <Phone size={26} />
                </div>
                <div>
                  <div className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1.5">
                    {locale === 'ar' ? 'الهاتف' : 'Phone'}
                  </div>
                  <div className="font-bold text-brand-dark text-lg" dir="ltr">{phoneDisplay}</div>
                </div>
              </a>

              <a
                href={`mailto:${email}`}
                className="flex items-start gap-4 bg-brand-gray/70 hover:bg-brand-orange/5 rounded-2xl p-6 transition-colors group"
              >
                <div className="w-14 h-14 bg-brand-orange/10 group-hover:bg-brand-orange rounded-xl flex items-center justify-center text-brand-orange group-hover:text-white flex-shrink-0 transition-colors">
                  <Mail size={26} />
                </div>
                <div>
                  <div className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1.5">
                    {locale === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                  </div>
                  <div className="font-bold text-brand-dark text-lg">{email}</div>
                </div>
              </a>

              <div className="flex items-start gap-4 bg-brand-gray/70 rounded-2xl p-6">
                <div className="w-14 h-14 bg-brand-orange/10 rounded-xl flex items-center justify-center text-brand-orange flex-shrink-0">
                  <Clock size={26} />
                </div>
                <div>
                  <div className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1.5">{t('hours')}</div>
                  <div className="font-bold text-brand-dark text-lg whitespace-pre-line leading-tight">{hours}</div>
                </div>
              </div>

              <div className="pt-2 space-y-3">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold py-4 rounded-xl transition-colors duration-200 text-lg"
                >
                  <WhatsAppIcon size={20} />
                  {t('whatsappCta')}
                </a>
                <a
                  href={phoneHref}
                  className="flex items-center justify-center gap-2 w-full border-2 border-brand-orange text-brand-orange hover:bg-brand-orange hover:text-white font-bold py-4 rounded-xl transition-colors duration-200 text-lg"
                >
                  <Phone size={20} />
                  {t('callCta')}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Embedded Google Map */}
      <section className="h-96 w-full bg-gray-100 border-t border-gray-200 relative">
        <iframe
          src={mapEmbed}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Alsaffar Location"
        />
      </section>
    </>
  );
}
