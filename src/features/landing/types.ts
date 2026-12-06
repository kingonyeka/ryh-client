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
  image: { src: string; alt: string };
};

export type Cohort = {
  /** First live session, as a calendar date (YYYY-MM-DD). */
  startDate: string;
  placesTaken: number;
  capacity: number;
  priceCents: number;
  instalments: number;
  instalmentCents: number;
  currency: string;
};

export type CoachingPhase = { weeks: string; title: string; description: string };

export type MemberStory = {
  quote: string;
  name: string;
  role: string;
  image: { src: string; alt: string };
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
  /** The step the story leads to: orange dot, date and tags. */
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
  image: { src: string; alt: string };
};

export type ComparisonValue = { kind: 'check'; note?: string } | { kind: 'none' } | string;

export type ProductCategoryId = 'weight' | 'protein' | 'gut' | 'joints' | 'heart';

export type ProductCategory = { id: ProductCategoryId; label: string };

export type Product = {
  id: string;
  name: string;
  category: ProductCategoryId;
  /** What one order contains, e.g. "30 stick packs". */
  size: string;
  /** Member price through our link, in euro cents. */
  priceCents: number;
  /** Unicity's list price, struck through, in euro cents. */
  listPriceCents: number;
  badge?: 'top' | 'doctor';
  image: { src: string; alt: string };
  /** The Unicity product page. TODO(content): referral URLs; the button is "coming soon" until then. */
  href?: string;
};
