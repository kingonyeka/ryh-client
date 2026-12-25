import { render, screen, within } from '@testing-library/react';

import { priceOf } from '@/features/checkout';
import { TEST_PRODUCTS } from '@/features/checkout/test-data';

import type { Offer, Profile } from '../schemas';
import { makeProfile } from '../test-data';

import { AlreadySure } from './AlreadySure';
import { OtherWays } from './OtherWays';
import { Recommendation } from './Recommendation';

const COURSE: Profile['recommendation']['primary'] = {
  slug: 'complete-course',
  kind: 'course',
  title: 'Complete Course',
  blurb: 'All 13 modules.',
  reasons: ['Your low pattern (5 of 32) shows nothing that needs a physician right now.'],
};

describe('Recommendation', () => {
  it('shows the recommended consultation, why it fits and its price', () => {
    const { primary } = makeProfile().recommendation;
    render(
      <Recommendation
        primary={primary}
        price={priceOf(TEST_PRODUCTS, primary.slug, 'USD')}
        isPriceLoading={false}
      />,
    );

    expect(
      screen.getByRole('heading', { level: 2, name: 'Start with a 30-minute Fit Consultation' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'Metabolic Reset Fit Consultation' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Your profile reviewed first')).toBeInTheDocument();
    expect(screen.getByText(/has 3 drivers working together/)).toBeInTheDocument();
    expect(screen.getByText('$149')).toBeInTheDocument();
    expect(screen.getByText('One-time · USD')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Choose a time' })).toHaveAttribute(
      'href',
      '/book/time?type=fit&from=profile',
    );
  });

  it('says the price in the currency they pay in', () => {
    const { primary } = makeProfile().recommendation;
    render(
      <Recommendation
        primary={primary}
        price={priceOf(TEST_PRODUCTS, primary.slug, 'NGN')}
        isPriceLoading={false}
      />,
    );

    expect(screen.getByText('₦75,000')).toBeInTheDocument();
    expect(screen.getByText('One-time · NGN')).toBeInTheDocument();
  });

  it('sends people to the courses for the course, and hides a price it does not have', () => {
    render(<Recommendation primary={COURSE} price={undefined} isPriceLoading={false} />);

    expect(screen.getByRole('link', { name: 'Start the course' })).toHaveAttribute(
      'href',
      '/courses',
    );
    expect(screen.queryByText(/One-time/)).not.toBeInTheDocument();
  });
});

describe('OtherWays', () => {
  const alternatives: Offer[] = [
    {
      slug: 'fit-consultation',
      kind: 'consultation',
      title: 'Metabolic Reset Fit Consultation',
      blurb: '',
    },
    { slug: 'metabolism-masterclass', kind: 'course', title: 'Metabolism Masterclass', blurb: '' },
  ];

  it('shows each alternative with its price, worded for what is recommended', () => {
    render(
      <OtherWays
        currency="USD"
        alternatives={alternatives}
        primarySlug="complete-course"
        products={TEST_PRODUCTS}
      />,
    );

    const [fit, masterclass] = screen
      .getAllByRole('listitem')
      .filter((item) => item.querySelector('h3'));
    expect(within(fit!).getByText('Talk it through')).toBeInTheDocument();
    expect(within(fit!).getByText('$149')).toBeInTheDocument();
    expect(within(fit!).getByRole('link', { name: 'Book 30-min consultation' })).toHaveAttribute(
      'href',
      '/book/time?type=fit&from=profile',
    );
    expect(within(masterclass!).getByText('On demand')).toBeInTheDocument();
    expect(within(masterclass!).getByText('$97')).toBeInTheDocument();
  });

  it('offers the Masterclass under the course, priced', () => {
    const { alternatives: forFit } = makeProfile().recommendation;
    render(
      <OtherWays
        currency="USD"
        alternatives={forFit}
        primarySlug="fit-consultation"
        products={TEST_PRODUCTS}
      />,
    );

    expect(screen.getByRole('link', { name: 'Or start with the $97 Masterclass' })).toHaveAttribute(
      'href',
      '/courses',
    );
    expect(screen.getByText('Best if you want a full personal plan')).toBeInTheDocument();
  });

  it('leaves prices and the Masterclass out until products load', () => {
    const { alternatives: forFit } = makeProfile().recommendation;
    render(<OtherWays currency="USD" alternatives={forFit} primarySlug="fit-consultation" />);

    expect(screen.queryByText('$397')).not.toBeInTheDocument();
    expect(screen.queryByText(/Masterclass/)).not.toBeInTheDocument();
  });
});

describe('AlreadySure', () => {
  it('gives the price plans and places per cohort from the API', () => {
    render(<AlreadySure currency="USD" products={TEST_PRODUCTS} maxPeople={15} />);

    expect(
      screen.getByText('$1,497 paid in full, or 3 payments of $549 · 15 places per cohort'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Enroll in the Reset' })).toHaveAttribute(
      'href',
      '/enroll/cohort?from=%2Fassessment%2Fprofile',
    );
  });

  it('shows what it knows', () => {
    const { rerender } = render(<AlreadySure currency="USD" products={TEST_PRODUCTS} />);
    expect(screen.getByText('$1,497 paid in full, or 3 payments of $549')).toBeInTheDocument();

    rerender(<AlreadySure currency="USD" maxPeople={15} />);
    expect(screen.getByText('15 places per cohort')).toBeInTheDocument();

    rerender(<AlreadySure currency="USD" />);
    expect(screen.getByRole('heading', { name: /Already sure/ }).nextSibling).toBeNull();
  });
});
