import aloeVeraImage from '@/assets/marketing/products/aloe-vera.webp';
import balanceBoosterPackImage from '@/assets/marketing/products/balance-booster-pack.webp';
import balanceMicroHydroFlaskImage from '@/assets/marketing/products/balance-micro-hydro-flask.webp';
import balanceStrongholdPackImage from '@/assets/marketing/products/balance-stronghold-pack.webp';
import balanceImage from '@/assets/marketing/products/balance.webp';
import blenderBottleImage from '@/assets/marketing/products/blender-bottle.webp';
import boneComplexImage from '@/assets/marketing/products/bone-complex.webp';
import chiOkaMatchaImage from '@/assets/marketing/products/chi-oka-matcha.webp';
import cleanseImage from '@/assets/marketing/products/cleanse.webp';
import decafUnimateImage from '@/assets/marketing/products/decaf-unimate.webp';
import everydayProteinImage from '@/assets/marketing/products/everyday-protein.webp';
import feelGreat10PackImage from '@/assets/marketing/products/feel-great-10-pack.webp';
import feelGreatBalance10PackImage from '@/assets/marketing/products/feel-great-balance-10-pack.webp';
import feelGreatBalancePlusImage from '@/assets/marketing/products/feel-great-balance-plus.webp';
import feelGreatDiscoveryKitImage from '@/assets/marketing/products/feel-great-discovery-kit.webp';
import feelGreatImage from '@/assets/marketing/products/feel-great.webp';
import lifiberImage from '@/assets/marketing/products/lifiber.webp';
import oasisImage from '@/assets/marketing/products/oasis.webp';
import omegaLifeImage from '@/assets/marketing/products/omegalife-3-resolv.webp';
import parawayPlusImage from '@/assets/marketing/products/paraway-plus.webp';
import probionicPlusImage from '@/assets/marketing/products/probionic-plus.webp';
import signalImage from '@/assets/marketing/products/signal.webp';
import signatureGlassDiamondBottleImage from '@/assets/marketing/products/signature-glass-diamond-bottle.webp';
import strongholdImage from '@/assets/marketing/products/stronghold.webp';
import superGreenImage from '@/assets/marketing/products/super-green.webp';
import threeXImage from '@/assets/marketing/products/3x.webp';
import uWorkoutImage from '@/assets/marketing/products/u-workout.webp';
import unicityDiamondBottleImage from '@/assets/marketing/products/unicity-diamond-bottle.webp';
import unicityHandmixerImage from '@/assets/marketing/products/unicity-handmixer.webp';
import unicityShopperBagImage from '@/assets/marketing/products/unicity-shopper-bag.webp';
import unimateBoosterPackImage from '@/assets/marketing/products/unimate-booster-pack.webp';
import unimateFierce10PackImage from '@/assets/marketing/products/unimate-fierce-10-pack.webp';
import unimateStrongholdPackImage from '@/assets/marketing/products/unimate-stronghold-pack.webp';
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
  // Some packs are sold only to Unicity members, at the member price.
  memberPriceNote: 'Unicity member price · plus tax and shipping',
  unavailableNote: 'Out of stock on Unicity right now',
  buy: 'Get on Unicity',
  shopAll: 'Shop all on Unicity',
  price: 'Price',
  noMatch: 'No products match',
  clear: 'Clear search',
} as const;

export const PRODUCT_CURRENCY = 'USD';
export const PRODUCTS_PER_PAGE = 16;

export const PRODUCT_BADGES = { top: 'Top Pick', doctor: 'Dr. Dieter’s pick' } as const;

