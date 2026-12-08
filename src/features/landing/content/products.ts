import balanceBoosterPackImage from '@/assets/marketing/products/balance-booster-pack.webp';
import balanceImage from '@/assets/marketing/products/balance.webp';
import boneComplexImage from '@/assets/marketing/products/bone-complex.webp';
import cleanseImage from '@/assets/marketing/products/cleanse.webp';
import everydayProteinImage from '@/assets/marketing/products/everyday-protein.webp';
import feelGreatBalancePlusImage from '@/assets/marketing/products/feel-great-balance-plus.webp';
import feelGreatImage from '@/assets/marketing/products/feel-great.webp';
import jointMobilityImage from '@/assets/marketing/products/joint-mobility.webp';
import lifiberImage from '@/assets/marketing/products/lifiber.webp';
import omegaLifeImage from '@/assets/marketing/products/omegalife-3-resolv.webp';
import probionicPlusImage from '@/assets/marketing/products/probionic-plus.webp';
import signalImage from '@/assets/marketing/products/signal.webp';
import strongholdImage from '@/assets/marketing/products/stronghold.webp';
import unimateImage from '@/assets/marketing/products/unimate.webp';

import type { Product, ProductCategory } from '../types';

/** Frame 06: Unicity supplements. */
export const PRODUCTS_HERO = {
  title: 'The supplements Dr. Dieter uses with patients',
  intro:
    'Chosen to support steadier blood sugar, fullness and energy alongside your plan. You order directly from Unicity, through Dr. Dieter’s link.',
  collageAlt: 'Unicity Feel Great, StrongHold and Cleanse packs',
  searchLabel: 'Search for product',
  searchPlaceholder: 'Search for product',
  categoriesLabel: 'Category',
  all: 'All',
  // US prices leave out sales tax, which Unicity adds at checkout with shipping (user).
  priceNote: 'Unicity price · plus tax and shipping',
  buy: 'Get on Unicity',
  shopAll: 'Shop all on Unicity',
  price: 'Price',
  noMatch: 'No products match',
  clear: 'Clear search',
} as const;

export const PRODUCT_CURRENCY = 'USD';
export const PRODUCTS_PER_PAGE = 16;

export const PRODUCT_BADGES = { top: 'Top Pick', doctor: 'Dr. Dieter’s pick' } as const;

export const PRODUCT_CATEGORIES = [
  { id: 'weight', label: 'Weight & blood sugar' },
  { id: 'protein', label: 'Protein & strength' },
  { id: 'gut', label: 'Gut health' },
  { id: 'joints', label: 'Joints & bones' },
  { id: 'heart', label: 'Heart & omega-3' },
] as const satisfies readonly ProductCategory[];

// Members shop on Unicity's US store through Dr. Dieter's referral (user). Each card opens its own
// product page; "Shop all" opens the store.
export const UNICITY_REFERRAL_CODE = '260122501';
const UNICITY_STORE = 'https://shop.unicity.com/usa/en';
export const UNICITY_SHOP_URL = `${UNICITY_STORE}/products?referralCode=${UNICITY_REFERRAL_CODE}`;

/** A product page on Unicity's US store, through the referral. `sku` picks a pack variant. */
export function unicityProductUrl(slug: string, sku?: string) {
  const params = new URLSearchParams(sku ? { sku } : {});
  params.set('referralCode', UNICITY_REFERRAL_CODE);
  return `${UNICITY_STORE}/product/${slug}?${params.toString()}`;
}

