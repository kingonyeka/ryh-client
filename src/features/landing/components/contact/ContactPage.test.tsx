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
    expect(screen.getByRole('link', { name: 'Send an email' })).toHaveAttribute(
      'href',
      'mailto:hello@reclaim.example',
    );
    expect(screen.getByRole('link', { name: 'Call the care team' })).toHaveAttribute(
      'href',
      'tel:+18175550100',
    );
    expect(screen.getByText('hello@reclaim.example')).toBeVisible();
    expect(screen.getByText('(817) 555-0100')).toBeVisible();
    expect(screen.getAllByText('Mon–Fri, 8 am – 6 pm CT')).toHaveLength(2);
    expect(screen.getByText('Fort Worth, Texas')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Book online' })).toHaveAttribute(
      'href',
      '/book?only=consultations',
    );
    expect(
      screen.getByRole('img', {
        name: 'Two friends in running jackets hugging and laughing on a park path',
      }),
    ).toBeVisible();
    expect(screen.getByRole('heading', { level: 2, name: 'Send us a request' })).toBeVisible();
  });

  it("shows the practice's contact details from the admin app", () => {
    renderWithClient(
      <ContactPage
        details={[
          {
            id: 'email',
            label: 'Email',
            value: 'hello@example.com',
            note: 'We reply within one working day',
            action: { label: 'Send an email', href: 'mailto:hello@example.com' },
          },
        ]}
      />,
    );

    expect(screen.getByText('hello@example.com')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Send an email' })).toHaveAttribute(
      'href',
      'mailto:hello@example.com',
    );
  });
});
