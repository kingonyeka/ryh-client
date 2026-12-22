import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { REVIEW_INTERVAL_MS } from '../../content/home';

import { ReviewsCard } from './ReviewsCard';

function setup() {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(
    <>
      <ReviewsCard />
      <button type="button">Elsewhere</button>
    </>,
  );
  return user;
}

function waitOneReview() {
  act(() => {
    jest.advanceTimersByTime(REVIEW_INTERVAL_MS);
  });
}

function carousel() {
  return screen.getByRole('region', { name: 'What members are saying' });
}

describe('ReviewsCard', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows the first review with its rating, name and position', () => {
    setup();

    expect(carousel()).toHaveAttribute('aria-roledescription', 'carousel');
    expect(
      screen.getByRole('heading', { level: 2, name: 'What members are saying' }),
    ).toBeVisible();
    expect(screen.getByRole('img', { name: '5 out of 5 stars' })).toBeVisible();
    expect(screen.getByText(/One call with Dr. Dieter/)).toBeVisible();
    expect(screen.getByText('Maria L.')).toBeVisible();
    // Read as "Review 1 of 3"; seen as "1/3".
    expect(
      screen.getByText(
        (_, element) => element?.tagName === 'P' && element.textContent === 'Review 1 of /3',
      ),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Show review 1 of 3' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('keeps every review in place but exposes only the current one', () => {
    setup();

    const maria = screen.getByText('Maria L.').closest('[aria-hidden], [inert], div');
    expect(maria).not.toHaveAttribute('aria-hidden');
    const james = screen.getByText('James O.').closest('[inert]');
    expect(james).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getAllByRole('img', { name: /out of 5 stars/ })).toHaveLength(1);

    // The new review comes in; the old one goes out and can't be reached.
    waitOneReview();
    expect(screen.getByText('James O.').closest('[inert]')).toBeNull();
    expect(screen.getByText('Maria L.').closest('[inert]')).toHaveAttribute('aria-hidden', 'true');
  });

  it('moves on by itself, quietly for screen readers, and wraps around', () => {
    setup();
    expect(screen.getByText(/One call with Dr. Dieter/).closest('[aria-live]')).toHaveAttribute(
      'aria-live',
      'off',
    );

    waitOneReview();
    expect(screen.getByText('James O.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Show review 2 of 3' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    waitOneReview();
    expect(screen.getByText('Aisha K.')).toBeVisible();
    waitOneReview();
    expect(screen.getByText('Maria L.')).toBeVisible();
  });

  it('shows the review whose dash is chosen', async () => {
    const user = setup();

    await user.click(screen.getByRole('button', { name: 'Show review 3 of 3' }));

    expect(screen.getByText(/Bite-size lessons/)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Show review 1 of 3' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('stops with the pause button and announces changes while paused', async () => {
    const user = setup();

    await user.click(screen.getByRole('button', { name: 'Pause reviews' }));
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
    waitOneReview();

    expect(screen.getByText('Maria L.')).toBeVisible();
    expect(screen.getByText(/One call with Dr. Dieter/).closest('[aria-live]')).toHaveAttribute(
      'aria-live',
      'polite',
    );

    await user.click(screen.getByRole('button', { name: 'Play reviews' }));
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
    waitOneReview();
    expect(screen.getByText('James O.')).toBeVisible();
  });

  it('holds while the pointer is on it', async () => {
    const user = setup();

    await user.hover(carousel());
    waitOneReview();
    expect(screen.getByText('Maria L.')).toBeVisible();

    await user.unhover(carousel());
    waitOneReview();
    expect(screen.getByText('James O.')).toBeVisible();
  });

  it("shows the admin app's testimonials, with stars only when they're rated", () => {
    render(
      <ReviewsCard
        reviews={[
          { quote: 'It worked.', name: 'Jane T.' },
          { quote: 'Clear plan.', name: 'Sam T.', rating: 4 },
        ]}
      />,
    );

    expect(screen.getByText('“It worked.”')).toBeVisible();
    expect(screen.queryByRole('img', { name: /out of 5/ })).not.toBeInTheDocument();
    waitOneReview();
    expect(screen.getByText('Sam T.')).toBeVisible();
    expect(screen.getByRole('img', { name: /4 out of 5/ })).toBeInTheDocument();
  });
});
