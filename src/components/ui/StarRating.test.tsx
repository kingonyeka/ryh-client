import { render, screen } from '@testing-library/react';

import { StarRating } from './StarRating';

describe('StarRating', () => {
  it('is announced as a rating out of five', () => {
    render(<StarRating rating={5} />);

    expect(screen.getByRole('img', { name: '5 out of 5 stars' })).toBeVisible();
  });

  it('fills only as many stars as the rating', () => {
    render(<StarRating rating={3} />);

    const stars = screen.getByRole('img', { name: '3 out of 5 stars' }).querySelectorAll('svg');
    expect(stars).toHaveLength(5);
    expect([...stars].map((star) => star.getAttribute('fill'))).toEqual([
      'currentColor',
      'currentColor',
      'currentColor',
      'none',
      'none',
    ]);
  });

  it('can draw every star as an outline', () => {
    render(<StarRating rating={5} isOutlined starClassName="size-5" />);

    const stars = screen.getByRole('img', { name: '5 out of 5 stars' }).querySelectorAll('svg');
    expect([...stars].every((star) => star.getAttribute('fill') === 'none')).toBe(true);
    expect(stars[0]).toHaveClass('size-5');
  });
});
