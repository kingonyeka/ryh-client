import { render, screen, within } from '@testing-library/react';

import { NumberedList } from './NumberedList';

const ITEMS = [
  { number: '01', title: 'Your details', description: 'Name, email and phone' },
  { number: '02', title: 'Verify', description: 'Enter the code' },
  { number: '03', title: 'Password', description: 'Keep it safe' },
];

describe('NumberedList', () => {
  it('marks the current step and the ones already done', () => {
    render(
      <>
        <p id="steps">Steps</p>
        <NumberedList items={ITEMS} activeIndex={1} labelledBy="steps" />
      </>,
    );

    const rows = within(screen.getByRole('list', { name: 'Steps' })).getAllByRole('listitem');
    expect(rows[0]).toHaveTextContent('Done: Your details');
    expect(rows[0]).not.toHaveAttribute('aria-current');
    expect(rows[1]).toHaveAttribute('aria-current', 'step');
    expect(rows[1]).toHaveTextContent('02Verify');
    expect(rows[2]).toHaveTextContent('03Password');
  });

  it('is a plain numbered list without a current step', () => {
    render(
      <>
        <p id="steps">Steps</p>
        <NumberedList items={ITEMS} labelledBy="steps" />
      </>,
    );

    expect(screen.queryByText(/Done:/)).not.toBeInTheDocument();
    screen
      .getAllByRole('listitem')
      .forEach((row) => expect(row).not.toHaveAttribute('aria-current'));
  });
});
