import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Pagination } from './Pagination';

describe('Pagination', () => {
  it('renders nothing while everything fits on one page', () => {
    const { container } = render(
      <Pagination page={1} pageCount={1} onPageChange={jest.fn()} label="Product pages" />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('marks the current page and asks for another', async () => {
    const user = userEvent.setup();
    const onPageChange = jest.fn();
    render(<Pagination page={2} pageCount={3} onPageChange={onPageChange} label="Product pages" />);

    const nav = screen.getByRole('navigation', { name: 'Product pages' });
    expect(nav).toBeVisible();
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Page 1' })).not.toHaveAttribute('aria-current');
    await user.click(screen.getByRole('button', { name: 'Page 3' }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });
});
