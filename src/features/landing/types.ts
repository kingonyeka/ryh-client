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
