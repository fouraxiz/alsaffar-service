import type { ErpLookupCountry } from './erpApi';
import type { Nationality } from '@/data/nationalities';

/**
 * Normalize common country names, nationality labels, ISO3, or mistaken codes
 * to lowercase ISO2 so `flagcdn.com/w80/{code}.png` always resolves.
 */
const ALIAS_TO_ISO2: Record<string, string> = {
  // Common wrong / ISO3 / nationality / country-name values
  bn: 'bd',
  bgd: 'bd',
  bangladesh: 'bd',
  bangladeshi: 'bd',
  phl: 'ph',
  philippines: 'ph',
  filipino: 'ph',
  philippine: 'ph',
  idn: 'id',
  indonesia: 'id',
  indonesian: 'id',
  lka: 'lk',
  'sri lanka': 'lk',
  'sri-lanka': 'lk',
  srilanka: 'lk',
  'sri lankan': 'lk',
  'sri-lankan': 'lk',
  srilankan: 'lk',
  eth: 'et',
  ethiopia: 'et',
  ethiopian: 'et',
  ind: 'in',
  india: 'in',
  indian: 'in',
  pak: 'pk',
  pakistan: 'pk',
  pakistani: 'pk',
  npl: 'np',
  nepal: 'np',
  nepali: 'np',
  nepalese: 'np',
  uga: 'ug',
  uganda: 'ug',
  ugandan: 'ug',
  ken: 'ke',
  kenya: 'ke',
  kenyan: 'ke',
  gha: 'gh',
  ghana: 'gh',
  ghanaian: 'gh',
  tza: 'tz',
  tanzania: 'tz',
  tanzanian: 'tz',
  bdi: 'bi',
  burundi: 'bi',
  burundian: 'bi',
  vnm: 'vn',
  vietnam: 'vn',
  vietnamese: 'vn',
  mmr: 'mm',
  myanmar: 'mm',
  burma: 'mm',
  khm: 'kh',
  cambodia: 'kh',
  cambodian: 'kh',
  mdg: 'mg',
  madagascar: 'mg',
  malagasy: 'mg',
  nga: 'ng',
  nigeria: 'ng',
  nigerian: 'ng',
  cmr: 'cm',
  cameroon: 'cm',
  cameroonian: 'cm',
  sle: 'sl',
  'sierra leone': 'sl',
  'sierra-leone': 'sl',
  sierraleone: 'sl',
  'sierra leonean': 'sl',
  rwa: 'rw',
  rwanda: 'rw',
  rwandan: 'rw',
  mwi: 'mw',
  malawi: 'mw',
  malawian: 'mw',
  eri: 'er',
  eritrea: 'er',
  eritrean: 'er',
  som: 'so',
  somalia: 'so',
  somali: 'so',
  sdn: 'sd',
  sudan: 'sd',
  sudanese: 'sd',
  egy: 'eg',
  egypt: 'eg',
  egyptian: 'eg',
  mar: 'ma',
  morocco: 'ma',
  moroccan: 'ma',
  tun: 'tn',
  tunisia: 'tn',
  tunisian: 'tn',
  yem: 'ye',
  yemen: 'ye',
  yemeni: 'ye',
  jor: 'jo',
  jordan: 'jo',
  jordanian: 'jo',
  syr: 'sy',
  syria: 'sy',
  syrian: 'sy',
  lbn: 'lb',
  lebanon: 'lb',
  lebanese: 'lb',
  ben: 'bj',
  benin: 'bj',
  beninese: 'bj',
  mli: 'ml',
  mali: 'ml',
  malian: 'ml',
  sen: 'sn',
  senegal: 'sn',
  senegalese: 'sn',
  zmb: 'zm',
  zambia: 'zm',
  zambian: 'zm',
  zwe: 'zw',
  zimbabwe: 'zw',
  zimbabwean: 'zw',
  dji: 'dj',
  djibouti: 'dj',
  uzb: 'uz',
  uzbekistan: 'uz',
  uzbek: 'uz',
  kgz: 'kg',
  kyrgyzstan: 'kg',
  tjk: 'tj',
  tajikistan: 'tj',
  uk: 'gb',
  uae: 'ae',
  ksa: 'sa',
  arabic: 'sa',
  arab: 'sa',
};

/** Language codes are not country codes (e.g. "ar" = Arabic, not a flag). */
const LANGUAGE_CODES = new Set(['ar', 'en', 'ur', 'hi', 'fr', 'es', 'sw', 'tl', 'ta', 'ne']);

/** Arabic spellings of country / nationality names. */
const ARABIC_TO_ISO2: Record<string, string> = {
  تونس: 'tn',
  تونسي: 'tn',
  تونسية: 'tn',
  تونسيه: 'tn',
  عربي: 'sa',
  عربية: 'sa',
  العربية: 'sa',
};

function resolveIso2(c: ErpLookupCountry): string {
  const candidates = [c.iso2, c.code, c.value, c.label_en, c.nationality_label, c.name, c.label_ar, c.name_ar];
  for (const raw of candidates) {
    const clean = String(raw || '').toLowerCase().trim();
    if (!clean) continue;
    if (ALIAS_TO_ISO2[clean]) return ALIAS_TO_ISO2[clean];
    if (ARABIC_TO_ISO2[clean]) return ARABIC_TO_ISO2[clean];
    if (/^tunisi/.test(clean.replace(/[\s_-]+/g, ''))) return 'tn';
    if (/^[a-z]{2}$/.test(clean) && !LANGUAGE_CODES.has(clean)) return clean;
  }
  return '';
}

/**
 * Map Manpower lookup countries onto the home nationality-flag shape.
 * Uses backend iso2 + labels only — no static whitelist inventing.
 */
export function mapLookupCountriesToNationalities(list: ErpLookupCountry[]): Nationality[] {
  const seen = new Set<string>();
  const out: Nationality[] = [];

  for (const c of list ?? []) {
    const code = resolveIso2(c);
    if (!code || seen.has(code)) continue;
    seen.add(code);

    const nameEn = c.label_en || c.nationality_label || c.name || code.toUpperCase();
    const nameAr = c.label_ar || c.name_ar || nameEn;

    out.push({
      code,
      nameEn,
      nameAr,
      // Category/price are display helpers; backend country master has no category yet.
      category: 'skilled',
      priceRange: '',
    });
  }

  return out;
}
