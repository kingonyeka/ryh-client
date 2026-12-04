import { screen } from '@testing-library/react';

import { renderWithClient } from '@/test/render';

import { ContactPage } from './ContactPage';

describe('ContactPage', () => {
  it('shows how to reach the team beside the request form', () => {
    renderWithClient(<ContactPage />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Talk to the Reclaim team' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'hello@reclaim.example' })).toHaveAttribute(
      'href',
      'mailto:hello@reclaim.example',
    );
    expect(screen.getByRole('link', { name: '(817) 555-0100' })).toHaveAttribute(
      'href',
      'tel:+18175550100',
    );
    expect(screen.getByText('Mon–Fri, 8 am – 6 pm CT')).toBeVisible();
    expect(screen.getByText('Fort Worth, Texas · consultations are online')).toBeVisible();
    expect(
      screen.getByRole('img', {
        name: 'Two friends in running jackets hugging and laughing on a park path',
      }),
    ).toBeVisible();
    expect(screen.getByRole('heading', { level: 2, name: 'Send us a request' })).toBeVisible();
  });
});
