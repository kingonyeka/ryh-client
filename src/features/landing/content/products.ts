import type { Product, ProductCategory } from '../types';

/** Frame 06: Unicity supplements. */
export const PRODUCTS_HERO = {
  title: 'The supplements Dr. Dieter uses with patients',
  intro:
    'Chosen to support steadier blood sugar, fullness and energy alongside your plan. You order directly from Unicity, and buying through our link gives you the member price.',
  collageAlt: 'Unicity Balance, Unimate, StrongHold and Cleanse packs',
  searchLabel: 'Search for product',
  searchPlaceholder: 'Search for product',
  categoriesLabel: 'Category',
  all: 'All',
  memberNote: 'Member price via our link · VAT incl.',
  buy: 'Get on Unicity',
  shopAll: 'Shop all on Unicity',
  listPrice: 'List price',
  memberPrice: 'Member price',
  noMatch: 'No products match',
  clear: 'Clear search',
} as const;

// Shown in USD (user). The frame's prices are Unicity's euro prices; they are converted at one
// fixed rate until Unicity's US member and list prices arrive.
// TODO(content): Unicity US prices, then drop the conversion.
export const PRODUCT_CURRENCY = 'USD';
export const EUR_TO_USD = 1.08;

/** A euro price from the frame, in US cents at EUR_TO_USD. */
export function fromEuroCents(euroCents: number) {
  return Math.round(euroCents * EUR_TO_USD);
}
export const PRODUCTS_PER_PAGE = 16;

export const PRODUCT_BADGES = { top: 'Top Pick', doctor: 'Dr. Dieter’s pick' } as const;

export const PRODUCT_CATEGORIES = [
  { id: 'weight', label: 'Weight & blood sugar' },
  { id: 'protein', label: 'Protein & strength' },
  { id: 'gut', label: 'Gut health' },
  { id: 'joints', label: 'Joints & bones' },
  { id: 'heart', label: 'Heart & omega-3' },
] as const satisfies readonly ProductCategory[];

const IMAGES = {
  balancePack: {
    src: '/marketing/products/feel-great-balance.webp',
    alt: 'Two Unicity Balance boxes and a Unimate box',
  },
  unimatePack: {
    src: '/marketing/products/feel-great-unimate.webp',
    alt: 'A Unicity Balance box and two Unimate boxes',
  },
  jointMobility: {
    src: '/marketing/products/joint-mobility.webp',
    alt: 'A bottle of Unicity Joint Mobility',
  },
  cleanse: { src: '/marketing/products/cleanse.webp', alt: 'A Unicity Cleanse box' },
  stronghold: { src: '/marketing/products/stronghold.webp', alt: 'A Unicity StrongHold box' },
} as const;

// TODO(content): product photos for the products marked "drawn"; until then they keep the
// frame's stand-in image.
// Shop on Unicity's US store through Dr. Dieter's referral, so members get his member pricing
// (user). The search-tracking parameter in the link we were given is left off.
// TODO(content): per-product links; every product opens the store for now.
export const UNICITY_REFERRAL_CODE = '260122501';
export const UNICITY_SHOP_URL = `https://shop.unicity.com/usa/en/products?referralCode=${UNICITY_REFERRAL_CODE}`;

