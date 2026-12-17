import { screen, within } from '@testing-library/react';

import { renderWithClient } from '@/test/render';

import { ConsultationsSection } from './ConsultationsSection';

function card(title: string) {
  return within(screen.getByRole('heading', { level: 3, name: title }).closest('article')!);
}

describe('ConsultationsSection', () => {
  it('offers the two consultations under one heading, with an anchor to link to', () => {
    renderWithClient(<ConsultationsSection />);

    const section = screen.getByRole('region', { name: 'Start with a doctor who listens.' });
    expect(section).toHaveAttribute('id', 'consultations');
    expect(
      within(section)
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(['30-min Metabolic Fit Consultation', '75-min Metabolic Strategy Session']);
  });

  it('gives each one its price, what is included and a link to its times', () => {
    renderWithClient(<ConsultationsSection />);

    const fit = card('30-min Metabolic Fit Consultation');
    expect(fit.getByText('Start here')).toBeVisible();
    expect(fit.getByText('$149')).toBeVisible();
    expect(
      fit.getByText('$149 credited if you join the 12-week program within 90 days'),
    ).toBeVisible();
    expect(fit.getAllByRole('listitem')).toHaveLength(4);
    expect(fit.getByRole('link', { name: 'Book 30-min call' })).toHaveAttribute(
      'href',
      '/book/time?type=fit',
    );
    expect(fit.getByText('Most people start here')).toBeVisible();

    const strategy = card('75-min Metabolic Strategy Session');
    expect(strategy.getByText('In depth')).toBeVisible();
    expect(strategy.getByText('$397')).toBeVisible();
    expect(strategy.getByText('Lab and medication review')).toBeVisible();
    expect(strategy.getByRole('link', { name: 'Book 75-min session' })).toHaveAttribute(
      'href',
      '/book/time?type=strategy',
    );
  });
});
