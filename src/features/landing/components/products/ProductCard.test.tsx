import { render, screen } from '@testing-library/react';

import { PRODUCTS } from '../../content/products';
import { ProductCard } from './ProductCard';

function firstProduct() {
  const [product] = PRODUCTS;
  if (!product) throw new Error('No products');
  return product;
}
const product = firstProduct();

describe('ProductCard', () => {
  it('links to the Unicity page in a new tab once there is a URL', () => {
    render(<ProductCard product={{ ...product, href: 'https://example.com/feel-great' }} />);

    const link = screen.getByRole('link', {
      name: 'Get Feel Great (2× Balance) on Unicity (opens in a new tab)',
    });
    expect(link).toHaveAttribute('href', 'https://example.com/feel-great');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('shows the button as coming soon for a product without a link', () => {
    render(<ProductCard product={{ ...product, href: undefined }} />);

    expect(
      screen.getByRole('button', { name: 'Get Feel Great (2× Balance) on Unicity (coming soon)' }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('shows no badge when the product has none', () => {
    render(<ProductCard product={{ ...product, badge: undefined }} />);

    expect(screen.queryByText('Top Pick')).not.toBeInTheDocument();
  });
});
