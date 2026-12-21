import { fillPrices } from '../list-prices';

/** Copy with prices in it, e.g. "The {fit} is credited", in US dollars. */
export function PriceText({ text }: { text: string }) {
  return fillPrices(text);
}
