import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { PRODUCTS } from '../../content/products';
import type { Product } from '../../types';
import { ProductCatalogue } from './ProductCatalogue';

function productNames() {
  return screen.queryAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
}

function chip(name: string) {
  return within(screen.getByRole('group', { name: 'Category' })).getByRole('button', { name });
}

describe('ProductCatalogue', () => {
  it('shows all fourteen products with each category’s count, and no pager', () => {
    render(<ProductCatalogue />);

    expect(productNames()).toHaveLength(14);
    expect(chip('All 14')).toHaveAttribute('aria-pressed', 'true');
    [
      'Weight & blood sugar 6',
      'Protein & strength 2',
      'Gut health 3',
      'Joints & bones 2',
      'Heart & omega-3 1',
    ].forEach((name) => expect(chip(name)).toHaveAttribute('aria-pressed', 'false'));
    expect(screen.queryByRole('navigation', { name: 'Product pages' })).not.toBeInTheDocument();
  });

  it('describes each product with its Unicity price and its own page on the store', () => {
    render(<ProductCatalogue />);

    const card = within(
      screen.getByRole('heading', { name: 'Feel Great Balance+' }).closest('article')!,
    );
    expect(card.getByText('Top Pick')).toBeVisible();
    expect(card.getByText('Weight & blood sugar')).toBeVisible();
    expect(card.getByText('30-day supply · 2 Balance, 1 Unimate')).toBeVisible();
    expect(card.getByText('$235.00')).toBeVisible();
    expect(card.queryByRole('deletion')).toBeNull();
    expect(card.getByText('Unicity price · plus tax and shipping')).toBeVisible();
    const shop = card.getByRole('link', {
      name: 'Get Feel Great Balance+ on Unicity (opens in a new tab)',
    });
    expect(shop).toHaveAttribute(
      'href',
      'https://shop.unicity.com/usa/en/product/feel-great-balance?sku=37677&referralCode=260122501',
    );
    expect(shop).toHaveAttribute('target', '_blank');
  });

  it('narrows to a category, then a search within it', async () => {
    const user = userEvent.setup();
    render(<ProductCatalogue />);

    await user.click(chip('Protein & strength 2'));
    expect(chip('Protein & strength 2')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('All 14')).toHaveAttribute('aria-pressed', 'false');
    expect(productNames()).toEqual(['StrongHold', 'Everyday Protein']);

    await user.type(screen.getByRole('searchbox', { name: 'Search for product' }), 'every');
    expect(productNames()).toEqual(['Everyday Protein']);
  });

  it('says when nothing matches and clears the search and category', async () => {
    const user = userEvent.setup();
    render(<ProductCatalogue />);

    await user.click(chip('Heart & omega-3 1'));
    await user.type(screen.getByRole('searchbox', { name: 'Search for product' }), 'fiber');

    expect(screen.getByRole('status')).toHaveTextContent('No products match “fiber”.');
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getByRole('searchbox', { name: 'Search for product' })).toHaveValue('');
    expect(chip('All 14')).toHaveAttribute('aria-pressed', 'true');
    expect(productNames()).toHaveLength(14);
  });

  it('says so when a category has nothing in it', async () => {
    const user = userEvent.setup();
    render(<ProductCatalogue products={PRODUCTS.filter((item) => item.category === 'weight')} />);

    await user.click(chip('Gut health 0'));
    expect(screen.getByRole('status')).toHaveTextContent(/^No products match\.$/);
  });

  it('pages through more than sixteen products', async () => {
    const user = userEvent.setup();
    const [first] = PRODUCTS;
    if (!first) throw new Error('No products');
    const products: Product[] = Array.from({ length: 20 }, (_, index) => ({
      ...first,
      id: `product-${index + 1}`,
      name: `Product ${index + 1}`,
    }));
    render(<ProductCatalogue products={products} />);

    expect(productNames()).toHaveLength(16);
    await user.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(productNames()).toEqual(['Product 17', 'Product 18', 'Product 19', 'Product 20']);

    // A new filter starts again from the first page.
    await user.click(chip('Weight & blood sugar 20'));
    expect(productNames()).toHaveLength(16);
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
  });
});