const PRODUCT_LIST = [
  {
    id: 'feel-great-balance',
    name: 'Feel Great (2× Balance)',
    category: 'weight',
    size: '1 pack',
    priceCents: fromEuroCents(18_031),
    listPriceCents: fromEuroCents(23_439),
    badge: 'top',
    image: IMAGES.balancePack,
  },
  {
    id: 'balance',
    name: 'Balance',
    category: 'weight',
    size: '30 stick packs',
    priceCents: fromEuroCents(5_084),
    listPriceCents: fromEuroCents(6_611),
    badge: 'top',
    image: IMAGES.balancePack,
  },
  {
    id: 'feel-great-unimate',
    name: 'Feel Great (2× Unimate)',
    category: 'weight',
    size: '1 pack',
    priceCents: fromEuroCents(18_031),
    listPriceCents: fromEuroCents(23_436),
    image: IMAGES.unimatePack,
  },
  {
    id: 'unimate',
    name: 'Unimate',
    category: 'weight',
    size: '30 sachets',
    priceCents: fromEuroCents(9_118),
    listPriceCents: fromEuroCents(11_853),
    image: IMAGES.unimatePack,
  },
  {
    id: 'balance-booster-pack',
    name: 'Balance Booster Pack',
    category: 'weight',
    size: '1 pack',
    priceCents: fromEuroCents(9_158),
    listPriceCents: fromEuroCents(11_918),
    image: IMAGES.balancePack,
  },
  {
    id: 'stronghold',
    name: 'StrongHold',
    category: 'protein',
    size: '30 stick packs',
    priceCents: fromEuroCents(5_593),
    listPriceCents: fromEuroCents(7_272),
    badge: 'doctor',
    image: IMAGES.stronghold,
  },
  {
    id: 'everyday-protein',
    name: 'Everyday Protein',
    category: 'protein',
    size: '15 scoops',
    priceCents: fromEuroCents(5_084),
    listPriceCents: fromEuroCents(6_611),
    badge: 'doctor',
    image: IMAGES.unimatePack, // drawn
  },
  {
    id: 'signal',
    name: 'Signal',
    category: 'weight',
    size: '30 sticks',
    priceCents: fromEuroCents(4_472),
    listPriceCents: fromEuroCents(5_797),
    badge: 'doctor',
    image: IMAGES.unimatePack, // drawn
  },
  {
    id: 'bone-complex',
    name: 'Bone Complex',
    category: 'joints',
    size: '30 sachets',
    priceCents: fromEuroCents(4_085),
    listPriceCents: fromEuroCents(5_297),
    image: IMAGES.jointMobility, // drawn
  },
  {
    id: 'cleanse',
    name: 'Cleanse',
    category: 'gut',
    size: '1 package',
    priceCents: fromEuroCents(11_195),
    listPriceCents: fromEuroCents(14_557),
    badge: 'doctor',
    image: IMAGES.cleanse,
  },
  {
    id: 'joint-mobility',
    name: 'Joint Mobility',
    category: 'joints',
    size: '60 capsules',
    priceCents: fromEuroCents(5_593),
    listPriceCents: fromEuroCents(7_272),
    image: IMAGES.jointMobility,
  },
  {
    id: 'lean-complete-protein',
    name: 'Lean Complete Protein',
    category: 'protein',
    size: '20 sachets',
    priceCents: fromEuroCents(5_593),
    listPriceCents: fromEuroCents(7_272),
    image: IMAGES.jointMobility, // drawn
  },
  {
    id: 'lifiber',
    name: 'LiFiber',
    category: 'gut',
    size: '45 servings',
    priceCents: fromEuroCents(4_680),
    listPriceCents: fromEuroCents(6_085),
    badge: 'doctor',
    image: IMAGES.unimatePack, // drawn
  },
  {
    id: 'omegalife-3-resolv',
    name: 'OmegaLife-3 Resolv',
    category: 'heart',
    size: '120 softgels',
    priceCents: fromEuroCents(4_085),
    listPriceCents: fromEuroCents(5_297),
    image: IMAGES.cleanse, // drawn
  },
  {
    id: 'probionic-plus',
    name: 'ProBionic Plus',
    category: 'gut',
    size: '30 stick packs',
    priceCents: fromEuroCents(3_759),
    listPriceCents: fromEuroCents(4_888),
    image: IMAGES.jointMobility, // drawn
  },
  {
    id: 'super-green-plus',
    name: 'Super Green+',
    category: 'gut',
    size: '30 scoops',
    priceCents: fromEuroCents(3_045),
    listPriceCents: fromEuroCents(3_959),
    image: IMAGES.stronghold, // drawn
  },
] as const satisfies readonly Product[];

export const PRODUCTS: readonly Product[] = PRODUCT_LIST.map((product) => ({
  ...product,
  href: UNICITY_SHOP_URL,
}));
