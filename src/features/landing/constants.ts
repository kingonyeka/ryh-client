import { BOOK_CONSULTATION_HREF } from '@/features/checkout';

/** Public pages in the (marketing) route group. */
export const MARKETING_ROUTES = {
  home: '/',
  coaching: '/coaching',
  courses: '/courses',
  products: '/products',
  about: '/about',
  contact: '/contact',
  blog: '/blog',
  privacy: '/privacy',
  terms: '/terms',
  medicalDisclaimer: '/medical-disclaimer',
} as const;

export type MarketingLink = { label: string; href: string };

/** `hasMenu`: opens the Services menu (WEB·S1) instead; `href` is the page it's current on. */
export type NavLink = MarketingLink & { hasMenu?: boolean };

/** Header navigation (A1 and every marketing frame), in design order. */
export const NAV_LINKS: readonly NavLink[] = [
  { label: 'Home', href: MARKETING_ROUTES.home },
  { label: 'About', href: MARKETING_ROUTES.about },
  { label: 'Services', href: MARKETING_ROUTES.coaching, hasMenu: true },
  { label: 'Courses', href: MARKETING_ROUTES.courses },
  { label: 'Products', href: MARKETING_ROUTES.products },
  { label: 'Contact', href: MARKETING_ROUTES.contact },
  { label: 'Blog', href: MARKETING_ROUTES.blog },
];

/** The legal pages' tabs (frames 07–09). */
export const LEGAL_TABS: readonly MarketingLink[] = [
  { label: 'Privacy', href: MARKETING_ROUTES.privacy },
  { label: 'Terms', href: MARKETING_ROUTES.terms },
  { label: 'Medical disclaimer', href: MARKETING_ROUTES.medicalDisclaimer },
];

/** The header's main action (A1). */
export const BOOK_CONSULTATION_LABEL = 'Book a Consultation';

export const FOOTER_BLURB =
  'Physician-led metabolic health: a free assessment, self-paced courses and a 12-week coaching.';

export type FooterColumn = { heading: string; links: readonly MarketingLink[] };

const CONSULTATIONS_LINK = `${MARKETING_ROUTES.home}#consultations`;

export const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    heading: 'Services',
    links: [
      { label: '30-min Fit Consultation', href: CONSULTATIONS_LINK },
      { label: '75-min Strategy Session', href: CONSULTATIONS_LINK },
      { label: '12-Week Metabolic Reset', href: MARKETING_ROUTES.coaching },
    ],
  },
  {
    heading: 'Courses',
    links: [
      { label: 'Complete Metabolic Course', href: MARKETING_ROUTES.courses },
      { label: 'Stubborn Weight Masterclass', href: MARKETING_ROUTES.courses },
      { label: 'All courses', href: MARKETING_ROUTES.courses },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About', href: MARKETING_ROUTES.about },
      { label: 'Our physician', href: `${MARKETING_ROUTES.about}#physician` },
      { label: 'Blog', href: MARKETING_ROUTES.blog },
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

export type SocialProfile = 'tiktok' | 'youtube' | 'instagram' | 'facebook';

// TODO(content): the profile URLs. Until they arrive the icons are shown but not links (user).
export const SOCIAL_PROFILES: readonly { id: SocialProfile; label: string }[] = [
  { id: 'tiktok', label: 'TikTok' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'facebook', label: 'Facebook' },
];

/** Where the calls to action go (flow decision: the assessment and booking are built). */
export const CTA_ROUTES = {
  assessment: '/assessment',
  /** "Book a Consultation": the consultations alone, not the program or courses. */
  book: BOOK_CONSULTATION_HREF,
  /** The 12-week program; signed-out people sign up first and come back. */
  program: '/enroll/cohort',
} as const;

/** A consultation's "Book" goes straight to its times. */
/** The members' community, on its own site (user, 2026-12-22). */
export const COMMUNITY_URL = 'https://community.reclaimyourhealth.us/';

export const bookConsultationHref = (type: 'fit' | 'strategy') => `/book/time?type=${type}`;
