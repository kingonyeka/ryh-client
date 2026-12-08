import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { PRODUCTS } from '../../content/products';
import { ProductCard } from './ProductCard';

function firstProduct() {
  const [product] = PRODUCTS;
  if (!product) throw new Error('No products');
  return product;
}
const product = firstProduct();

describe('ProductCard', () => {
  it('links to its Unicity page in a new tab', () => {
    render(<ProductCard product={{ ...product, href: 'https://example.com/feel-great' }} />);

    const link = screen.getByRole('link', {
      name: 'Get Feel Great Balance+ on Unicity (opens in a new tab)',
    });
    expect(link).toHaveAttribute('href', 'https://example.com/feel-great');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('shows a skeleton until the photo has loaded', async () => {
    render(<ProductCard product={product} />);

    const photo = screen.getByRole('img', { name: product.image.alt });
    expect(photo).toHaveAttribute('data-loading');
    fireEvent.load(photo);
    // next/image reports the load once the picture has decoded.
    await waitFor(() => expect(photo).not.toHaveAttribute('data-loading'));
  });

  it('shows no badge when the product has none', () => {
    render(<ProductCard product={{ ...product, badge: undefined }} />);

    expect(screen.queryByText('Top Pick')).not.toBeInTheDocument();
  });
});
