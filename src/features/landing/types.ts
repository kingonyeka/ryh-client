import type { StaticImageData } from 'next/image';

import type { ListPrice } from '@/features/checkout';

export type MemberReview = {
  quote: string;
  name: string;
  /** Whole stars out of 5; the admin app's testimonials may have none. */
  rating?: number;
};

export type DriverId = 'blood-sugar' | 'belly-fat' | 'hunger' | 'sleep' | 'muscle' | 'life-stage';

export type Driver = {
  id: DriverId;
  title: string;
  /** Shorter name for the "Often travels with" chips. */
  shortName: string;
  description: string;
  signs: readonly [string, string, string];
  helps: readonly [string, string, string];
  relatedIds: readonly [DriverId, DriverId];
  image: { src: StaticImageData; alt: string };
};

export type Cohort = {
  /** First live session, as a calendar date (YYYY-MM-DD). */
  startDate: string;
  capacity: number;
  instalments: number;
};

export type MemberStory = {
  quote: string;
  name: string;
  role: string;
  image: { src: StaticImageData; alt: string };
};

export type FaqEntry = {
  id: string;
  question: string;
  /** Our own copy, with price placeholders ("{program}"). */
  answer: string;
  /** From the admin app (Markdown, already read); shown instead of `answer`. */
  blocks?: readonly LegalBlock[];
};

/** A run of text, a link inside it (an email address, another page), or bold or italic words. */
export type LegalInline =
  string | { text: string; href: string } | { text: string; emphasis: 'strong' | 'em' };

export type LegalBlock =
  | { type: 'paragraph'; content: readonly LegalInline[] }
  | { type: 'list'; items: readonly (readonly LegalInline[])[] }
  /** Highlighted warning ("We never sell your information…"). */
  | { type: 'callout'; content: readonly LegalInline[] };

export type LegalSection = { id: string; title: string; blocks: readonly LegalBlock[] };

export type LegalDoc = {
  title: string;
  intro: string;
  /** Calendar date (YYYY-MM-DD). */
  updated: string;
  sections: readonly LegalSection[];
};

/** A card with a title and a line or two (About values, "How we work"). */
export type InfoCard = { id: string; title: string; description: string };

export type TimelineStep = {
  id: string;
  /** "2019", "The extreme months". */
  when: string;
  title: string;
  description: string;
  tags: readonly string[];
  /** The step the story leads to: the active (orange) one once scrolled to, or without motion. */
  isHighlighted?: boolean;
};

export type CourseCard = {
  id: string;
  eyebrow: string;
  title: string;
  meta: string;
  price: ListPrice;
  /** Under the price: "or 3 × {programInstalment}" (PriceText), "Lifetime access". */
  priceNote: string;
  /** Corner label on the photo; `accent` = orange. */
  badge: { label: string; isAccent?: boolean };
  /** Its course page, for the preview; none = not in the catalogue yet (coming soon). */
  slug?: string;
  /** The button's words. */
  action: { label: string };
  image: { src: StaticImageData; alt: string };
};

export type ComparisonValue = { kind: 'check'; note?: string } | { kind: 'none' } | string;

/** Unicity's own store categories (their slugs). */
export type ProductCategoryId =
  | 'best-sellers'
  | 'new'
  | 'feel-great'
  | 'health-and-fitness'
  | 'take-control'
  | 'packs'
  | 'accessories';

export type ProductCategory = { id: ProductCategoryId; label: string };

export type Product = {
  id: string;
  name: string;
  /** As on Unicity; a product can be in several. The first is shown on the card. */
  categories: readonly ProductCategoryId[];
  /** What one order contains, e.g. "30 stick packs". */
  size: string;
  /**
   * `members-only`: Unicity sells it only to its members. `out-of-stock`: out of stock on
   * Unicity. No price is kept here: it's shown on Unicity (user).
   */
  availability?: 'members-only' | 'out-of-stock';
  badge?: 'top' | 'doctor';
  /** A cut-out on white, which the card blends into its grey. */
  image: { src: StaticImageData; alt: string };
  /** The product page on Unicity's US store, through Dr. Dieter's referral. */
  href: string;
};
