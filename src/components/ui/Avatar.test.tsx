import { render } from '@testing-library/react';

import { Avatar } from './Avatar';

describe('Avatar', () => {
  it.each([
    ['Jane Test', 'J'],
    ['  amaka obi', 'A'],
    ['', '?'],
  ])('shows the initial of %p as %p, hidden from screen readers', (fullName, initial) => {
    const { container } = render(<Avatar fullName={fullName} />);

    expect(container.firstChild).toHaveTextContent(initial);
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows the photo instead of the initial when there is one', () => {
    const { container } = render(
      <Avatar fullName="Jane Test" src="https://res.cloudinary.com/demo/avatar.webp" />,
    );

    const photo = container.querySelector('img');
    expect(photo).toHaveAttribute('alt', '');
    expect(container.firstChild).not.toHaveTextContent('J');
  });

  it('shows a local preview photo as it is', () => {
    const { container } = render(<Avatar fullName="Jane Test" src="blob:http://localhost/1" />);

    expect(container.querySelector('img')).toHaveAttribute('src', 'blob:http://localhost/1');
  });
});
