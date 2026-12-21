import { render, screen } from '@testing-library/react';

import { recordPage, resetPageHistory } from '@/hooks/usePageHistory';

import { ChooseBack } from './ChooseBack';

describe('ChooseBack', () => {
  afterEach(() => resetPageHistory());

  it('goes back to the assessment, as drawn, when opened directly', () => {
    render(<ChooseBack />);
    expect(screen.getByRole('link', { name: 'Back to assessment' })).toHaveAttribute(
      'href',
      '/assessment',
    );
  });

  it("goes back to Home after Home's Book a consultation", () => {
    recordPage('/home');
    recordPage('/book?only=consultations');
    render(<ChooseBack />);
    expect(screen.getByRole('link', { name: 'Back to Home' })).toHaveAttribute('href', '/home');
  });
});
