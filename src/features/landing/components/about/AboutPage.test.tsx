import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { AboutPage } from './AboutPage';

describe('AboutPage', () => {
  it('has one h1 and every section heading in order', () => {
    render(<AboutPage />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'We help people understand their bodies, not fight them.',
      }),
    ).toBeVisible();
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Three things guide everything we do.',
      "I understand because I've been there.",
      'Dr. Dieter Wefuan, MD',
      'Safe, private and led by a doctor.',
      'Ready to understand your body?',
    ]);
  });

  it('jumps to the physician from the hero, and offers the assessment and contact', () => {
    render(<AboutPage />);

    expect(screen.getByRole('link', { name: 'Meet Dr. Dieter' })).toHaveAttribute(
      'href',
      '#physician',
    );
    expect(screen.getByRole('region', { name: 'Dr. Dieter Wefuan, MD' })).toHaveAttribute(
      'id',
      'physician',
    );
    const assessment = screen.getAllByRole('link', { name: 'Take the free assessment' });
    expect(assessment).toHaveLength(2);
    assessment.forEach((link) => expect(link).toHaveAttribute('href', '/assessment'));
    expect(screen.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', '/contact');
  });

  it('tells the story as a closed timeline whose steps open one at a time', async () => {
    const user = userEvent.setup();
    render(<AboutPage />);

    const story = within(
      screen.getByRole('region', { name: "I understand because I've been there." }),
    );
    const steps = story
      .getAllByRole('heading', { level: 3 })
      .map((heading) => within(heading).getByRole('button'));
    expect(steps.map((step) => step.textContent)).toEqual([
      '2019, The heaviest I had ever been.',
      'The extreme months, I went to extremes. It looked like success.',
      'April 2025, I was lighter, but I was still stuck.',
      'June 2025, I stopped trying harder, and started understanding.',
    ]);
    // All closed at first (user, 2026-12-12).
    steps.forEach((step) => expect(step).toHaveAttribute('aria-expanded', 'false'));
    expect(story.queryByText(/220 pounds/)).not.toBeVisible();

    await user.click(steps[0]!);
    expect(story.getByText(/220 pounds/)).toBeVisible();

    await user.click(steps[3]!);
    expect(story.getByText('Prediabetes reversed')).toBeVisible();
    expect(steps[0]).toHaveAttribute('aria-expanded', 'false');
    expect(story.queryByText(/220 pounds/)).not.toBeVisible();
    expect(story.getByText('Personal photos · individual results vary')).toBeVisible();
    expect(story.getByRole('img', { name: /Dr. Dieter in 2019/ })).toBeVisible();
  });

  it('lists the values, credentials and how we work', () => {
    render(<AboutPage />);

    expect(screen.getByRole('heading', { level: 3, name: 'People, not numbers' })).toBeVisible();
    expect(screen.getByText('16+ years in medicine · Fort Worth, Texas')).toBeVisible();
    expect(
      screen.getByRole('heading', { level: 3, name: 'Education, not diagnosis' }),
    ).toBeVisible();
  });
});
