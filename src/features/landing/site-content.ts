import type { FaqCategory, Practice, SitePage, Testimonial } from '@/features/platform';

import { SOCIAL_PROFILES, type SocialProfile } from './constants';
import { CONTACT_DETAILS, type ContactDetail } from './content/contact';
import { markdownBlocks, parseMarkdown, plainText, safeHref } from './markdown';
import type { FaqEntry, LegalDoc, LegalSection, MemberReview } from './types';

// The admin app's content first, our own copy for anything it hasn't filled in (user, 2026-12-19).
// Each function takes what the API gave (null when it couldn't be had) and our fallback.

/** Which FAQ categories belong on the program page; every other category goes on the home page. */
const PROGRAM_CATEGORY = /program|coaching|cohort/i;

export type FaqPage = 'home' | 'program';

/** The page's FAQs from the admin app, or ours when it has none for this page. */
export function faqsFor(
  page: FaqPage,
  categories: readonly FaqCategory[] | null,
  fallback: readonly FaqEntry[],
): readonly FaqEntry[] {
  const picked = (categories ?? [])
    .filter(({ name }) => PROGRAM_CATEGORY.test(name ?? '') === (page === 'program'))
    .flatMap(({ faqs }) => faqs);
  if (picked.length === 0) return fallback;
  return picked.map(({ id, question, answer }) => {
    const blocks = markdownBlocks(answer);
    return {
      id,
      question,
      answer: blocks
        .map((block) => (block.type === 'list' ? '' : plainText(block.content)))
        .join(' '),
      blocks,
    };
  });
}

/** The hero's "What members are saying": the admin app's testimonials, or ours. */
export function reviewsFrom(
  testimonials: readonly Testimonial[] | null,
  fallback: readonly MemberReview[],
): readonly MemberReview[] {
  if (!testimonials || testimonials.length === 0) return fallback;
  return testimonials.map(({ quote, name, rating }) => ({
    quote,
    name,
    ...(rating ? { rating } : {}),
  }));
}

/** "+1 (817) 555-0100" → "+18175550100", for tel: links. */
const telOf = (phone: string) => phone.replace(/[^\d+]/g, '');

/** The contact cards with the practice's email, phone and city where the admin app has them. */
export function contactDetailsFrom(
  practice: Practice | null,
  fallback: readonly ContactDetail[] = CONTACT_DETAILS,
): readonly ContactDetail[] {
  if (!practice) return fallback;
  const { email, phone } = practice;
  const place = [practice.address?.city, practice.address?.state].filter(Boolean).join(', ');

  return fallback.map((detail) => {
    if (detail.id === 'email' && email) {
      return {
        ...detail,
        value: email,
        action: { label: 'Send an email', href: `mailto:${email}` },
      };
    }
    if (detail.id === 'phone' && phone) {
      return {
        ...detail,
        value: phone,
        action: { label: 'Call the care team', href: `tel:${telOf(phone)}` },
      };
    }
    if (detail.id === 'clinic' && place) return { ...detail, value: place };
    return detail;
  });
}

export type SocialLink = { id: SocialProfile; label: string; href?: string };

/** The footer's social icons, linked where the admin app has the profile's address. */
export function socialLinksFrom(practice: Practice | null): readonly SocialLink[] {
  return SOCIAL_PROFILES.map((profile) => {
    const url = practice?.social?.[profile.id];
    const href = url && /^https?:\/\//i.test(url) ? safeHref(url) : null;
    return href ? { ...profile, href } : profile;
  });
}

/** "Data & privacy" → "data-privacy", for the table of contents. */
function slugify(title: string) {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'section'
  );
}

/**
 * A legal page from the admin app, in our legal page layout: "## " headings become the numbered
 * sections, the first paragraph before them the intro. Ours when the page isn't published.
 */
export function legalDocFrom(page: SitePage | null, fallback: LegalDoc): LegalDoc {
  if (!page?.body.trim()) return fallback;
  const { lead, sections } = parseMarkdown(page.body);
  const [first, ...afterFirst] = lead;
  const hasIntro = first?.type === 'paragraph';
  const rest = hasIntro ? afterFirst : lead;

  const used = new Set<string>();
  const uniqueId = (title: string) => {
    const base = slugify(title);
    let id = base;
    for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
    used.add(id);
    return id;
  };

  const built: LegalSection[] = [];
  // Text before the first heading (after the intro) still needs a section of its own.
  if (rest.length > 0) {
    const title = sections.length > 0 ? 'Overview' : page.title;
    built.push({ id: uniqueId(title), title, blocks: rest });
  }
  for (const { title, blocks } of sections) built.push({ id: uniqueId(title), title, blocks });
  if (built.length === 0) return fallback;

  return {
    title: page.title,
    intro: hasIntro ? plainText(first.content) : fallback.intro,
    updated: page.updatedAt?.slice(0, 10) ?? fallback.updated,
    sections: built,
  };
}
