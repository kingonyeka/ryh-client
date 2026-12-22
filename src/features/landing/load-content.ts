import { getFaqCategories, getPractice, getSitePage, getTestimonials } from '@/features/platform';

import { COACHING_FAQ, LANDING_FAQ } from './content/faq';
import { MEMBER_REVIEWS } from './content/home';
import { MEDICAL_DISCLAIMER } from './content/legal/medical-disclaimer';
import { PRIVACY_POLICY } from './content/legal/privacy';
import { TERMS_OF_USE } from './content/legal/terms';
import {
  contactDetailsFrom,
  faqsFor,
  legalDocFrom,
  reviewsFrom,
  socialLinksFrom,
} from './site-content';

// What the marketing routes load on the server: the admin app's content, or our own copy.

/** The home page's FAQs and the hero's member reviews. */
export async function loadHomeContent() {
  const [categories, testimonials] = await Promise.all([getFaqCategories(), getTestimonials()]);
  return {
    faqs: faqsFor('home', categories, LANDING_FAQ),
    reviews: reviewsFrom(testimonials, MEMBER_REVIEWS),
  };
}

/** The program page's FAQs. */
export async function loadProgramFaqs() {
  return faqsFor('program', await getFaqCategories(), COACHING_FAQ);
}

/** The contact page's four cards. */
export async function loadContactDetails() {
  return contactDetailsFrom(await getPractice());
}

/** The footer's social icons. */
export async function loadSocialLinks() {
  return socialLinksFrom(await getPractice());
}

/** The three legal pages: the admin app's slug for each, and our copy. */
const LEGAL_PAGES = {
  terms: { slug: 'terms', doc: TERMS_OF_USE },
  privacy: { slug: 'privacy', doc: PRIVACY_POLICY },
  medicalDisclaimer: { slug: 'medical-disclaimer', doc: MEDICAL_DISCLAIMER },
} as const;

export type LegalPageKey = keyof typeof LEGAL_PAGES;

/** A legal page from the admin app when it's published there, or ours. */
export async function loadLegalDoc(page: LegalPageKey) {
  const { slug, doc } = LEGAL_PAGES[page];
  return legalDocFrom(await getSitePage(slug), doc);
}
