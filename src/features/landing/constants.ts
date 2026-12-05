/** Public pages in the (marketing) route group. */
export const MARKETING_ROUTES = {
  home: '/',
  coaching: '/coaching',
  courses: '/courses',
  products: '/products',
  about: '/about',
  contact: '/contact',
  privacy: '/privacy',
  terms: '/terms',
  medicalDisclaimer: '/medical-disclaimer',
} as const;

export type MarketingLink = { label: string; href: string };

/** Header navigation (A1 and every marketing frame), in design order. */
export const NAV_LINKS: readonly MarketingLink[] = [
  { label: 'Coaching', href: MARKETING_ROUTES.coaching },
  { label: 'Courses', href: MARKETING_ROUTES.courses },
  { label: 'Products', href: MARKETING_ROUTES.products },
  { label: 'About', href: MARKETING_ROUTES.about },
  { label: 'Contact', href: MARKETING_ROUTES.contact },
];

/** The legal pages' tabs (frames 07–09). */
export const LEGAL_TABS: readonly MarketingLink[] = [
  { label: 'Privacy', href: MARKETING_ROUTES.privacy },
  { label: 'Terms', href: MARKETING_ROUTES.terms },
  { label: 'Medical disclaimer', href: MARKETING_ROUTES.medicalDisclaimer },
];

export const ASSESSMENT_CTA_LABEL = 'Take the free assessment';

export const FOOTER_BLURB =
  'Physician-led metabolic health: a free assessment, self-paced courses and a 12-week coaching.';

export type FooterColumn = { heading: string; links: readonly MarketingLink[] };

// TODO(content): social profile links (TikTok, YouTube, Spotify, Instagram, Facebook, X) go next
// to these columns once the URLs are supplied; the footer leaves their space empty until then.
export const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    heading: 'Program',
    links: [
      { label: 'Coaching', href: MARKETING_ROUTES.coaching },
      { label: 'Courses', href: MARKETING_ROUTES.courses },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About', href: MARKETING_ROUTES.about },
      { label: 'Our physician', href: `${MARKETING_ROUTES.about}#physician` },
      { label: 'Contact', href: MARKETING_ROUTES.contact },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Privacy', href: MARKETING_ROUTES.privacy },
      { label: 'Terms', href: MARKETING_ROUTES.terms },
      { label: 'Medical disclaimer', href: MARKETING_ROUTES.medicalDisclaimer },
    ],
  },
];
