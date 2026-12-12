import type { StaticImageData } from 'next/image';

export type MemberReview = {
  quote: string;
  name: string;
  /** Whole stars out of 5. */
  rating: number;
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
  priceCents: number;
  instalments: number;
  instalmentCents: number;
  currency: string;
};

export type MemberStory = {
  quote: string;
  name: string;
  role: string;
  image: { src: StaticImageData; alt: string };
};

export type FaqEntry = { id: string; question: string; answer: string };

/** A run of text, or a link inside it (an email address, another page). */
export type LegalInline = string | { text: string; href: string };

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
  priceCents: number;
  /** Under the price: "or 3 × $549", "Lifetime access". */
  priceNote: string;
  /** Corner label on the photo; `accent` = orange. */
  badge: { label: string; isAccent?: boolean };
  /** Where the button goes; none = not built yet (coming soon). */
  action: { label: string; href?: string };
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
  /** Unicity's one-time US price, in cents (tax and shipping extra). */
  priceCents: number;
  /**
   * `member`: Unicity sells it only at its member price. `unavailable`: out of stock on Unicity.
   * Otherwise the usual "Unicity price" note.
   */
  priceNote?: 'member' | 'unavailable';
  badge?: 'top' | 'doctor';
  /** A cut-out on white, which the card blends into its grey. */
  image: { src: StaticImageData; alt: string };
  /** The product page on Unicity's US store, through Dr. Dieter's referral. */
  href: string;
};
