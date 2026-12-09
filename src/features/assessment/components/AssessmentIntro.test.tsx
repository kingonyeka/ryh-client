import { screen, within } from '@testing-library/react';

import { renderWithClient } from '@/test/render';

import { AssessmentIntro } from './AssessmentIntro';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ back: jest.fn(), push: jest.fn() }),
}));

describe('AssessmentIntro', () => {
  it('explains the assessment in three points', () => {
    renderWithClient(<AssessmentIntro />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole('heading', { name: "Before we start, here's what to expect" }),
    ).toBeInTheDocument();
    expect(screen.getByText('Free · under 2 minutes')).toBeInTheDocument();

    const points = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(points).toHaveLength(3);
    expect(points[0]).toHaveTextContent('6 quick questions');
    expect(points[1]).toHaveTextContent('Private & HIPAA-protected');
    expect(points[2]).toHaveTextContent('Dr. Dieter reads it first');
  });

  it('offers Back, Start and a way to skip to booking', () => {
    renderWithClient(<AssessmentIntro />);

    expect(screen.getByRole('button', { name: 'Back' })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Start assessment/ })).toBeEnabled();
    expect(screen.getByRole('link', { name: /Skip to booking/ })).toHaveAttribute('href', '/book');
  });
});