// Unicity's own store categories and names (user), in the store's order.
export const PRODUCT_CATEGORIES = [
  { id: 'best-sellers', label: 'Bestsellers' },
  { id: 'new', label: 'New' },
  { id: 'feel-great', label: 'Feel Great' },
  { id: 'health-and-fitness', label: 'Health & Fitness' },
  { id: 'take-control', label: 'Take Control' },
  { id: 'packs', label: 'Bundle Packs' },
  { id: 'accessories', label: 'Accessories' },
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

// Every product in shop.unicity.com/usa (checked 2026-12-10): names, one-time US prices for
// customers, pack sizes, categories and photos as on the store. Dr. Dieter's picks come first,
// then the store's order. The one-time price buys one box; the product pages headline the
// 3-month bundle. Joint Mobility has left the store; Lean Complete Protein isn't sold in the US.
const PRODUCT_LIST = [
  {
    id: 'feel-great-balance-plus',
    name: 'Feel Great Balance+',
    categories: ['feel-great', 'best-sellers'],
    size: '30-day supply · 2 Balance, 1 Unimate',
    priceCents: 23_500,
    badge: 'top',
    image: { src: feelGreatBalancePlusImage, alt: 'Two Unicity Balance boxes and a Unimate box' },
    href: unicityProductUrl('feel-great-balance', '37677'),
  },
  {
    id: 'balance',
    name: 'Balance',
    categories: ['feel-great', 'best-sellers'],
    size: '30 stick packs',
    priceCents: 8_400,
    badge: 'top',
    image: { src: balanceImage, alt: 'A Unicity Balance box and stick pack' },
    href: unicityProductUrl('balance', '37320'),
  },
  {
    id: 'stronghold',
    name: 'StrongHold',
    categories: ['health-and-fitness', 'take-control', 'best-sellers'],
    size: '30 stick packs',
    priceCents: 8_500,
    badge: 'doctor',
    image: { src: strongholdImage, alt: 'A Unicity StrongHold box and stick pack' },
    href: unicityProductUrl('stronghold'),
  },
  {
    id: 'everyday-protein',
    name: 'Everyday Protein',
    categories: ['health-and-fitness', 'new'],
    size: '15 servings',
    priceCents: 6_500,
    badge: 'doctor',
    image: { src: everydayProteinImage, alt: 'A pouch of Unicity Everyday Protein, vanilla' },
    href: unicityProductUrl('everyday-protein'),
  },
  {
    id: 'signal',
    name: 'Signal',
    categories: ['health-and-fitness'],
    size: '30 stick packs',
    priceCents: 5_700,
    badge: 'doctor',
    image: { src: signalImage, alt: 'A Unicity Signal box and stick pack' },
    href: unicityProductUrl('signal'),
  },
  {
    id: 'cleanse',
    name: 'Cleanse',
    categories: ['health-and-fitness', 'best-sellers'],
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
    id: 'lifiber',
    name: 'LiFiber',
    categories: ['health-and-fitness', 'best-sellers'],
    size: '45 scoops',
    priceCents: 6_500,
    badge: 'doctor',
    image: { src: lifiberImage, alt: 'A tub of Unicity LiFiber' },
    href: unicityProductUrl('lifiber'),
  },
  {
    id: 'feel-great',
    name: 'Feel Great',
    categories: ['feel-great', 'best-sellers'],
    size: '30-day supply · 1 Balance, 2 Unimate',
    priceCents: 23_500,
    image: { src: feelGreatImage, alt: 'A Unicity Balance box and two Unimate boxes' },
    href: unicityProductUrl('feel-great', '37662'),
  },
  {
    id: 'feel-great-10-pack',
    name: 'Feel Great 10 Pack',
    categories: ['feel-great'],
    size: '900 stick packs',
    priceCents: 154_900,
    priceNote: 'member',
    image: { src: feelGreat10PackImage, alt: 'Ten boxes of Unicity Balance and Unimate' },
    href: unicityProductUrl('feel-great-10-pack'),
  },
  {
    id: 'feel-great-balance-10-pack',
    name: 'Feel Great Balance+ 10 Pack',
    categories: ['feel-great'],
    size: '900 stick packs',
    priceCents: 154_900,
    priceNote: 'member',
    image: {
      src: feelGreatBalance10PackImage,
      alt: 'Ten boxes of Unicity Balance and Unimate for Feel Great Balance+',
    },
    href: unicityProductUrl('feel-great-balance-10-pack'),
  },
  {
    id: 'unimate',
    name: 'Unimate',
    categories: ['feel-great', 'best-sellers'],
    size: '30 stick packs',
    priceCents: 11_500,
    image: { src: unimateImage, alt: 'A Unicity Unimate box and stick pack' },
    href: unicityProductUrl('unimate', '35755'),
  },
  {
    id: 'decaf-unimate',
    name: 'Decaf Unimate',
    categories: ['feel-great'],
    size: '30 stick packs',
    priceCents: 11_500,
    image: { src: decafUnimateImage, alt: 'A Unicity Decaf Unimate box and stick pack' },
    href: unicityProductUrl('decaf-unimate'),
  },
  {
    id: 'unimate-booster-pack',
    name: 'Unimate Booster Pack',
    categories: ['feel-great'],
    size: '60 stick packs',
    priceCents: 18_500,
    image: { src: unimateBoosterPackImage, alt: 'Two Unicity Unimate boxes' },
    href: unicityProductUrl('unimate-booster-pack'),
  },
  {
    id: 'balance-booster-pack',
    name: 'Balance Booster Pack',
    categories: ['feel-great'],
    size: '60 stick packs',
    priceCents: 12_000,
    image: { src: balanceBoosterPackImage, alt: 'Two Unicity Balance boxes' },
    href: unicityProductUrl('balance-booster-pack', '37659'),
  },
  {
    id: '3x',
    name: '3X',
    categories: ['packs'],
    size: '90 stick packs',
    priceCents: 21_900,
    image: { src: threeXImage, alt: 'Unicity StrongHold, Balance and Unimate boxes' },
    href: unicityProductUrl('3x'),
  },
  {
    id: 'unimate-stronghold-pack',
    name: 'Unimate + StrongHold Pack',
    categories: ['packs'],
    size: '60 stick packs',
    priceCents: 16_000,
    image: { src: unimateStrongholdPackImage, alt: 'A Unicity StrongHold box and a Unimate box' },
    href: unicityProductUrl('unimate-stronghold-pack'),
  },
  {
    id: 'balance-stronghold-pack',
    name: 'Balance + StrongHold Pack',
    categories: ['packs'],
    size: '60 stick packs',
    priceCents: 12_900,
    image: { src: balanceStrongholdPackImage, alt: 'A Unicity StrongHold box and a Balance box' },
    href: unicityProductUrl('balance-stronghold-pack'),
  },
  {
    id: 'u-workout',
    name: 'U Workout',
    categories: ['packs'],
    size: '90 stick packs',
    priceCents: 21_900,
    image: { src: uWorkoutImage, alt: 'Three Unicity boxes: the U Workout pack' },
    href: unicityProductUrl('u-workout'),
  },
  {
    id: 'aloe-vera',
    name: 'Aloe Vera',
    categories: ['health-and-fitness'],
    size: '50 capsules',
    priceCents: 3_500,
    image: { src: aloeVeraImage, alt: 'A bottle of Unicity Aloe Vera' },
    href: unicityProductUrl('aloe-vera'),
  },
  {
    id: 'paraway-plus',
    name: 'Paraway Plus',
    categories: ['health-and-fitness'],
    size: '120 capsules',
    priceCents: 7_100,
    image: { src: parawayPlusImage, alt: 'A bottle of Unicity Paraway Plus' },
    href: unicityProductUrl('paraway-plus'),
  },
  {
    id: 'probionic-plus',
    name: 'ProBionic Plus',
    categories: ['health-and-fitness', 'best-sellers'],
    size: '30 stick packs',
    priceCents: 6_000,
    image: { src: probionicPlusImage, alt: 'A Unicity ProBionic Plus box and stick pack' },
    href: unicityProductUrl('probionic-plus'),
  },
  {
    id: 'super-green',
    name: 'Super Green+',
    categories: ['health-and-fitness'],
    size: '30 scoops',
    priceCents: 3_200,
    image: { src: superGreenImage, alt: 'A tub of Unicity Super Green+' },
    href: unicityProductUrl('super-green'),
  },
  {
    id: 'chi-oka-matcha',
    name: 'Chi-Oka Matcha',
    categories: ['health-and-fitness', 'best-sellers'],
    size: '30 packets',
    priceCents: 8_500,
    image: { src: chiOkaMatchaImage, alt: 'A Unicity Chi-Oka Matcha box and packet' },
    href: unicityProductUrl('chi-oka-matcha'),
  },
  {
    id: 'oasis',
    name: 'Oasis',
    categories: ['health-and-fitness'],
    size: '30 sachets',
    priceCents: 7_000,
    image: { src: oasisImage, alt: 'A Unicity Oasis box and sachet' },
    href: unicityProductUrl('oasis'),
  },
  {
    id: 'bone-complex',
    name: 'Bone Complex',
    categories: ['health-and-fitness'],
    size: '30 sachets',
    priceCents: 4_000,
    image: { src: boneComplexImage, alt: 'A Unicity Bone Complex box and sachet' },
    href: unicityProductUrl('bone-complex'),
  },
  {
    id: 'omegalife-3-resolv',
    name: 'OmegaLife-3 Resolv',
    categories: ['health-and-fitness', 'best-sellers'],
    size: '120 capsules',
    priceCents: 6_600,
    image: { src: omegaLifeImage, alt: 'A bottle of Unicity OmegaLife-3 Resolv' },
    href: unicityProductUrl('omegalife-3-resolv'),
  },
  {
    id: 'balance-micro-hydro-flask',
    name: 'Balance Micro Hydro Flask®',
    categories: ['accessories'],
    size: '6.7 oz / 200 ml',
    priceCents: 2_700,
    priceNote: 'unavailable',
    image: { src: balanceMicroHydroFlaskImage, alt: 'A small Hydro Flask with the Balance logo' },
    href: unicityProductUrl('balance-micro-hydro-flask'),
  },
  {
    id: 'blender-bottle',
    name: 'BlenderBottle®',
    categories: ['accessories'],
    size: '1 bottle',
    priceCents: 1_600,
    image: { src: blenderBottleImage, alt: 'A Unicity BlenderBottle shaker' },
    href: unicityProductUrl('blender-bottle'),
  },
  {
    id: 'unicity-diamond-bottle',
    name: 'Unicity Diamond Bottle',
    categories: ['accessories'],
    size: '1 bottle',
    priceCents: 1_200,
    image: { src: unicityDiamondBottleImage, alt: 'A Unicity Diamond water bottle' },
    href: unicityProductUrl('unicity-diamond-bottle'),
  },
  {
    id: 'signature-glass-diamond-bottle',
    name: 'Signature Glass Diamond Bottle',
    categories: ['accessories'],
    size: '1 bottle',
    priceCents: 1_900,
    priceNote: 'unavailable',
    image: { src: signatureGlassDiamondBottleImage, alt: 'A glass Unicity Diamond bottle' },
    href: unicityProductUrl('signature-glass-diamond-bottle'),
  },
  {
    id: 'unicity-handmixer',
    name: 'Unicity Handmixer',
    categories: ['accessories'],
    size: '1 handmixer',
    priceCents: 1_500,
    image: { src: unicityHandmixerImage, alt: 'A Unicity handmixer beside a glass of Unimate' },
    href: unicityProductUrl('unicity-handmixer'),
  },
  {
    id: 'unicity-shopper-bag',
    name: 'Unicity Shopper Bag',
    categories: ['accessories'],
    size: '1 bag',
    priceCents: 40,
    priceNote: 'member',
    image: { src: unicityShopperBagImage, alt: 'A white Unicity paper shopping bag' },
    href: unicityProductUrl('unicity-shopper-bag'),
  },
  {
    id: 'unimate-fierce-10-pack',
    name: 'Unimate Fierce 10 Pack',
    categories: ['feel-great'],
    size: '300 stick packs',
    priceCents: 71_500,
    image: { src: unimateFierce10PackImage, alt: 'Ten boxes of Unicity Unimate Fierce' },
    href: unicityProductUrl('unimate-fierce-10-pack'),
  },
  {
    // Unicity lists the kit under "Shop all" only; it samples the Feel Great drinks.
    id: 'feel-great-discovery-kit',
    name: 'Feel Great Discovery Kit',
    categories: ['feel-great'],
    size: '7–10 single-serve sticks',
    priceCents: 1_500,
    image: {
      src: feelGreatDiscoveryKitImage,
      alt: 'The Feel Great Discovery Kit box beside a Unicity bottle',
    },
    href: unicityProductUrl('feel-great-discovery-kit'),
  },
] as const satisfies readonly Product[];

export const PRODUCTS: readonly Product[] = PRODUCT_LIST;
