// Server-only (route handlers / server components).
import { fetchPageContent, erpEnabled, logErpFallback } from './erpApi';

/** Flat, non-empty text fields for one section in one locale. */
export type CmsSection = Record<string, string>;

export type PageCms = {
  meta: { title: string | null; description: string | null };
  /** section_key => fields (only non-empty string values for the active locale). */
  sections: Record<string, CmsSection>;
};

const EMPTY_PAGE_CMS: PageCms = { meta: { title: null, description: null }, sections: {} };

/**
 * Titles the ERP seeds into hero/heading fields for every nav page. They are placeholders,
 * not real copy, so they are ignored and the static (translated) default is used instead.
 */
const SEEDED_PLACEHOLDERS = new Set([
  'Home', 'الرئيسية',
  'About', 'من نحن',
  'Services', 'خدماتنا',
  'Browse CVs', 'تصفح السير الذاتية',
  'Why Us', 'لماذا نحن',
  'Contact', 'اتصل بنا',
]);

/**
 * Generic CMS reader for static-looking pages (About, Why Us, ...).
 * Returns only the text the client actually filled in for this locale, so callers can
 * merge `cms.sections[key]?.[field] || <static default>` — no cross-language fallback.
 */
export async function getPageCms(page: string, locale: string = 'en'): Promise<PageCms> {
  if (!erpEnabled()) return EMPTY_PAGE_CMS;

  const lang: 'en' | 'ar' = locale === 'ar' ? 'ar' : 'en';

  try {
    const res = await fetchPageContent(page);
    const data = res?.data;
    if (!data) return EMPTY_PAGE_CMS;

    const sections: Record<string, CmsSection> = {};
    for (const s of data.sections ?? []) {
      const raw = s.content as Record<string, unknown> | null | undefined;
      const langContent = raw && typeof raw === 'object' ? (raw[lang] as Record<string, unknown> | undefined) : undefined;
      if (!langContent || typeof langContent !== 'object') continue;

      const fields: CmsSection = {};
      for (const [key, value] of Object.entries(langContent)) {
        if (typeof value !== 'string') continue;
        const clean = value.trim();
        if (clean === '' || SEEDED_PLACEHOLDERS.has(clean)) continue;
        fields[key] = clean;
      }
      sections[s.section_key] = fields;
    }

    const metaTitle = data.meta?.title?.[lang]?.trim() || null;
    const metaDescription = data.meta?.description?.[lang]?.trim() || null;

    return { meta: { title: metaTitle, description: metaDescription }, sections };
  } catch (err) {
    logErpFallback(`getPageCms:${page}`, err);
    return EMPTY_PAGE_CMS;
  }
}

export type HeroContent = {
  title?: string;
  titleHighlight?: string;
  subtitle?: string;
};

/**
 * Fetch home hero section content for the active locale from ERP.
 * Falls back to null if disabled, erroring, or unconfigured,
 * so the Hero component can use localized static strings.
 */
export async function getHomeHeroContent(locale: string = 'en'): Promise<{
  hero: HeroContent | null;
  source: 'erp' | 'static';
}> {
  if (!erpEnabled()) {
    return { hero: null, source: 'static' };
  }

  try {
    const res = await fetchPageContent('home');
    const page = res?.data;
    if (!page || !Array.isArray(page.sections)) {
      return { hero: null, source: 'static' };
    }

    const heroSection = page.sections.find(
      (s) => s.section_key === 'hero' && s.is_visible !== false,
    );

    if (!heroSection || !heroSection.content || typeof heroSection.content !== 'object') {
      return { hero: null, source: 'static' };
    }

    const rawContent = heroSection.content as Record<string, any>;
    const langContent =
      (rawContent[locale] && typeof rawContent[locale] === 'object' ? rawContent[locale] : null) ||
      (rawContent['en'] && typeof rawContent['en'] === 'object' ? rawContent['en'] : null) ||
      rawContent;

    const heading = typeof langContent.heading === 'string' ? langContent.heading.trim() : '';
    const subheading = typeof langContent.subheading === 'string' ? langContent.subheading.trim() : '';
    const body = typeof langContent.body === 'string' ? langContent.body.trim() : '';

    // Ignore placeholder page titles like 'Home' or 'الرئيسية' when no body/subheading exists
    const isPlaceholderHeading =
      heading.toLowerCase() === 'home' || heading === 'الرئيسية';

    if ((!heading || isPlaceholderHeading) && !subheading && !body) {
      return { hero: null, source: 'static' };
    }

    return {
      hero: {
        title: heading && !isPlaceholderHeading ? heading : undefined,
        titleHighlight: subheading || undefined,
        subtitle: body || undefined,
      },
      source: 'erp',
    };
  } catch (err) {
    logErpFallback('getHomeHeroContent', err);
    return { hero: null, source: 'static' };
  }
}