// Names, one-time US prices, pack sizes and photos as on shop.unicity.com/usa (checked
// 2026-12-08). The one-time price buys one box; the product pages headline the 3-month bundle.
// Lean Complete Protein and Super Green+ aren't sold in the US store, so they're gone (user).
const PRODUCT_LIST = [
  {
    id: 'feel-great-balance-plus',
    name: 'Feel Great Balance+',
    category: 'weight',
    size: '30-day supply · 2 Balance, 1 Unimate',
    priceCents: 23_500,
    badge: 'top',
    image: { src: feelGreatBalancePlusImage, alt: 'Two Unicity Balance boxes and a Unimate box' },
    href: unicityProductUrl('feel-great-balance', '37677'),
  },
  {
    id: 'balance',
    name: 'Balance',
    category: 'weight',
    size: '30 stick packs',
    priceCents: 8_400,
    badge: 'top',
    image: { src: balanceImage, alt: 'A Unicity Balance box and stick pack' },
    href: unicityProductUrl('balance', '37320'),
  },
  {
    id: 'feel-great',
    name: 'Feel Great',
    category: 'weight',
    size: '30-day supply · 1 Balance, 2 Unimate',
    priceCents: 23_500,
    image: { src: feelGreatImage, alt: 'A Unicity Balance box and two Unimate boxes' },
    href: unicityProductUrl('feel-great', '37662'),
  },
  {
    id: 'unimate',
    name: 'Unimate',
    category: 'weight',
    size: '30 stick packs',
    priceCents: 11_500,
    image: { src: unimateImage, alt: 'A Unicity Unimate box and stick pack' },
    href: unicityProductUrl('unimate', '35755'),
  },
  {
    id: 'balance-booster-pack',
    name: 'Balance Booster Pack',
    category: 'weight',
    size: '60 stick packs',
    priceCents: 12_000,
    image: { src: balanceBoosterPackImage, alt: 'Two Unicity Balance boxes' },
    href: unicityProductUrl('balance-booster-pack', '37659'),
  },
  {
    id: 'stronghold',
    name: 'StrongHold',
    category: 'protein',
    size: '30 stick packs',
    priceCents: 8_500,
    badge: 'doctor',
    image: { src: strongholdImage, alt: 'A Unicity StrongHold box and stick pack' },
    href: unicityProductUrl('stronghold'),
  },
  {
    id: 'everyday-protein',
    name: 'Everyday Protein',
    category: 'protein',
    size: '15 servings',
    priceCents: 6_500,
    badge: 'doctor',
    image: { src: everydayProteinImage, alt: 'A pouch of Unicity Everyday Protein, vanilla' },
    href: unicityProductUrl('everyday-protein'),
  },
  {
    id: 'signal',
    name: 'Signal',
    category: 'weight',
    size: '30 stick packs',
    priceCents: 5_700,
    badge: 'doctor',
    image: { src: signalImage, alt: 'A Unicity Signal box and stick pack' },
    href: unicityProductUrl('signal'),
  },
  {
    id: 'bone-complex',
    name: 'Bone Complex',
    category: 'joints',
    size: '30 sachets',
    priceCents: 4_000,
    image: { src: boneComplexImage, alt: 'A Unicity Bone Complex box and sachet' },
    href: unicityProductUrl('bone-complex'),
  },
  {
    id: 'cleanse',
    name: 'Cleanse',
    category: 'gut',
    size: '1 pack · LiFiber, Paraway Plus, AloeVera',
    priceCents: 15_500,
    badge: 'doctor',
    image: {
      src: cleanseImage,
      alt: 'Unicity LiFiber, Paraway Plus and AloeVera bottles: the Cleanse pack',
    },
    href: unicityProductUrl('cleanse'),
  },
  {
    id: 'joint-mobility',
    name: 'Joint Mobility',
    category: 'joints',
    size: '60 capsules',
    priceCents: 5_500,
    image: { src: jointMobilityImage, alt: 'A bottle of Unicity Joint Mobility' },
    href: unicityProductUrl('joint-mobility'),
  },
  {
    id: 'lifiber',
    name: 'LiFiber',
    category: 'gut',
    size: '45 scoops',
    priceCents: 6_500,
    badge: 'doctor',
    image: { src: lifiberImage, alt: 'A tub of Unicity LiFiber' },
    href: unicityProductUrl('lifiber'),
  },
  {
    id: 'omegalife-3-resolv',
    name: 'OmegaLife-3 Resolv',
    category: 'heart',
    size: '120 capsules',
    priceCents: 6_600,
    image: { src: omegaLifeImage, alt: 'A bottle of Unicity OmegaLife-3 Resolv' },
    href: unicityProductUrl('omegalife-3-resolv'),
  },
  {
    id: 'probionic-plus',
    name: 'ProBionic Plus',
    category: 'gut',
    size: '30 stick packs',
    priceCents: 6_000,
    image: { src: probionicPlusImage, alt: 'A Unicity ProBionic Plus box and stick pack' },
    href: unicityProductUrl('probionic-plus'),
  },
] as const satisfies readonly Product[];

export const PRODUCTS: readonly Product[] = PRODUCT_LIST;
